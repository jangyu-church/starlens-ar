import * as Astronomy from 'astronomy-engine';
import type { ObserverLocation, SolarSystemBodyHorizontal } from '../types/celestial';
import { CONSTELLATIONS } from '../data/constellations';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Compute Local Apparent Sidereal Time in hours [0, 24)
 */
export function getLocalSiderealTimeHours(date: Date, lonDeg: number): number {
  const gst = Astronomy.SiderealTime(date); // Greenwich Apparent Sidereal Time in hours
  let lst = (gst + lonDeg / 15) % 24;
  if (lst < 0) lst += 24;
  return lst;
}

/**
 * Fast precession from J2000 to epoch of date + spherical conversion to Horizontal (Azimuth, Altitude)
 * Azimuth: 0 = North, 90 = East, 180 = South, 270 = West
 * Altitude: -90 to +90 degrees (with optional atmospheric refraction near horizon)
 */
export function equatorialToHorizontalFast(
  raJ2000Hours: number,
  decJ2000Deg: number,
  lstHours: number,
  latDeg: number,
  yearsSinceJ2000: number,
  applyRefraction = true
): { az: number; alt: number } {
  // Approximate J2000 precession (accurate within ~1 arcmin over +-50 years)
  const raRad0 = raJ2000Hours * 15 * DEG2RAD;
  const decRad0 = decJ2000Deg * DEG2RAD;
  const mDegPerYr = 0.0128123; // ~46.12 arcsec/yr
  const nDegPerYr = 0.0055675; // ~20.04 arcsec/yr

  const dRaDeg = (mDegPerYr + nDegPerYr * Math.sin(raRad0) * Math.tan(Math.max(-1.55, Math.min(1.55, decRad0)))) * yearsSinceJ2000;
  const dDecDeg = nDegPerYr * Math.cos(raRad0) * yearsSinceJ2000;

  const raHours = raJ2000Hours + dRaDeg / 15;
  const decDeg = Math.max(-89.999, Math.min(89.999, decJ2000Deg + dDecDeg));

  let haHours = lstHours - raHours;
  const haRad = haHours * 15 * DEG2RAD;
  const decRad = decDeg * DEG2RAD;
  const latRad = latDeg * DEG2RAD;

  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const sinDec = Math.sin(decRad);
  const cosDec = Math.cos(decRad);
  const cosHa = Math.cos(haRad);
  const sinHa = Math.sin(haRad);

  const sinAlt = sinDec * sinLat + cosDec * cosLat * cosHa;
  let alt = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD2DEG;

  // Azimuth measured clockwise from North
  const y = -cosDec * sinHa;
  const x = sinDec * cosLat - cosDec * sinLat * cosHa;
  let az = Math.atan2(y, x) * RAD2DEG;
  if (az < 0) az += 360;

  if (applyRefraction && alt > -1.0 && alt < 89.0) {
    // Bennett's atmospheric refraction formula in arcminutes
    const rArcMin = 1.02 / Math.tan((alt + 10.3 / (alt + 5.11)) * DEG2RAD);
    alt += rArcMin / 60;
  }

  return { az, alt };
}

/**
 * Inverse conversion: Horizontal (Az, Alt) -> J2000 Equatorial (RA hours, Dec deg)
 */
export function horizontalToEquatorial(
  azDeg: number,
  altDeg: number,
  date: Date,
  loc: ObserverLocation
): { ra: number; dec: number } {
  const lstHours = getLocalSiderealTimeHours(date, loc.lon);
  const azRad = azDeg * DEG2RAD;
  const altRad = altDeg * DEG2RAD;
  const latRad = loc.lat * DEG2RAD;

  const sinDec = Math.sin(altRad) * Math.sin(latRad) + Math.cos(altRad) * Math.cos(latRad) * Math.cos(azRad);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD2DEG;

  const y = -Math.sin(azRad) * Math.cos(altRad);
  const x = Math.cos(latRad) * Math.sin(altRad) - Math.sin(latRad) * Math.cos(altRad) * Math.cos(azRad);
  const haHours = (Math.atan2(y, x) * RAD2DEG) / 15;
  let ra = (lstHours - haHours) % 24;
  if (ra < 0) ra += 24;

  return { ra, dec };
}

/**
 * Convert Horizontal (az, alt) to 3D unit vector in East-North-Up (ENU) frame:
 * X = East, Y = North, Z = Up (Zenith)
 */
