// Assignment 2 — repeatable performance measurement of the "Urban data" table.
//
//   npm run build && npm run build:profile -- --outDir dist-profile
//   npm run perf -- --label initial            (or --label optimized)
//
// 1. Lighthouse (desktop preset) on the normal build in dist/: login page (first load)
//    and /observations.
// 2. Interaction scenarios on the profiling build in dist-profile/ with React <Profiler>
//    timings, render counters, Event Timing (interaction latency), DOM size and JS heap.
//    CPU_THROTTLE=4 env var slows the CPU down (default 1 = no throttling).
//    Every scenario runs RUNS times,
//    the median is reported.
// Results: perf-results/<label>/results.json, Lighthouse HTML reports and screenshots.
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const args = process.argv.slice(2);
const label = args[args.indexOf('--label') + 1] ?? 'run';
const RUNS = Number(process.env.RUNS ?? 5);
const CPU_THROTTLE = Number(process.env.CPU_THROTTLE ?? 1);
// Chrome location per OS; override with CHROME_PATH=... if it is installed elsewhere
const CHROME =
  process.env.CHROME_PATH ??
  {
    win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  }[process.platform] ??
  '/usr/bin/google-chrome';
const IS_WINDOWS = process.platform === 'win32';
const OUT = join('perf-results', label);
mkdirSync(OUT, { recursive: true });

const SESSION = {
  user: { id: 1, name: 'Aigerim Saparova', email: 'aigerim@example.com', role: 'Project Manager' },
  token: 'mock-token-1',
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const round = (value, digits = 1) => Number(value.toFixed(digits));

function start(command, commandArgs, readyText) {
  // Windows needs a shell to run npx.cmd; elsewhere a detached group lets us stop the tree
  const child = spawn(command, commandArgs, {
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: !IS_WINDOWS,
    shell: IS_WINDOWS,
  });
  return new Promise((resolve, reject) => {
    const onData = (chunk) => {
      if (chunk.toString().includes(readyText)) resolve(child);
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', (code) => reject(new Error(`${command} exited with ${code}`)));
  });
}

function stop(child) {
  if (IS_WINDOWS) spawn('taskkill', ['/pid', String(child.pid), '/T', '/F']);
  else process.kill(-child.pid);
}

function bundleSizes(dir) {
  const assets = join(dir, 'assets');
  const files = readdirSync(assets).filter((file) => file.endsWith('.js') || file.endsWith('.css'));
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  return files
    .map((file) => {
      const content = readFileSync(join(assets, file));
      return {
        file,
        kb: round(statSync(join(assets, file)).size / 1024),
        gzipKb: round(gzipSync(content).length / 1024),
        initial: html.includes(file), // referenced by index.html = loaded on first visit
      };
    })
    .sort((a, b) => b.kb - a.kb);
}

async function login(browser, origin) {
  const page = await browser.newPage();
  await page.goto(`${origin}/login`);
  await page.evaluate((session) => {
    localStorage.setItem('auth:session', JSON.stringify(session));
  }, SESSION);
  await page.close();
}

async function runLighthouse(browser, url, name) {
  const port = Number(new URL(browser.wsEndpoint()).port);
  const result = await lighthouse(
    url,
    { port, output: ['html', 'json'], logLevel: 'error' },
    desktopConfig,
  );
  writeFileSync(join(OUT, `lighthouse-${name}.html`), result.report[0]);
  const { audits, categories } = result.lhr;
  return {
    score: Math.round(categories.performance.score * 100),
    fcpMs: round(audits['first-contentful-paint'].numericValue, 0),
    lcpMs: round(audits['largest-contentful-paint'].numericValue, 0),
    tbtMs: round(audits['total-blocking-time'].numericValue, 0),
    speedIndexMs: round(audits['speed-index'].numericValue, 0),
    totalKb: round(audits['total-byte-weight'].numericValue / 1024),
    mainThreadMs: round(audits['mainthread-work-breakdown']?.numericValue ?? 0, 0),
    bootupMs: round(audits['bootup-time']?.numericValue ?? 0, 0),
    unusedJsKb: round((audits['unused-javascript']?.details?.overallSavingsBytes ?? 0) / 1024),
  };
}

// Installed before any page script: collects long tasks and Event Timing entries.
function installObservers() {
  window.__LONG_TASKS__ = [];
  window.__EVENTS__ = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__LONG_TASKS__.push(entry.duration);
  }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.interactionId)
        window.__EVENTS__.push({ name: entry.name, duration: entry.duration });
    }
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });
}

