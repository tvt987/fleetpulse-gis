import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const LAZY_PRELOAD_EXCLUSIONS = [
  'vendor-three',
  'graphics-aaa',
  'urban-twin',
  'dispatch-export',
  'project-docs',
  'tab-thermal',
  'tab-ev-carbon',
  'map-2d-gis',
  'print-manifest',
  'workbench-panel',
  'UrbanCityTwin3D',
] as const;

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 650,
    modulePreload: {
      polyfill: true,
      resolveDependencies(_filename, deps) {
        return deps.filter(
          (dep) => !LAZY_PRELOAD_EXCLUSIONS.some((token) => dep.includes(token)),
        );
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/three/examples/jsm/postprocessing')) {
            return 'vendor-three-post';
          }
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (
            id.includes('/src/graphics/') ||
            id.includes('/src/engines/saigonMonsoonSceneEngine') ||
            id.includes('/src/engines/livingSaigonActors') ||
            id.includes('/src/engines/fleetTourEngine') ||
            id.includes('/src/engines/fleetAudioFoley')
          ) {
            return 'graphics-aaa';
          }
          if (
            id.includes('/src/engines/urbanDroneTwinEngine') ||
            id.includes('/src/engines/fleetActivityDirector')
          ) {
            return 'urban-twin';
          }
          if (id.includes('/src/engines/dispatchExportEngine')) {
            return 'dispatch-export';
          }
          if (
            id.includes('/src/components/ProjectDocsDrawer') ||
            id.includes('/src/docs/') ||
            id.includes('/docs/')
          ) {
            return 'project-docs';
          }
          if (
            id.includes('/src/components/ColdChainThermalPanel') ||
            id.includes('/src/components/ThermalChart') ||
            id.includes('/src/engines/coldChainThermalEngine')
          ) {
            return 'tab-thermal';
          }
          if (
            id.includes('/src/components/EvCarbonTradeoffLab') ||
            id.includes('/src/engines/evFleetCarbonEngine')
          ) {
            return 'tab-ev-carbon';
          }
          if (
            id.includes('/src/components/CorridorVectorMap') ||
            id.includes('/src/components/GeofenceEditorCard') ||
            id.includes('/src/components/AddStopPopover')
          ) {
            return 'map-2d-gis';
          }
          if (id.includes('/src/components/A4PrintManifest')) {
            return 'print-manifest';
          }
          if (id.includes('/src/components/RightControlPanel')) {
            return 'workbench-panel';
          }
          if (
            id.includes('/src/data/corridorData') ||
            id.includes('/src/i18n/translations') ||
            id.includes('/src/components/Icons') ||
            id.includes('/src/engines/')
          ) {
            return 'engine-core';
          }
          return undefined;
        },
      },
    },
  },
});