export function horizontalToUnitVec(azDeg: number, altDeg: number): [number, number, number] {
  const az = azDeg * DEG2RAD;
  const alt = altDeg * DEG2RAD;
  const cosAlt = Math.cos(alt);
  return [
    cosAlt * Math.sin(az), // East
    cosAlt * Math.cos(az), // North
    Math.sin(alt),         // Up
  ];
}

export function unitVecToHorizontal(v: [number, number, number]): { az: number; alt: number } {
  const [e, n, u] = v;
  const alt = Math.asin(Math.max(-1, Math.min(1, u))) * RAD2DEG;
  let az = Math.atan2(e, n) * RAD2DEG;
  if (az < 0) az += 360;
  return { az, alt };
}

export interface CameraBasis {
  forward: [number, number, number];
  right: [number, number, number];
  up: [number, number, number];
  fovRad: number;
  focalPx: number;
  width: number;
  height: number;
}

/**
 * Build orthonormal 3D camera basis from (viewAz, viewAlt, viewRoll) without zenith singularity
 */
export function createCameraBasis(
  viewAzDeg: number,
  viewAltDeg: number,
  viewRollDeg: number,
  fovDeg: number,
  width: number,
  height: number
): CameraBasis {
  const az = viewAzDeg * DEG2RAD;
  const alt = viewAltDeg * DEG2RAD;
  const cosAlt = Math.cos(alt);
  const sinAlt = Math.sin(alt);
  const sinAz = Math.sin(az);
  const cosAz = Math.cos(az);

  const forward: [number, number, number] = [cosAlt * sinAz, cosAlt * cosAz, sinAlt];
  // Analytic horizontal right vector: derivative wrt az -> (cosAz, -sinAz, 0)
  const right0: [number, number, number] = [cosAz, -sinAz, 0];
  // Analytic up vector: right0 x forward = (-sinAlt * sinAz, -sinAlt * cosAz, cosAlt)
  const up0: [number, number, number] = [-sinAlt * sinAz, -sinAlt * cosAz, cosAlt];

  const roll = viewRollDeg * DEG2RAD;
  const cosR = Math.cos(roll);
  const sinR = Math.sin(roll);

  const right: [number, number, number] = [
    right0[0] * cosR + up0[0] * sinR,
    right0[1] * cosR + up0[1] * sinR,
    right0[2] * cosR + up0[2] * sinR,
  ];
  const up: [number, number, number] = [
    -right0[0] * sinR + up0[0] * cosR,
    -right0[1] * sinR + up0[1] * cosR,
    -right0[2] * sinR + up0[2] * cosR,
  ];

  const fovRad = fovDeg * DEG2RAD;
  const refDim = Math.max(width, height);
  // Stereographic projection focal scale: smooth wide-angle up to 110 deg without rectilinear edge stretching!
  const focalPx = (refDim * 0.5) / Math.tan(fovRad * 0.25) * 0.5;

  return { forward, right, up, fovRad, focalPx, width, height };
}

export interface ScreenProjection {
  x: number;
  y: number;
  visible: boolean;
  cosAngle: number;
}

/**
 * Stereographic celestial projection onto 2D screen coordinates.
 * Preserves local star shapes (conformal!) even at wide FOV, while matching phone camera perspective near center.
 */
export function projectHorizontalToScreen(
  azDeg: number,
  altDeg: number,
  cam: CameraBasis
): ScreenProjection {
  const v = horizontalToUnitVec(azDeg, altDeg);
  const cz = v[0] * cam.forward[0] + v[1] * cam.forward[1] + v[2] * cam.forward[2];
  if (cz <= -0.25) {
    return { x: -9999, y: -9999, visible: false, cosAngle: cz };
  }
  const cx = v[0] * cam.right[0] + v[1] * cam.right[1] + v[2] * cam.right[2];
  const cy = v[0] * cam.up[0] + v[1] * cam.up[1] + v[2] * cam.up[2];

  // Stereographic projection: k = 2 / (1 + cz)
  const k = 2 / (1 + cz);
  const sx = cam.width * 0.5 + cx * k * cam.focalPx;
  const sy = cam.height * 0.5 - cy * k * cam.focalPx;

  const margin = 160;
  const visible =
    cz > 0.05 &&
    sx >= -margin &&
    sx <= cam.width + margin &&
    sy >= -margin &&
    sy <= cam.height + margin;

  return { x: sx, y: sy, visible, cosAngle: cz };
}