async function resetCounters(page) {
  await page.evaluate(() => {
    window.__PERF__ = { commits: [], renders: {} };
    window.__EVENTS__ = [];
    window.__LONG_TASKS__ = [];
  });
}

async function collect(page) {
  return page.evaluate(() => {
    const perf = window.__PERF__ ?? { commits: [], renders: {} };
    const pageCommits = perf.commits.filter((commit) => commit.id === 'ObservationsPage');
    const events = window.__EVENTS__;
    return {
      commits: pageCommits.length,
      renderMs: pageCommits.reduce((sum, commit) => sum + commit.actualDuration, 0),
      maxCommitMs: Math.max(0, ...pageCommits.map((commit) => commit.actualDuration)),
      rowRenders: perf.renders.ObservationRow ?? 0,
      maxInteractionMs: Math.max(0, ...events.map((event) => event.duration)),
      longTaskMs: window.__LONG_TASKS__.reduce((sum, duration) => sum + duration, 0),
    };
  });
}

async function heapMb(page, client) {
  await client.send('HeapProfiler.collectGarbage');
  const { metrics } = await client.send('Performance.getMetrics');
  return round(metrics.find((metric) => metric.name === 'JSHeapUsedSize').value / 1024 / 1024);
}

async function scenarioRun(browser, origin, runIndex) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const client = await page.createCDPSession();
  await client.send('Performance.enable');
  await client.send('Emulation.setCPUThrottlingRate', { rate: CPU_THROTTLE });
  await page.evaluateOnNewDocument(installObservers);

  const result = {};

  // 1. Load: from navigation to the first commit that shows the table
  await page.goto(`${origin}/observations`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="observation-body"] [role="row"]', { timeout: 120000 });
  await sleep(1000);
  const load = await page.evaluate(() => {
    const commits = window.__PERF__.commits;
    const tableMount = commits.find((c) => c.id === 'ObservationTable' && c.phase === 'mount');
    const pageCommit = commits.find(
      (c) => c.id === 'ObservationsPage' && c.commitTime === tableMount.commitTime,
    );
    return {
      tableReadyMs: tableMount.commitTime + tableMount.actualDuration,
      mountMs: pageCommit ? pageCommit.actualDuration : tableMount.actualDuration,
      domNodes: document.getElementsByTagName('*').length,
      rowRenders: window.__PERF__.renders.ObservationRow ?? 0,
      longTaskMs: window.__LONG_TASKS__.reduce((sum, duration) => sum + duration, 0),
    };
  });
  result.load = { ...load, heapMb: await heapMb(page, client) };
  if (runIndex === 0) await page.screenshot({ path: join(OUT, 'observations.png') });

  // 2. Idle: nothing happens for 5 s — how much React still renders
  await resetCounters(page);
  await sleep(5000);
  result.idle = await collect(page);

  // 3. Typing "almaty" into the search box (150 ms between keys, like a person)
  await resetCounters(page);
  await page.click('input[type="search"]');
  await page.type('input[type="search"]', 'almaty', { delay: 150 });
  await sleep(1500);
  result.typing = await collect(page);
  if (runIndex === 0) await page.screenshot({ path: join(OUT, 'observations-search.png') });
  await page.click('input[type="search"]', { clickCount: 3 });
  await page.keyboard.press('Backspace');
  await sleep(1500);

  // 4. Sorting by value
  await resetCounters(page);
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find((b) =>
      b.textContent.startsWith('Value'),
    );
    button.click();
  });
  await sleep(1500);
  result.sort = await collect(page);

  // 5. Selecting a row
  await resetCounters(page);
  await page.click('[data-testid="observation-body"] [role="row"]:nth-child(4)');
  await sleep(1000);
  result.select = await collect(page);

  // 6. Pinning a row (Redux update)
  await resetCounters(page);
  await page.click('[data-testid="observation-body"] [role="row"]:nth-child(6) button');
  await sleep(1000);
  result.pin = await collect(page);

  // 7. Scrolling the table to the bottom
  await resetCounters(page);
  await page.evaluate(async () => {
    const body = document.querySelector('[data-testid="observation-body"]');
    const scroller = body.scrollHeight > body.clientHeight ? body : body.firstElementChild;
    for (let step = 0; step < 20; step += 1) {
      scroller.scrollTop += 600;
      await new Promise((resolve) => requestAnimationFrame(() => resolve()));
    }
  });
  await sleep(1000);
  result.scroll = await collect(page);
  result.scroll.heapMb = await heapMb(page, client);

  await page.close();
  return result;
}

