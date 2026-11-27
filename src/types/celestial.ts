export type CelestialCategory = 'star' | 'planet' | 'sun' | 'moon' | 'dso' | 'constellation';

export type AppThemeId =
  | 'midnight-observatory'
  | 'antique-atlas'
  | 'kodak-vintage'
  | 'aurora-forest'
  | 'pastel-dawn'
  | 'velvet-nebula';

export interface StarEntry {
  id: string;
  nameKo: string;
  nameEn: string;
  constellationId: string;
  /** Right Ascension in hours (0 - 24, J2000) */
  ra: number;
  /** Declination in degrees (-90 to +90, J2000) */
  dec: number;
  /** Apparent visual magnitude */
  mag: number;
  /** B-V color index (-0.3 blue to +1.8 red) */
  bv: number;
  /** Distance in light years */
  distanceLy?: number;
  description?: string;
}

export interface ConstellationArtShape {
  /** Polylines or curves expressed in barycentric / star-anchored coordinates or J2000 RA/Dec points */
  paths: Array<{
    points: Array<[number, number]>; // [raHours, decDeg]
    closed?: boolean;
    fillOpacity?: number;
  }>;
}

export interface ConstellationEntry {
  id: string;
  abbr: string;
  nameKo: string;
  nameLatin: string;
  season: '봄' | '여름' | '가을' | '겨울' | '사계절(북천)' | '남반구';
  brightestStarId: string;
  /** Pairs of star IDs forming constellation stick lines */
  lines: Array<[string, string]>;
  /** Center RA (hours) and Dec (degrees) for label placement */
  centerRa: number;
  centerDec: number;
  mythology: string;
  summary: string;
  /** Stylized geometric constellation illustration paths in J2000 [ra, dec] */
  artPaths?: Array<Array<[number, number]>>;
}

export interface DeepSkyObject {
  id: string;
  messier: string;
  nameKo: string;
  nameEn: string;
  type: '은하' | '성운' | '산개성단' | '구상성단';
  constellationId: string;
  ra: number;
  dec: number;
  mag: number;
  distanceLy: string;
  description: string;
}

export interface SolarSystemBodyHorizontal {
  id: string;
  nameKo: string;
  nameEn: string;
  category: 'planet' | 'sun' | 'moon';
  ra: number;
  dec: number;
  az: number;
  alt: number;
  mag: number;
  color: string;
  radiusPx: number;
  phaseAngle?: number;
  illumination?: number;
  distanceAu: number;
  riseTime: Date | null;
  setTime: Date | null;
  transitTime: Date | null;
  description: string;
}

export interface ObserverLocation {
  lat: number;
  lon: number;
  elevation: number;
  label: string;
  isGps: boolean;
}

export interface SkyDisplaySettings {
  showConstellationLines: boolean;
  showConstellationNames: boolean;
  showConstellationArt: boolean;
  showStarNames: boolean;
  showPlanets: boolean;
  showDeepSky: boolean;
  showGrid: boolean;
  showEcliptic: boolean;
  showMilkyWay: boolean;
  showHorizon: boolean;
  nightVisionRed: boolean;
  themeId: AppThemeId;
  magnitudeLimit: number;
  astrometryApiKey: string;
}

export interface SelectableTarget {
  id: string;
  category: CelestialCategory;
  nameKo: string;
  nameSub: string;
  ra: number;
  dec: number;
  az: number;
  alt: number;
  mag?: number;
  distanceLabel?: string;
  description: string;
  mythology?: string;
  season?: string;
  riseTime?: Date | null;
  setTime?: Date | null;
  illumination?: number;
}

export interface SavedSkyCapture {
  id: string;
  createdAt: string;
  observedAt: string;
  source: 'ar-camera' | 'photo-solver' | 'planetarium';
  imageDataUrl: string;
  rawImageDataUrl?: string;
  title: string;
  notes: string;
  locationLabel: string;
  lat: number;
  lon: number;
  centerAz?: number;
  centerAlt?: number;
  centerRa?: number;
  centerDec?: number;
  fovDeg: number;
  detectedConstellations: string[]; // Korean names
  detectedObjects: string[];
  favorite: boolean;
}
