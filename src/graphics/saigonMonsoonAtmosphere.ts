import type { DiurnalAtmosphereState } from './proceduralPmrem';

export type MonsoonWeatherPreset =
  | 'MONSOON_SQUALL'
  | 'TWILIGHT_CLEAR'
  | 'STORM_MIDNIGHT'
  | 'DAWN_BREAK';

export interface MonsoonAtmosphereProfile {
  readonly preset: MonsoonWeatherPreset;
  readonly labelEn: string;
  readonly labelVi: string;
  readonly atmosphere: DiurnalAtmosphereState;
  readonly cloudCoverage: number;
  readonly rainIntensity: number;
  readonly asphaltWetness: number;
  readonly floodReflectBoost: number;
}

/**
 * Bespoke FleetPulse GIS atmospheric profiles anchored on Storm-Blue Monsoon Squall /
 * Rain-Slicked Tactical Twilight Saigon (180 degrees opposite Kinetix golden hour).
 * Zero horizon seams: uHorizonColor, fogColorHex, and WaterFresnelGLSL stay locked 1:1.
 */
export function evaluateMonsoonAtmosphere(
  preset: MonsoonWeatherPreset,
  shiftProgressPct = 15,
): MonsoonAtmosphereProfile {
  const shiftBias = Math.max(0, Math.min(1, shiftProgressPct / 100));

  if (preset === 'DAWN_BREAK') {
    const atmosphere: DiurnalAtmosphereState = {
      hours: 6.15 + shiftBias * 0.55,
      season: 'summer',
      activeKeyframe: 'dawn',
      sunElevationDeg: 10.5,
      sunAzimuthDeg: 80,
      sunDirection: [0.94, 0.22, -0.26],
      moonDirection: [-0.55, 0.48, 0.68],
      sunAltitudeFactor: 0.46,
      goldenFactor: 0.82,
      blueHourFactor: 0.22,
      nightFactor: 0.14,
      interiorWarmthFactor: 0.52,
      starVisibility: 0.0,
      cityGlowIntensity: 0.36,
      sunIntensity: 2.55,
      moonIntensity: 0.12,
      hemiIntensity: 0.92,
      envIntensity: 1.08,
      exposure: 1.12,
      fogDensity: 0.0029,
      specularGlitterStrength: 1.18,
      zenithColorHex: '#193563',
      midSkyColorHex: '#4b6c94',
      horizonColorHex: '#d99364',
      fogColorHex: '#d99364',
      sunColorHex: '#ffd199',
      moonColorHex: '#9bb8eb',
      ambientSkyHex: '#89add6',
      ambientGroundHex: '#253142',
      cloudTintHex: '#f0b892',
      cityGlowColorHex: '#3c394d',
      waterDeepHex: '#112f4f',
      waterShallowHex: '#246285',
    };
    return {
      preset,
      labelEn: 'Dawn Clearing',
      labelVi: 'Bình Minh',
      atmosphere,
      cloudCoverage: 0.42,
      rainIntensity: 0.04,
      asphaltWetness: 0.55,
      floodReflectBoost: 0.92,
    };
  }

  if (preset === 'TWILIGHT_CLEAR') {
    const atmosphere: DiurnalAtmosphereState = {
      hours: 18.4 + shiftBias * 0.4,
      season: 'autumnal',
      activeKeyframe: 'dawn',
      sunElevationDeg: 6.5,
      sunAzimuthDeg: 264,
      sunDirection: [-0.88, 0.18, 0.44],
      moonDirection: [0.58, 0.54, -0.61],
      sunAltitudeFactor: 0.30,
      goldenFactor: 0.32,
      blueHourFactor: 0.88,
      nightFactor: 0.46,
      interiorWarmthFactor: 0.84,
      starVisibility: 0.25,
      cityGlowIntensity: 0.55,
      sunIntensity: 1.85,
      moonIntensity: 0.52,
      hemiIntensity: 0.82,
      envIntensity: 0.98,
      exposure: 1.14,
      fogDensity: 0.0033,
      specularGlitterStrength: 1.22,
      zenithColorHex: '#0d2042',
      midSkyColorHex: '#20406e',
      horizonColorHex: '#436996',
      fogColorHex: '#436996',
      sunColorHex: '#9cc8f5',
      moonColorHex: '#a8cdfa',
      ambientSkyHex: '#5a82b8',
      ambientGroundHex: '#142033',
      cloudTintHex: '#6c8ab5',
      cityGlowColorHex: '#243c5e',
      waterDeepHex: '#0a2645',
      waterShallowHex: '#1b587d',
    };
    return {
      preset,
      labelEn: 'Blue Hour',
      labelVi: 'Chạng Vạng',
      atmosphere,
      cloudCoverage: 0.50,
      rainIntensity: 0.22,
      asphaltWetness: 0.78,
      floodReflectBoost: 1.0,
    };
  }

  if (preset === 'STORM_MIDNIGHT') {
    const atmosphere: DiurnalAtmosphereState = {
      hours: 21.2,
      season: 'winter',
      activeKeyframe: 'night',
      sunElevationDeg: -12,
      sunAzimuthDeg: 285,
      sunDirection: [-0.62, 0.18, 0.77],
      moonDirection: [0.46, 0.62, -0.63],
      sunAltitudeFactor: 0.08,
      goldenFactor: 0.0,
      blueHourFactor: 0.25,
      nightFactor: 0.95,
      interiorWarmthFactor: 1.0,
      starVisibility: 0.55,
      cityGlowIntensity: 0.75,
      sunIntensity: 0.75,
      moonIntensity: 0.98,
      hemiIntensity: 0.54,
      envIntensity: 0.86,
      exposure: 1.16,
      fogDensity: 0.0038,
      specularGlitterStrength: 1.38,
      zenithColorHex: '#030a17',
      midSkyColorHex: '#0a1b36',
      horizonColorHex: '#163054',
      fogColorHex: '#163054',
      sunColorHex: '#5e96d4',
      moonColorHex: '#8ec5fc',
      ambientSkyHex: '#2f507d',
      ambientGroundHex: '#0a1322',
      cloudTintHex: '#213a61',
      cityGlowColorHex: '#152947',
      waterDeepHex: '#051529',
      waterShallowHex: '#113a5e',
    };
    return {
      preset,
      labelEn: 'Storm Night',
      labelVi: 'Đêm Bão',
      atmosphere,
      cloudCoverage: 0.80,
      rainIntensity: 0.95,
      asphaltWetness: 1.0,
      floodReflectBoost: 1.25,
    };
  }

  // DEFAULT HERO: Storm-Blue Monsoon Squall / Rain-Slicked Tactical Twilight Saigon
  // Crisp storm-indigo cloud deck + luminous steel-cyan Saigon River + warm golden interior accents
  const atmosphere: DiurnalAtmosphereState = {
    hours: 18.2 + shiftBias * 0.45,
    season: 'summer',
    activeKeyframe: 'night',
    sunElevationDeg: 13.5,
    sunAzimuthDeg: 242,
    sunDirection: [-0.74, 0.34, -0.58],
    moonDirection: [0.58, 0.55, 0.60],
    sunAltitudeFactor: 0.34,
    goldenFactor: 0.12,
    blueHourFactor: 0.94,
    nightFactor: 0.66,
    interiorWarmthFactor: 0.94,
    starVisibility: 0.08,
    cityGlowIntensity: 0.52,
    sunIntensity: 1.95,
    moonIntensity: 0.85,
    hemiIntensity: 0.82,
    envIntensity: 1.04,
    exposure: 1.16,
    fogDensity: 0.0036,
    specularGlitterStrength: 1.36,
    zenithColorHex: '#08162e',
    midSkyColorHex: '#132e54',
    horizonColorHex: '#284d78',
    fogColorHex: '#284d78',
    sunColorHex: '#93ccf5',
    moonColorHex: '#7dd3fc',
    ambientSkyHex: '#4c7cb3',
    ambientGroundHex: '#101d30',
    cloudTintHex: '#3a5d87',
    cityGlowColorHex: '#1e395c',
    waterDeepHex: '#0a2745',
    waterShallowHex: '#1d5d82',
  };

  return {
    preset: 'MONSOON_SQUALL',
    labelEn: 'Monsoon Squall',
    labelVi: 'Mưa Giông',
    atmosphere,
    cloudCoverage: 0.84,
    rainIntensity: 0.85,
    asphaltWetness: 0.96,
    floodReflectBoost: 1.15,
  };
}
