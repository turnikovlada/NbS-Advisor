// Generates the `observations` collection: 5,000 multimodal urban data records
// (sensor readings, satellite NDVI and citizen reports) for the five districts.
// Deterministic (seeded), so db.json and db.seed.json are always the same.
// Usage: node scripts/generate-observations.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const COUNT = 5000;
let seed = 20261221;
function random() {
  // mulberry32
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (list) => list[Math.floor(random() * list.length)];
const round = (value, digits) => Number(value.toFixed(digits));

// Typical ranges per source; each district has its own bias from its indicators.
const SOURCES = {
  heat_sensor: { unit: '°C', base: (d) => d.heatIndex, spread: 4, digits: 1, prefix: 'HS' },
  flood_gauge: { unit: 'risk', base: (d) => d.floodRisk, spread: 0.25, digits: 2, prefix: 'FG' },
  air_station: { unit: 'AQI', base: (d) => d.airQualityIndex, spread: 40, digits: 0, prefix: 'AQ' },
  ndvi_satellite: {
    unit: '% green',
    base: (d) => d.greenCoverPct,
    spread: 8,
    digits: 1,
    prefix: 'SAT',
  },
  citizen_report: {
    unit: 'reports',
    base: (d) => d.citizenReports / 10,
    spread: 3,
    digits: 0,
    prefix: 'CR',
  },
};
const SOURCE_KEYS = Object.keys(SOURCES);
const QUALITY = ['valid', 'valid', 'valid', 'valid', 'valid', 'valid', 'suspect', 'missing'];

function generate(db) {
  const start = Date.parse('2026-09-01T00:00:00Z');
  const span = Date.parse('2026-12-01T00:00:00Z') - start;
  const observations = [];
  for (let id = 1; id <= COUNT; id += 1) {
    const district = pick(db.districts);
    const source = pick(SOURCE_KEYS);
    const spec = SOURCES[source];
    const raw = spec.base(district) + (random() * 2 - 1) * spec.spread;
    const value = Math.max(0, source === 'flood_gauge' ? Math.min(1, raw) : raw);
    observations.push({
      id,
      districtId: district.id,
      source,
      stationCode: `${spec.prefix}-${district.id}${String(Math.floor(random() * 40) + 1).padStart(2, '0')}`,
      value: round(value, spec.digits),
      unit: spec.unit,
      quality: pick(QUALITY),
      recordedAt: new Date(start + Math.floor(random() * span)).toISOString(),
    });
  }
  return observations;
}

for (const file of ['db.seed.json', 'db.json']) {
  const db = JSON.parse(readFileSync(file, 'utf8'));
  seed = 20261221;
  db.observations = generate(db);
  writeFileSync(file, JSON.stringify(db, null, 2) + '\n');
  console.log(`${file}: ${db.observations.length} observations`);
}