/**
 * Unproject screen pixel (x, y) back to Horizontal (Az, Alt)
 */
export function screenToHorizontal(
  x: number,
  y: number,
  cam: CameraBasis
): { az: number; alt: number } {
  const dx = (x - cam.width * 0.5) / cam.focalPx;
  const dy = (cam.height * 0.5 - y) / cam.focalPx;
  const r2 = dx * dx + dy * dy;
  const denom = 4 + r2;
  const cx = (4 * dx) / denom;
  const cy = (4 * dy) / denom;
  const cz = (4 - r2) / denom;

  const world: [number, number, number] = [
    cx * cam.right[0] + cy * cam.up[0] + cz * cam.forward[0],
    cx * cam.right[1] + cy * cam.up[1] + cz * cam.forward[1],
    cx * cam.right[2] + cy * cam.up[2] + cz * cam.forward[2],
  ];
  return unitVecToHorizontal(world);
}

/**
 * Compute AR Wayfinder directional guidance toward a target (az, alt)
 */
export function computeTargetGuidance(
  targetAz: number,
  targetAlt: number,
  cam: CameraBasis
): {
  angularDistanceDeg: number;
  angleRad: number;
  inReticle: boolean;
  directionHintKo: string;
} {
  const v = horizontalToUnitVec(targetAz, targetAlt);
  const cz = Math.max(-1, Math.min(1, v[0] * cam.forward[0] + v[1] * cam.forward[1] + v[2] * cam.forward[2]));
  const cx = v[0] * cam.right[0] + v[1] * cam.right[1] + v[2] * cam.right[2];
  const cy = v[0] * cam.up[0] + v[1] * cam.up[1] + v[2] * cam.up[2];

  const angularDistanceDeg = Math.acos(cz) * RAD2DEG;
  const angleRad = Math.atan2(-cy, cx); // screen space (y down)
  const inReticle = angularDistanceDeg < 6.5;

  let horiz = '';
  let vert = '';
  if (cx > 0.18) horiz = '오른쪽';
  else if (cx < -0.18) horiz = '왼쪽';
  if (cy > 0.18) vert = '위';
  else if (cy < -0.18) vert = '아래';

  let directionHintKo = '정면 시야 안';
  if (!inReticle) {
    if (cz < -0.2) {
      directionHintKo = `뒤쪽 하늘 (${horiz || '반대 방향'})`;
    } else if (horiz && vert) {
      directionHintKo = `${horiz} ${vert}`;
    } else {
      directionHintKo = horiz || vert || '시야 중앙 근처';
    }
  }

  return { angularDistanceDeg, angleRad, inReticle, directionHintKo };
}