function medians(runs) {
  const out = {};
  for (const scenario of Object.keys(runs[0])) {
    out[scenario] = {};
    for (const metric of Object.keys(runs[0][scenario])) {
      out[scenario][metric] = round(median(runs.map((run) => run[scenario][metric])), 1);
    }
  }
  return out;
}

const api = await start('npx', ['json-server', 'db.json', '--port', '3001'], 'localhost:3001');
const web = await start(
  'npx',
  ['vite', 'preview', '--port', '4173', '--strictPort', '--bypass-lock'],
  '4173',
);
const webProfile = await start(
  'npx',
  [
    'vite',
    'preview',
    '--outDir',
    'dist-profile',
    '--port',
    '4174',
    '--strictPort',
    '--bypass-lock',
  ],
  '4174',
);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--remote-debugging-port=9333', '--enable-precise-memory-info'],
});

try {
  const results = { label, date: new Date().toISOString(), runs: RUNS, cpuThrottle: CPU_THROTTLE };
  results.bundle = bundleSizes('dist');
  results.bundleInitial = {
    kb: round(results.bundle.filter((b) => b.initial).reduce((s, b) => s + b.kb, 0)),
    gzipKb: round(results.bundle.filter((b) => b.initial).reduce((s, b) => s + b.gzipKb, 0)),
  };

  // First visit (no session yet): the login page, the very first screen a user loads
  const lhLogin = [];
  for (let i = 0; i < 3; i += 1) {
    lhLogin.push(await runLighthouse(browser, 'http://localhost:4173/login', 'login'));
  }
  // Signed in: the data-heavy page
  await login(browser, 'http://localhost:4173');
  const lhObservations = [];
  for (let i = 0; i < 3; i += 1) {
    lhObservations.push(
      await runLighthouse(browser, 'http://localhost:4173/observations', 'observations'),
    );
  }
  const lhMedian = (list) =>
    Object.fromEntries(Object.keys(list[0]).map((key) => [key, median(list.map((r) => r[key]))]));
  results.lighthouse = { login: lhMedian(lhLogin), observations: lhMedian(lhObservations) };
  console.log('Lighthouse', results.lighthouse);

  if (args.includes('--lighthouse-only')) {
    // keep the interaction results of an earlier run, refresh bundle + Lighthouse only
    const previous = JSON.parse(readFileSync(join(OUT, 'results.json'), 'utf8'));
    writeFileSync(join(OUT, 'results.json'), JSON.stringify({ ...previous, ...results }, null, 2));
  } else {
    await login(browser, 'http://localhost:4174');
    const runs = [];
    for (let i = 0; i < RUNS; i += 1) {
      runs.push(await scenarioRun(browser, 'http://localhost:4174', i));
      console.log(`run ${i + 1}/${RUNS}`, JSON.stringify(runs.at(-1).load));
    }
    results.scenarios = medians(runs);
    results.rawRuns = runs;
    writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results.scenarios, null, 2));
  }
} finally {
  await browser.close();
  for (const child of [api, web, webProfile]) stop(child);
}
