import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

// Modes (Assignment 2):
//   npm run build          normal production build
//   npm run analyze        + dist/stats.html, a treemap of what is inside every chunk
//   npm run build:profile  production build with React's profiling renderer, so <Profiler>
//                          timings work outside dev mode (used by scripts/measure.mjs)
export default defineConfig(({ mode }) => {
  const plugins: PluginOption[] = [react()];
  if (mode === 'analyze') {
    plugins.push(
      visualizer({ filename: 'dist/stats.html', template: 'treemap', gzipSize: true }),
    );
  }

  return {
    plugins,
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        ...(mode === 'profile' ? { 'react-dom/client': 'react-dom/profiling' } : {}),
      },
    },
    server: {
      port: 5173,
    },
  };
});