const PLANET_META: Array<{
  body: Astronomy.Body;
  id: string;
  nameKo: string;
  nameEn: string;
  category: 'sun' | 'moon' | 'planet';
  color: string;
  radiusPx: number;
  description: string;
}> = [
  {
    body: Astronomy.Body.Sun,
    id: 'sun',
    nameKo: '태양',
    nameEn: 'Sun',
    category: 'sun',
    color: '#ffdd66',
    radiusPx: 13,
    description: '태양계의 중심 항성입니다. 해가 지평선 아래로 18° 이상 내려가는 천문박명 이후 가장 어두운 별빛을 볼 수 있습니다.',
  },
  {
    body: Astronomy.Body.Moon,
    id: 'moon',
    nameKo: '달',
    nameEn: 'Moon',
    category: 'moon',
    color: '#f4f1de',
    radiusPx: 12,
    description: '지구의 유일한 자연 위성으로 매일 위상과 뜨는 시각이 약 50분씩 달라집니다.',
  },
  {
    body: Astronomy.Body.Mercury,
    id: 'mercury',
    nameKo: '수성',
    nameEn: 'Mercury',
    category: 'planet',
    color: '#c9c2b8',
    radiusPx: 4.5,
    description: '태양에 가장 가까운 내행성으로 해 진 직후 서쪽 하늘이나 해 뜨기 직전 동쪽 지평선 근처에서 잠깐 관측됩니다.',
  },
  {
    body: Astronomy.Body.Venus,
    id: 'venus',
    nameKo: '금성 (샛별)',
    nameEn: 'Venus',
    category: 'planet',
    color: '#fff6d6',
    radiusPx: 7.2,
    description: '태양과 달 다음으로 하늘에서 가장 눈부시게 빛나는 행성(-4등급)으로 초저녁 개밥바라기 또는 새벽 샛별로 불립니다.',
  },
  {
    body: Astronomy.Body.Mars,
    id: 'mars',
    nameKo: '화성',
    nameEn: 'Mars',
    category: 'planet',
    color: '#ff7b54',
    radiusPx: 5.5,
    description: '산화철로 덮인 표면 때문에 밤하늘에서도 뚜렷한 붉은빛(형혹성)으로 빛나는 지구형 행성입니다.',
  },
  {
    body: Astronomy.Body.Jupiter,
    id: 'jupiter',
    nameKo: '목성',
    nameEn: 'Jupiter',
    category: 'planet',
    color: '#ffe3b3',
    radiusPx: 6.8,
    description: '태양계에서 가장 거대한 가스 행성으로 쌍안경만으로도 4대 갈릴레이 위성(이오, 유로파, 가니메데, 칼리스토)을 볼 수 있습니다.',
  },
  {
    body: Astronomy.Body.Saturn,
    id: 'saturn',
    nameKo: '토성',
    nameEn: 'Saturn',
    category: 'planet',
    color: '#f3d58d',
    radiusPx: 6.0,
    description: '얼음과 암석 입자로 이루어진 아름다운 고리를 지닌 행성으로 은은한 황금빛으로 빛납니다.',
  },
  {
    body: Astronomy.Body.Uranus,
    id: 'uranus',
    nameKo: '천왕성',
    nameEn: 'Uranus',
    category: 'planet',
    color: '#9be8ee',
    radiusPx: 4.0,
    description: '자전축이 거의 옆으로 누운 채 공전하는 청록빛 얼음 거대 행성입니다 (약 5.7등급).',
  },
  {
    body: Astronomy.Body.Neptune,
    id: 'neptune',
    nameKo: '해왕성',
    nameEn: 'Neptune',
    category: 'planet',
    color: '#6b9cff',
    radiusPx: 3.8,
    description: '태양계 가장 바깥쪽을 도는 짙은 푸른색 행성으로 쌍안경이나 소형 망원경으로 관측할 수 있습니다.',
  },
];

/**
 * Compute real-time positions of Sun, Moon, and Planets
 */
export function computeSolarSystemBodies(
  date: Date,
  loc: ObserverLocation,
  includeEvents = false
): SolarSystemBodyHorizontal[] {
  const observer = new Astronomy.Observer(loc.lat, loc.lon, loc.elevation);

  return PLANET_META.map((meta) => {
    const eqOfDate = Astronomy.Equator(meta.body, date, observer, true, true);
    const eqJ2000 = Astronomy.Equator(meta.body, date, observer, false, true);
    const hor = Astronomy.Horizon(date, observer, eqOfDate.ra, eqOfDate.dec, 'normal');
    const illum = Astronomy.Illumination(meta.body, date);

    let riseTime: Date | null = null;
    let setTime: Date | null = null;
    let transitTime: Date | null = null;

    if (includeEvents) {
      const startOfWindow = new Date(date.getTime() - 6 * 3600 * 1000);
      const r = Astronomy.SearchRiseSet(meta.body, observer, +1, startOfWindow, 1.5);
      const s = Astronomy.SearchRiseSet(meta.body, observer, -1, startOfWindow, 1.5);
      const t = Astronomy.SearchHourAngle(meta.body, observer, 0, startOfWindow, +1);
      riseTime = r ? r.date : null;
      setTime = s ? s.date : null;
      transitTime = t ? t.time.date : null;
    }

    return {
      id: meta.id,
      nameKo: meta.nameKo,
      nameEn: meta.nameEn,
      category: meta.category,
      ra: eqJ2000.ra,
      dec: eqJ2000.dec,
      az: hor.azimuth,
      alt: hor.altitude,
      mag: Number(illum.mag.toFixed(2)),
      color: meta.color,
      radiusPx: meta.radiusPx,
      phaseAngle: meta.body === Astronomy.Body.Moon ? Astronomy.MoonPhase(date) : illum.phase_angle,
      illumination: Math.round(illum.phase_fraction * 100),
      distanceAu: illum.geo_dist,
      riseTime,
      setTime,
      transitTime,
      description: meta.description,
    };
  });
}

