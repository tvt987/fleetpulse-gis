import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('/src/engines/urbanDroneTwinEngine')) {
            return 'engine-urbandrone';
          }
          if (id.includes('/src/data/corridorData')) {
            return 'corridor-data';
          }
          if (id.includes('/src/i18n/translations')) {
            return 'i18n-locales';
          }
          if (id.includes('/src/engines/coldChainThermalEngine')) {
            return 'engine-coldchain';
          }
          if (id.includes('/src/engines/evFleetCarbonEngine')) {
            return 'engine-evcarbon';
          }
          if (
            id.includes('/src/engines/vrpSolverEngine') ||
            id.includes('/src/engines/geoMathEngine')
          ) {
            return 'engine-vrp';
          }
          if (
            id.includes('/src/engines/fleetTelemetryEngine') ||
            id.includes('/src/engines/geofenceLogEngine') ||
            id.includes('/src/engines/shiftPlaybackEngine') ||
            id.includes('/src/engines/dispatchExportEngine')
          ) {
            return 'engine-telemetry';
          }
          return undefined;
        },
      },
    },
  },
});
