import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (
            id.includes('/src/graphics/') ||
            id.includes('/src/engines/saigonMonsoonSceneEngine')
          ) {
            return 'graphics-aaa';
          }
          if (
            id.includes('/src/components/RightControlPanel') ||
            id.includes('/src/components/ColdChainThermalPanel') ||
            id.includes('/src/components/EvCarbonTradeoffLab') ||
            id.includes('/src/components/CorridorVectorMap') ||
            id.includes('/src/components/GeofenceEditorCard') ||
            id.includes('/src/components/A4PrintManifest') ||
            id.includes('/src/components/ThermalChart') ||
            id.includes('/src/engines/coldChainThermalEngine') ||
            id.includes('/src/engines/evFleetCarbonEngine')
          ) {
            return 'workbench-deep';
          }
          if (
            id.includes('/src/components/ProjectDocsDrawer') ||
            id.includes('/src/docs/') ||
            id.includes('/docs/')
          ) {
            return 'project-docs';
          }
          if (
            id.includes('/src/data/corridorData') ||
            id.includes('/src/i18n/translations') ||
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