/**
 * Compute approximate rise & set times for any fixed J2000 coordinate (star, constellation, DSO)
 */
export function computeFixedObjectRiseSet(
  raHours: number,
  decDeg: number,
  date: Date,
  loc: ObserverLocation
): { riseTime: Date | null; setTime: Date | null; alwaysAbove: boolean; neverRises: boolean } {
  const latRad = loc.lat * DEG2RAD;
  const decRad = decDeg * DEG2RAD;
  const h0Rad = -0.5667 * DEG2RAD; // standard refraction at horizon

  const cosH = (Math.sin(h0Rad) - Math.sin(latRad) * Math.sin(decRad)) / (Math.cos(latRad) * Math.cos(decRad));
  if (cosH < -1) {
    return { riseTime: null, setTime: null, alwaysAbove: true, neverRises: false };
  }
  if (cosH > 1) {
    return { riseTime: null, setTime: null, alwaysAbove: false, neverRises: true };
  }

  const haHours = (Math.acos(cosH) * RAD2DEG) / 15;
  const lstNow = getLocalSiderealTimeHours(date, loc.lon);

  let diffTransit = raHours - lstNow;
  if (diffTransit < -12) diffTransit += 24;
  if (diffTransit > 12) diffTransit -= 24;

  const siderealToSolar = 0.99726957;
  const transitMs = date.getTime() + diffTransit * siderealToSolar * 3600 * 1000;
  const halfSpanMs = haHours * siderealToSolar * 3600 * 1000;

  return {
    riseTime: new Date(transitMs - halfSpanMs),
    setTime: new Date(transitMs + halfSpanMs),
    alwaysAbove: false,
    neverRises: false,
  };
}

export function getMoonPhaseLabel(moonPhaseLon: number): { nameKo: string; emoji: string } {
  const p = ((moonPhaseLon % 360) + 360) % 360;
  if (p < 18 || p >= 342) return { nameKo: '삭 (그믐·신월)', emoji: '🌑' };
  if (p < 72) return { nameKo: '초승달', emoji: '🌒' };
  if (p < 108) return { nameKo: '상현달', emoji: '🌓' };
  if (p < 162) return { nameKo: '상현망간의 달', emoji: '🌔' };
  if (p < 198) return { nameKo: '보름달 (망)', emoji: '🌕' };
  if (p < 252) return { nameKo: '하현망간의 달', emoji: '🌖' };
  if (p < 288) return { nameKo: '하현달', emoji: '🌗' };
  return { nameKo: '그믐달', emoji: '🌘' };
}

export interface TonightSummary {
  sunset: Date | null;
  sunrise: Date | null;
  astroDusk: Date | null;
  astroDawn: Date | null;
  moonPhaseName: string;
  moonEmoji: string;
  moonIllumination: number;
  moonPhaseAngle: number;
  moonRise: Date | null;
  moonSet: Date | null;
  moonAltNow: number;
  darknessQuality: string;
  bodies: SolarSystemBodyHorizontal[];
  bestConstellationsTonight: Array<{
    id: string;
    nameKo: string;
    nameLatin: string;
    season: string;
    altAt9Pm: number;
    azAt9Pm: number;
    summary: string;
  }>;
}

