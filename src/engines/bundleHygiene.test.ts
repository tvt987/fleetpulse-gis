import { describe, expect, it } from 'vitest';
import viteConfigRaw from '../../vite.config.ts?raw';
import appRaw from '../App.tsx?raw';
import apiClientRaw from './apiClient.ts?raw';
import studioStageRuntimeRaw from '../graphics/studioStageRuntime.ts?raw';
import fleetAudioFoleyRaw from './fleetAudioFoley.ts?raw';
import fleetTourEngineRaw from './fleetTourEngine.ts?raw';
import urbanCityTwinRaw from '../components/UrbanCityTwin3D.tsx?raw';
import iconsRaw from '../components/Icons.tsx?raw';
import viteConfig from '../../vite.config';

const FORBIDDEN_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe('Wave 19A+C T=0 Lean Bundle, Preload & SwiftShader Craft Hygiene', () => {
  it('excludes heavy lazy 3D, docs, export, and deep workbench chunks from modulePreload', () => {
    expect(viteConfigRaw).toContain('modulePreload');
    expect(viteConfigRaw).toContain('resolveDependencies');
    expect(viteConfigRaw).toContain('vendor-three-post');

    const mp = viteConfig.build?.modulePreload;
    expect(mp && typeof mp === 'object' && typeof mp.resolveDependencies === 'function').toBe(true);
    if (mp && typeof mp === 'object' && mp.resolveDependencies) {
      const sampleDeps = [
        'assets/vendor-react-abc.js',
        'assets/engine-core-abc.js',
        'assets/vendor-three-abc.js',
        'assets/vendor-three-post-abc.js',
        'assets/graphics-aaa-abc.js',
        'assets/urban-twin-abc.js',
        'assets/project-docs-abc.js',
        'assets/tab-thermal-abc.js',
        'assets/tab-ev-carbon-abc.js',
        'assets/dispatch-export-abc.js',
        'assets/print-manifest-abc.js',
        'assets/workbench-panel-abc.js',
        'assets/UrbanCityTwin3D-abc.js',
      ];
      const filtered = mp.resolveDependencies('index.html', sampleDeps, {
        hostId: 'index.html',
        hostType: 'html',
      });
      expect(filtered).toEqual([
        'assets/vendor-react-abc.js',
        'assets/engine-core-abc.js',
      ]);
    }
  });

  it('keeps App.tsx free of static imports for Three.js, heavy tabs, Docs, Exports, and UrbanTwin', () => {
    expect(appRaw).not.toMatch(/from\s+['"]three['"]/);
    expect(appRaw).not.toMatch(/import\s+\{[^}]*\}\s+from\s+['"]\.\/engines\/dispatchExportEngine['"]/);
    expect(appRaw).not.toMatch(/import\s+\{[^}]*createInitialUrbanTwin[^}]*\}\s+from\s+['"]\.\/engines\/urbanDroneTwinEngine['"]/);
    expect(appRaw).toContain("lazy(() => import('./components/ProjectDocsDrawer'))");
    expect(appRaw).toContain("lazy(() => import('./components/UrbanCityTwin3D'))");
    expect(appRaw).toContain("lazy(() => import('./components/RightControlPanel'))");
    expect(appRaw).toContain("lazy(() => import('./components/A4PrintManifest'))");
    expect(appRaw).toContain('startTransition');
    expect(appRaw).toContain('useDeferredValue');
  });

  it('keeps apiClient.ts free of eager static imports for thermal & EV deep labs', () => {
    expect(apiClientRaw).not.toMatch(/^import\s+\{[^}]*simulateColdChainThermalExcursion/m);
    expect(apiClientRaw).not.toMatch(/^import\s+\{[^}]*evaluateEvFleetElectrification/m);
  });

  it('uses BasicShadowMap + 512px shadows on SwiftShader and dynamically lazy-loads Bloom post-processing', () => {
    expect(studioStageRuntimeRaw).not.toMatch(/^import\s+\{\s*EffectComposer\s*\}/m);
    expect(studioStageRuntimeRaw).not.toMatch(/^import\s+\{\s*UnrealBloomPass\s*\}/m);
    expect(studioStageRuntimeRaw).toContain('THREE.BasicShadowMap');
    expect(studioStageRuntimeRaw).toContain('shadowMapSize: 512');
    expect(studioStageRuntimeRaw).toContain("import('three/examples/jsm/postprocessing/EffectComposer.js')");
    expect(studioStageRuntimeRaw).toContain("import('three/examples/jsm/postprocessing/UnrealBloomPass.js')");
  });

  it('contains zero UI emojis and zero backdrop-filter across Wave 19C stage/audio/tour modules', () => {
    const sources: ReadonlyArray<readonly [string, string]> = [
      ['fleetAudioFoley.ts', fleetAudioFoleyRaw],
      ['fleetTourEngine.ts', fleetTourEngineRaw],
      ['UrbanCityTwin3D.tsx', urbanCityTwinRaw],
      ['Icons.tsx', iconsRaw],
    ];
    for (const [name, content] of sources) {
      expect(FORBIDDEN_EMOJI_RE.test(content), `Forbidden emoji in ${name}`).toBe(false);
      expect(content.includes('backdrop-filter'), `Forbidden backdrop-filter in ${name}`).toBe(false);
      expect(content.includes('backdrop-blur'), `Forbidden backdrop-blur in ${name}`).toBe(false);
    }
  });
});