export function computeTonightSummary(date: Date, loc: ObserverLocation): TonightSummary {
  const observer = new Astronomy.Observer(loc.lat, loc.lon, loc.elevation);

  // Anchor around local noon of the selected date to find tonight's sunset -> tomorrow's sunrise
  const noon = new Date(date);
  noon.setHours(12, 0, 0, 0);

  const sunset = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, noon, 1)?.date ?? null;
  const sunrise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, sunset ?? noon, 1)?.date ?? null;
  const astroDusk = Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, -1, noon, 1, -18)?.date ?? null;
  const astroDawn = Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, +1, sunset ?? noon, 1, -18)?.date ?? null;

  const bodies = computeSolarSystemBodies(date, loc, true);
  const moon = bodies.find((b) => b.id === 'moon')!;
  const moonPhaseLon = Astronomy.MoonPhase(date);
  const { nameKo: moonPhaseName, emoji: moonEmoji } = getMoonPhaseLabel(moonPhaseLon);

  let darknessQuality = '보통 (달빛 일부 영향)';
  if (moon.illumination! <= 25) {
    darknessQuality = '최상 (달빛이 어두워 은하수·성운 관측 최적)';
  } else if (moon.illumination! >= 80) {
    darknessQuality = '밝은 달밤 (달·행성·밝은 일등성 관측 추천)';
  }

  // Evaluate constellations at 21:00 local time tonight (or current selected time if already night)
  const evalTime = new Date(date);
  if (evalTime.getHours() >= 7 && evalTime.getHours() < 19) {
    evalTime.setHours(21, 0, 0, 0);
  }
  const lst = getLocalSiderealTimeHours(evalTime, loc.lon);
  const yrs = (evalTime.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400 * 1000);

  const bestConstellationsTonight = CONSTELLATIONS.map((c) => {
    const { az, alt } = equatorialToHorizontalFast(c.centerRa, c.centerDec, lst, loc.lat, yrs, true);
    return {
      id: c.id,
      nameKo: c.nameKo,
      nameLatin: c.nameLatin,
      season: c.season,
      altAt9Pm: Math.round(alt),
      azAt9Pm: Math.round(az),
      summary: c.summary,
    };
  })
    .filter((c) => c.altAt9Pm >= 22)
    .sort((a, b) => b.altAt9Pm - a.altAt9Pm)
    .slice(0, 8);

  return {
    sunset,
    sunrise,
    astroDusk,
    astroDawn,
    moonPhaseName,
    moonEmoji,
    moonIllumination: moon.illumination ?? 0,
    moonPhaseAngle: moonPhaseLon,
    moonRise: moon.riseTime,
    moonSet: moon.setTime,
    moonAltNow: Math.round(moon.alt),
    darknessQuality,
    bodies,
    bestConstellationsTonight,
  };
}

/** Precomputed J2000 points along the Ecliptic (obliquity = 23.4393 deg) */
export const ECLIPTIC_J2000_POINTS: Array<[number, number]> = Array.from({ length: 73 }, (_, i) => {
  const lonRad = (i * 5 * Math.PI) / 180;
  const eps = 23.4393 * DEG2RAD;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lonRad)) * RAD2DEG;
  let raRad = Math.atan2(Math.cos(eps) * Math.sin(lonRad), Math.cos(lonRad));
  if (raRad < 0) raRad += Math.PI * 2;
  return [(raRad * 12) / Math.PI, dec];
});

/** Precomputed J2000 points along the Galactic Plane (Milky Way spine + width) */
export const MILKY_WAY_J2000_NODES: Array<{ ra: number; dec: number; intensity: number; radiusDeg: number }> =
  Array.from({ length: 60 }, (_, i) => {
    const lDeg = i * 6;
    const l = lDeg * DEG2RAD;
    const dG = 27.1283 * DEG2RAD;
    const aG = 192.8595 * DEG2RAD;
    const lNCP = 122.9319 * DEG2RAD;

    const sinDec = Math.cos(dG) * Math.cos(lNCP - l);
    const dec = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD2DEG;
    const y = Math.sin(lNCP - l);
    const x = Math.sin(dG) * Math.cos(lNCP - l);
    let raRad = Math.atan2(y, x) + aG;
    if (raRad < 0) raRad += Math.PI * 2;
    if (raRad >= Math.PI * 2) raRad -= Math.PI * 2;

    // Brightest near Galactic Center (Sagittarius/Scorpius l ~ 0 / 360) & Cygnus (l ~ 80)
    const distFromCenter = Math.min(lDeg, 360 - lDeg);
    const intensity = distFromCenter < 55 ? 1.0 - distFromCenter * 0.008 : 0.48 + 0.15 * Math.cos((lDeg - 80) * DEG2RAD);
    const radiusDeg = distFromCenter < 45 ? 15 : 10.5;
    return { ra: (raRad * 12) / Math.PI, dec, intensity, radiusDeg };
  });

export function azimuthToCardinalKo(az: number): string {
  const dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  const idx = Math.round((((az % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function formatRaHms(raHours: number): string {
  const h = Math.floor(raHours);
  const mFloat = (raHours - h) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function formatDecDms(decDeg: number): string {
  const sign = decDeg >= 0 ? '+' : '-';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  return `${sign}${d}° ${String(m).padStart(2, '0')}′`;
}
