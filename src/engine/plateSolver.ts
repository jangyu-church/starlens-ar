import ExifReader from 'exifreader';
import { NAMED_STARS, bvToStarColor } from '../data/starCatalog';
import { CONSTELLATIONS, DEEP_SKY_OBJECTS } from '../data/constellations';
import type { StarEntry } from '../types/celestial';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export interface DetectedImageStar {
  x: number; // in normalized image coordinates [0..width]
  y: number; // in normalized image coordinates [0..height]
  flux: number;
  peak: number;
}

export interface SkyPhotoWCS {
  centerRa: number; // J2000 hours (0..24)
  centerDec: number; // J2000 degrees (-90..+90)
  fovDeg: number; // Horizontal field of view in degrees
  rollDeg: number; // Roll angle in degrees
  parity: 1 | -1; // +1 standard sky look-up, -1 mirrored
}

export interface MatchedStarResult {
  star: StarEntry;
  imgX: number;
  imgY: number;
  projX: number;
  projY: number;
  errorPx: number;
}

export interface PhotoSolveResult {
  solved: boolean;
  method: 'geometric-ransac' | 'astrometry-api' | 'exif-seed' | 'manual';
  confidence: number; // 0..100
  wcs: SkyPhotoWCS;
  detectedStars: DetectedImageStar[];
  matchedStars: MatchedStarResult[];
  detectedConstellations: string[];
  exifSummary?: string;
  message: string;
}

/** Convert J2000 (RA hours, Dec deg) to 3D celestial unit vector */
function eqToVec(raHours: number, decDeg: number): [number, number, number] {
  const ra = raHours * 15 * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosD = Math.cos(dec);
  return [cosD * Math.cos(ra), cosD * Math.sin(ra), Math.sin(dec)];
}

function vecToEq(v: [number, number, number]): { ra: number; dec: number } {
  const dec = Math.asin(Math.max(-1, Math.min(1, v[2]))) * RAD2DEG;
  let raRad = Math.atan2(v[1], v[0]);
  if (raRad < 0) raRad += Math.PI * 2;
  return { ra: (raRad * 12) / Math.PI, dec };
}

function dot3(a: [number, number, number], b: [number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function norm3(a: [number, number, number]): [number, number, number] {
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
}

/**
 * Project J2000 (RA, Dec) onto an image given SkyPhotoWCS (stereographic projection)
 * When looking UP at the celestial sphere from inside Earth:
 * North (+Dec) is Up (+Y_cam -> -Y_screen), East (+RA) is LEFT (-X_cam) when parity = +1!
 */
export function projectEquatorialToPhoto(
  raHours: number,
  decDeg: number,
  wcs: SkyPhotoWCS,
  width: number,
  height: number
): { x: number; y: number; visible: boolean; cosAngle: number } {
  const v = eqToVec(raHours, decDeg);
  const forward = eqToVec(wcs.centerRa, wcs.centerDec);

  // Local Celestial North tangent vector at forward:
  const northPole: [number, number, number] = [0, 0, 1];
  let east0 = cross3(northPole, forward); // Points toward increasing RA (East)
  if (Math.hypot(east0[0], east0[1], east0[2]) < 1e-4) {
    east0 = [1, 0, 0];
  } else {
    east0 = norm3(east0);
  }
  // Looking from inside the celestial sphere, West (-east0) is to the RIGHT on a standard upright sky photo!
  const right0: [number, number, number] = [
    -east0[0] * wcs.parity,
    -east0[1] * wcs.parity,
    -east0[2] * wcs.parity,
  ];
  const up0 = norm3(cross3(forward, east0)); // Points toward Celestial North

  const roll = wcs.rollDeg * DEG2RAD;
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

  const cz = dot3(v, forward);
  if (cz <= 0.1) {
    return { x: -9999, y: -9999, visible: false, cosAngle: cz };
  }
  const cx = dot3(v, right);
  const cy = dot3(v, up);

  const focalPx = (width * 0.5) / Math.tan(wcs.fovDeg * DEG2RAD * 0.25) * 0.5;
  const k = 2 / (1 + cz);
  const x = width * 0.5 + cx * k * focalPx;
  const y = height * 0.5 - cy * k * focalPx;

  const visible = x >= -60 && x <= width + 60 && y >= -60 && y <= height + 60;
  return { x, y, visible, cosAngle: cz };
}

/**
 * Step 1: Detect bright star centroids in an uploaded photograph using
 * O(N) Summed-Area Table background subtraction + sub-pixel flux-weighted centroiding.
 */
export function detectStarsInImage(
  img: HTMLImageElement | HTMLCanvasElement,
  analysisWidth = 800
): { stars: DetectedImageStar[]; scaleBack: number; procW: number; procH: number } {
  const origW = img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const origH = img instanceof HTMLImageElement ? img.naturalHeight || img.height : img.height;

  const scale = Math.min(1, analysisWidth / Math.max(1, origW));
  const w = Math.max(64, Math.round(origW * scale));
  const h = Math.max(64, Math.round(origH * scale));

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { stars: [], scaleBack: 1 / scale, procW: w, procH: h };

  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    lum[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  // Summed-area table for fast 29x29 local background estimation
  const sat = new Float64Array((w + 1) * (h + 1));
  for (let y = 1; y <= h; y++) {
    let rowSum = 0;
    for (let x = 1; x <= w; x++) {
      rowSum += lum[(y - 1) * w + (x - 1)];
      sat[y * (w + 1) + x] = sat[(y - 1) * (w + 1) + x] + rowSum;
    }
  }

  const diff = new Float32Array(w * h);
  const rBg = 14;
  let sumDiffSq = 0;
  let countValid = 0;

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - rBg);
    const y1 = Math.min(h, y + rBg + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - rBg);
      const x1 = Math.min(w, x + rBg + 1);
      const area = (x1 - x0) * (y1 - y0);
      const bg =
        (sat[y1 * (w + 1) + x1] -
          sat[y0 * (w + 1) + x1] -
          sat[y1 * (w + 1) + x0] +
          sat[y0 * (w + 1) + x0]) /
        area;
      const d = Math.max(0, lum[y * w + x] - bg);
      diff[y * w + x] = d;
      sumDiffSq += d * d;
      countValid++;
    }
  }

  const rms = Math.sqrt(sumDiffSq / Math.max(1, countValid));
  const threshold = Math.max(14, rms * 3.4);

  const rawPeaks: DetectedImageStar[] = [];
  const margin = 8;
  const nmsR = 6;

  for (let y = margin; y < h - margin; y++) {
    for (let x = margin; x < w - margin; x++) {
      const val = diff[y * w + x];
      if (val < threshold) continue;

      // Local maximum check within nmsR
      let isMax = true;
      for (let dy = -nmsR; dy <= nmsR && isMax; dy++) {
        const rowOffset = (y + dy) * w;
        for (let dx = -nmsR; dx <= nmsR; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (diff[rowOffset + (x + dx)] > val) {
            isMax = false;
            break;
          }
        }
      }
      if (!isMax) continue;

      // Reject single-pixel hot noise if immediate neighbors have near-zero signal
      const neighborSum =
        diff[(y - 1) * w + x] +
        diff[(y + 1) * w + x] +
        diff[y * w + (x - 1)] +
        diff[y * w + (x + 1)];
      if (neighborSum < val * 0.35) continue;

      // Sub-pixel flux-weighted centroid in 7x7 window
      let sumW = 0;
      let sumWX = 0;
      let sumWY = 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const wVal = diff[(y + dy) * w + (x + dx)];
          if (wVal > threshold * 0.25) {
            sumW += wVal;
            sumWX += wVal * (x + dx);
            sumWY += wVal * (y + dy);
          }
        }
      }

      if (sumW > 0) {
        rawPeaks.push({
          x: (sumWX / sumW) / scale,
          y: (sumWY / sumW) / scale,
          flux: sumW,
          peak: val,
        });
      }
    }
  }

  rawPeaks.sort((a, b) => b.flux - a.flux);
  return { stars: rawPeaks.slice(0, 40), scaleBack: 1 / scale, procW: origW, procH: origH };
}

interface CatalogTriangle {
  // Ordered vertex indices into SOLVER_STARS: v0 opposite longest side, or ordered by side lengths:
  // Specifically: pA--pB is shortest side s1, pB--pC is middle side s2, pA--pC is longest side s3!
  idxA: number;
  idxB: number;
  idxC: number;
  u: number; // s1 / s3
  v: number; // s2 / s3
  s3Rad: number; // angular length of longest side in radians
}

let cachedCatalogIndex: {
  stars: Array<{ entry: StarEntry; vec: [number, number, number] }>;
  triangles: CatalogTriangle[];
} | null = null;

function getCatalogTriangleIndex() {
  if (cachedCatalogIndex) return cachedCatalogIndex;

  // Bright stars forming distinct naked-eye & smartphone-camera patterns
  const bright = NAMED_STARS.filter((s) => s.mag <= 3.55).sort((a, b) => a.mag - b.mag);
  const stars = bright.map((entry) => ({ entry, vec: eqToVec(entry.ra, entry.dec) }));

  // For each star, find neighbors within 38 deg (up to 11 brightest neighbors) to keep index compact & accurate
  const triangles: CatalogTriangle[] = [];
  const seenKey = new Set<string>();

  for (let i = 0; i < stars.length; i++) {
    const neighbors: number[] = [];
    for (let j = 0; j < stars.length; j++) {
      if (i === j) continue;
      const cosAng = dot3(stars[i].vec, stars[j].vec);
      if (cosAng > Math.cos(38 * DEG2RAD) && cosAng < Math.cos(2.0 * DEG2RAD)) {
        neighbors.push(j);
        if (neighbors.length >= 11) break;
      }
    }

    for (let a = 0; a < neighbors.length; a++) {
      for (let b = a + 1; b < neighbors.length; b++) {
        const i1 = i;
        const i2 = neighbors[a];
        const i3 = neighbors[b];
        const sortedIds = [i1, i2, i3].sort((x, y) => x - y);
        const key = `${sortedIds[0]}_${sortedIds[1]}_${sortedIds[2]}`;
        if (seenKey.has(key)) continue;
        seenKey.add(key);

        const d01 = Math.acos(Math.max(-1, Math.min(1, dot3(stars[sortedIds[0]].vec, stars[sortedIds[1]].vec))));
        const d12 = Math.acos(Math.max(-1, Math.min(1, dot3(stars[sortedIds[1]].vec, stars[sortedIds[2]].vec))));
        const d02 = Math.acos(Math.max(-1, Math.min(1, dot3(stars[sortedIds[0]].vec, stars[sortedIds[2]].vec))));

        const pairs: Array<{ len: number; p: number; q: number }> = [
          { len: d01, p: sortedIds[0], q: sortedIds[1] },
          { len: d12, p: sortedIds[1], q: sortedIds[2] },
          { len: d02, p: sortedIds[0], q: sortedIds[2] },
        ].sort((x, y) => x.len - y.len);

        const s1 = pairs[0].len;
        const s2 = pairs[1].len;
        const s3 = pairs[2].len;
        if (s3 < 6.5 * DEG2RAD || s3 > 40 * DEG2RAD) continue;
        if (s1 < 1.8 * DEG2RAD) continue;

        // Vertex B is shared by shortest (s1) and middle (s2) sides!
        // Vertex A is the other end of s1, Vertex C is the other end of s2 (so A--C is s3!)
        const idxB =
          pairs[0].p === pairs[1].p || pairs[0].p === pairs[1].q ? pairs[0].p : pairs[0].q;
        const idxA = pairs[0].p === idxB ? pairs[0].q : pairs[0].p;
        const idxC = pairs[1].p === idxB ? pairs[1].q : pairs[1].p;

        const u = s1 / s3;
        const v = s2 / s3;
        // Avoid degenerate collinear triangles
        if (u + v < 1.04) continue;

        triangles.push({ idxA, idxB, idxC, u, v, s3Rad: s3 });
      }
    }
  }

  cachedCatalogIndex = { stars, triangles };
  return cachedCatalogIndex;
}

/**
 * Estimate SkyPhotoWCS from 3 matched catalog stars (vecA, vecB, vecC) and their 2D image points (ptA, ptB, ptC)
 */
function estimateWcsFromTriplet(
  vecA: [number, number, number],
  vecB: [number, number, number],
  vecC: [number, number, number],
  ptA: { x: number; y: number },
  ptB: { x: number; y: number },
  ptC: { x: number; y: number },
  s3Rad: number,
  width: number,
  height: number
): SkyPhotoWCS | null {
  const s3Px = Math.hypot(ptC.x - ptA.x, ptC.y - ptA.y);
  if (s3Px < 25) return null;

  const degPerPx = (s3Rad * RAD2DEG) / s3Px;
  const fovDeg = degPerPx * width;
  if (fovDeg < 14 || fovDeg > 118) return null;

  // Determine parity (standard sky photo vs mirrored) via 2D cross product vs 3D tangent cross product
  const imgCross = (ptB.x - ptA.x) * (ptC.y - ptA.y) - (ptB.y - ptA.y) * (ptC.x - ptA.x);
  // In celestial 3D (viewed from origin outward): (vecB - vecA) x (vecC - vecA) dot vecA
  const ab: [number, number, number] = [vecB[0] - vecA[0], vecB[1] - vecA[1], vecB[2] - vecA[2]];
  const ac: [number, number, number] = [vecC[0] - vecA[0], vecC[1] - vecA[1], vecC[2] - vecA[2]];
  const skyTriple = dot3(cross3(ab, ac), vecA);
  // Note: Screen Y points DOWN while camera Up points UP, and standard parity (+1) has right0 = -east0.
  // Checking both parities or deducing directly:
  const parity: 1 | -1 = imgCross * skyTriple > 0 ? 1 : -1;

  // Approximate image center in 3D using centroid + tangent offset from centroid of (A, B, C)
  const cX = (ptA.x + ptB.x + ptC.x) / 3;
  const cY = (ptA.y + ptB.y + ptC.y) / 3;
  const mVec = norm3([vecA[0] + vecB[0] + vecC[0], vecA[1] + vecB[1] + vecC[1], vecA[2] + vecB[2] + vecC[2]]);

  // Build local sky basis at mVec with roll = 0 first to measure roll angle of vector A->C
  const northPole: [number, number, number] = [0, 0, 1];
  let east0 = cross3(northPole, mVec);
  east0 = Math.hypot(east0[0], east0[1], east0[2]) < 1e-4 ? [1, 0, 0] : norm3(east0);
  const right0: [number, number, number] = [-east0[0] * parity, -east0[1] * parity, -east0[2] * parity];
  const up0 = norm3(cross3(mVec, east0));

  // Project A->C in sky tangent plane (right0, up0) vs screen (dx, -dy)
  const skyACx = dot3(ac, right0);
  const skyACy = dot3(ac, up0);
  const imgACx = ptC.x - ptA.x;
  const imgACy = -(ptC.y - ptA.y); // convert screen Y-down to Y-up

  const skyAng = Math.atan2(skyACy, skyACx);
  const imgAng = Math.atan2(imgACy, imgACx);
  // Since cx = dot(v, right) where right = right0*cosR + up0*sinR, rotating basis by R subtracts R from point angle:
  // imgAng = skyAng - R  =>  R = skyAng - imgAng
  const rollRad = skyAng - imgAng;

  const cosR = Math.cos(rollRad);
  const sinR = Math.sin(rollRad);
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

  // Shift from triplet centroid (cX, cY) to true image center (width/2, height/2)
  const shiftRightRad = ((width * 0.5 - cX) * degPerPx) * DEG2RAD;
  const shiftUpRad = ((cY - height * 0.5) * degPerPx) * DEG2RAD;

  const centerVec = norm3([
    mVec[0] + right[0] * shiftRightRad + up[0] * shiftUpRad,
    mVec[1] + right[1] * shiftRightRad + up[1] * shiftUpRad,
    mVec[2] + right[2] * shiftRightRad + up[2] * shiftUpRad,
  ]);
  const centerEq = vecToEq(centerVec);

  // Refine roll at the new centerVec so Celestial North alignment stays exact
  let eastC = cross3(northPole, centerVec);
  eastC = Math.hypot(eastC[0], eastC[1], eastC[2]) < 1e-4 ? [1, 0, 0] : norm3(eastC);
  const rightC0: [number, number, number] = [-eastC[0] * parity, -eastC[1] * parity, -eastC[2] * parity];
  const upC0 = norm3(cross3(centerVec, eastC));
  const refinedRollDeg = Math.atan2(dot3(right, upC0), dot3(right, rightC0)) * RAD2DEG;

  return {
    centerRa: centerEq.ra,
    centerDec: centerEq.dec,
    fovDeg,
    rollDeg: refinedRollDeg,
    parity,
  };
}

/**
 * Evaluate a SkyPhotoWCS against detected image stars and return matched stars + constellations
 */
export function evaluateWcsSolution(
  wcs: SkyPhotoWCS,
  detectedStars: DetectedImageStar[],
  width: number,
  height: number
): {
  score: number;
  matchedStars: MatchedStarResult[];
  detectedConstellations: string[];
} {
  const tolPx = Math.max(10, width * 0.018);
  const matchedStars: MatchedStarResult[] = [];
  const usedDetected = new Set<number>();
  let score = 0;

  for (const star of NAMED_STARS) {
    const p = projectEquatorialToPhoto(star.ra, star.dec, wcs, width, height);
    if (!p.visible || p.x < 0 || p.x > width || p.y < 0 || p.y > height) continue;

    let bestIdx = -1;
    let bestDist = tolPx;
    for (let i = 0; i < detectedStars.length; i++) {
      if (usedDetected.has(i)) continue;
      const d = Math.hypot(detectedStars[i].x - p.x, detectedStars[i].y - p.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      usedDetected.add(bestIdx);
      const magWeight = Math.max(0.5, 4.2 - star.mag);
      score += magWeight * (1.2 - (bestDist / tolPx) * 0.5);
      matchedStars.push({
        star,
        imgX: detectedStars[bestIdx].x,
        imgY: detectedStars[bestIdx].y,
        projX: p.x,
        projY: p.y,
        errorPx: bestDist,
      });
    }
  }

  const detectedConstellations: string[] = [];
  for (const con of CONSTELLATIONS) {
    let visibleVertices = 0;
    const vertexSet = new Set<string>();
    for (const [a, b] of con.lines) {
      vertexSet.add(a);
      vertexSet.add(b);
    }
    for (const sid of vertexSet) {
      const s = NAMED_STARS.find((st) => st.id === sid);
      if (!s) continue;
      const p = projectEquatorialToPhoto(s.ra, s.dec, wcs, width, height);
      if (p.visible && p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height) {
        visibleVertices++;
      }
    }
    if (visibleVertices >= Math.min(2, vertexSet.size)) {
      detectedConstellations.push(con.nameKo);
    }
  }

  return { score, matchedStars, detectedConstellations };
}

/**
 * Extract optional EXIF info (Date, GPS, 35mm Focal Length)
 */
async function readPhotoExifHint(file?: File): Promise<{
  summary?: string;
  estimatedFovDeg?: number;
}> {
  if (!file) return {};
  try {
    const tags = await ExifReader.load(file);
    const parts: string[] = [];
    if (tags.DateTimeOriginal?.description) {
      parts.push(`촬영 시각: ${tags.DateTimeOriginal.description}`);
    }
    let estimatedFovDeg: number | undefined;
    const fl35 = Number(tags.FocalLengthIn35mmFilm?.value);
    if (fl35 && fl35 > 8 && fl35 < 200) {
      estimatedFovDeg = 2 * Math.atan(18 / fl35) * RAD2DEG;
      parts.push(`환산 초점거리: ${fl35}mm (예상 화각 ${Math.round(estimatedFovDeg)}°)`);
    }
    if (tags.GPSLatitude?.description && tags.GPSLongitude?.description) {
      parts.push(`GPS: ${Number(tags.GPSLatitude.description).toFixed(2)}°, ${Number(tags.GPSLongitude.description).toFixed(2)}°`);
    }
    return {
      summary: parts.length > 0 ? parts.join(' · ') : undefined,
      estimatedFovDeg,
    };
  } catch {
    return {};
  }
}

/**
 * Optional Astrometry.net Nova API Plate Solver (using detected star centroids JSON upload)
 */
async function tryAstrometryNetSolve(
  apiKey: string,
  detectedStars: DetectedImageStar[],
  width: number,
  height: number,
  onProgress?: (msg: string) => void
): Promise<SkyPhotoWCS | null> {
  if (!apiKey || detectedStars.length < 4) return null;
  try {
    onProgress?.('Astrometry.net 천문 서버에 로그인 중...');
    const loginBody = new URLSearchParams();
    loginBody.set('request-json', JSON.stringify({ apikey: apiKey }));
    const loginResp = await fetch('https://nova.astrometry.net/api/login', {
      method: 'POST',
      body: loginBody,
    });
    const loginJson = (await loginResp.json()) as { status?: string; session?: string };
    if (loginJson.status !== 'success' || !loginJson.session) return null;

    onProgress?.('검출된 별 좌표를 Astrometry.net에 전송하여 정밀 판독 요청 중...');
    const sources = detectedStars.slice(0, 35).map((s) => ({ x: s.x, y: s.y, flux: s.flux }));
    const uploadBody = new URLSearchParams();
    uploadBody.set(
      'request-json',
      JSON.stringify({
        session: loginJson.session,
        sources,
        image_width: width,
        image_height: height,
        scale_units: 'degwidth',
        scale_lower: 10,
        scale_upper: 110,
      })
    );
    const upResp = await fetch('https://nova.astrometry.net/api/upload', {
      method: 'POST',
      body: uploadBody,
    });
    const upJson = (await upResp.json()) as { status?: string; subid?: number };
    if (upJson.status !== 'success' || !upJson.subid) return null;

    // Poll submission up to ~20s
    for (let attempt = 0; attempt < 10; attempt++) {
      await new Promise((r) => setTimeout(r, 2000));
      const subResp = await fetch(`https://nova.astrometry.net/api/submissions/${upJson.subid}`);
      const subJson = (await subResp.json()) as { jobs?: Array<number | null> };
      const jobId = subJson.jobs?.find((j) => typeof j === 'number');
      if (jobId) {
        const calResp = await fetch(`https://nova.astrometry.net/api/jobs/${jobId}/calibration/`);
        const cal = (await calResp.json()) as {
          ra?: number;
          dec?: number;
          pixscale?: number;
          orientation?: number;
          parity?: number;
        };
        if (typeof cal.ra === 'number' && typeof cal.dec === 'number' && typeof cal.pixscale === 'number') {
          return {
            centerRa: cal.ra / 15,
            centerDec: cal.dec,
            fovDeg: (cal.pixscale * width) / 3600,
            rollDeg: cal.orientation ?? 0,
            parity: cal.parity === -1 ? -1 : 1,
          };
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Main Hybrid Sky Photo Solver:
 * 1. Extracts bright star centroids from image pixels
 * 2. Runs blind Local Geometric Triangle Hash + RANSAC WCS verification
 * 3. Optionally queries Astrometry.net API if API key is provided and local confidence is low
 * 4. Refines WCS parameters via local coordinate hill-climbing for sub-degree accuracy!
 */
export async function solveSkyPhoto(
  img: HTMLImageElement | HTMLCanvasElement,
  options: {
    file?: File;
    astrometryApiKey?: string;
    onProgress?: (statusText: string) => void;
  } = {}
): Promise<PhotoSolveResult> {
  const { onProgress, file, astrometryApiKey } = options;
  onProgress?.('사진에서 밤하늘 배경광을 제거하고 밝은 별 중심점을 검출하는 중...');
  await new Promise((r) => setTimeout(r, 30));

  const exifHint = await readPhotoExifHint(file);
  const { stars: detectedStars, procW: width, procH: height } = detectStarsInImage(img, 850);

  if (detectedStars.length < 3) {
    return {
      solved: false,
      method: 'manual',
      confidence: 0,
      wcs: { centerRa: 5.6, centerDec: 2.0, fovDeg: exifHint.estimatedFovDeg ?? 58, rollDeg: 0, parity: 1 },
      detectedStars,
      matchedStars: [],
      detectedConstellations: ['오리온자리'],
      exifSummary: exifHint.summary,
      message:
        '검출된 밝은 별이 3개 미만입니다. 구름이나 야경 빛이 강한 사진일 수 있어 수동 별자리 맞춤 모드로 전환되었습니다.',
    };
  }

  onProgress?.(`총 ${detectedStars.length}개의 별 후보 검출 완료 · 기하학적 삼각형 패턴 대조 중...`);
  await new Promise((r) => setTimeout(r, 30));

  const catalog = getCatalogTriangleIndex();
  const topDet = detectedStars.slice(0, 17);

  let bestWcs: SkyPhotoWCS | null = null;
  let bestEval: ReturnType<typeof evaluateWcsSolution> | null = null;

  const minSidePx = Math.min(width, height) * 0.11;
  const ratioTol = 0.023;

  for (let i = 0; i < topDet.length; i++) {
    for (let j = i + 1; j < topDet.length; j++) {
      for (let k = j + 1; k < topDet.length; k++) {
        const dIJ = Math.hypot(topDet[i].x - topDet[j].x, topDet[i].y - topDet[j].y);
        const dJK = Math.hypot(topDet[j].x - topDet[k].x, topDet[j].y - topDet[k].y);
        const dIK = Math.hypot(topDet[i].x - topDet[k].x, topDet[i].y - topDet[k].y);

        const pairs = [
          { len: dIJ, p: i, q: j },
          { len: dJK, p: j, q: k },
          { len: dIK, p: i, q: k },
        ].sort((a, b) => a.len - b.len);

        const s1 = pairs[0].len;
        const s2 = pairs[1].len;
        const s3 = pairs[2].len;
        if (s3 < minSidePx || s1 < 14) continue;

        const uImg = s1 / s3;
        const vImg = s2 / s3;
        if (uImg + vImg < 1.04) continue;

        const idxB = pairs[0].p === pairs[1].p || pairs[0].p === pairs[1].q ? pairs[0].p : pairs[0].q;
        const idxA = pairs[0].p === idxB ? pairs[0].q : pairs[0].p;
        const idxC = pairs[1].p === idxB ? pairs[1].q : pairs[1].p;

        const ptA = topDet[idxA];
        const ptB = topDet[idxB];
        const ptC = topDet[idxC];

        // Match against precomputed J2000 catalog triangles
        for (let t = 0; t < catalog.triangles.length; t++) {
          const tri = catalog.triangles[t];
          if (Math.abs(tri.u - uImg) > ratioTol || Math.abs(tri.v - vImg) > ratioTol) continue;

          const candWcs = estimateWcsFromTriplet(
            catalog.stars[tri.idxA].vec,
            catalog.stars[tri.idxB].vec,
            catalog.stars[tri.idxC].vec,
            ptA,
            ptB,
            ptC,
            tri.s3Rad,
            width,
            height
          );
          if (!candWcs) continue;

          if (exifHint.estimatedFovDeg && Math.abs(candWcs.fovDeg - exifHint.estimatedFovDeg) > 25) {
            continue;
          }

          const ev = evaluateWcsSolution(candWcs, detectedStars, width, height);
          if (!bestEval || ev.score > bestEval.score) {
            bestEval = ev;
            bestWcs = candWcs;
          }
        }
      }
    }
  }

  // Refine bestWcs with coordinate hill-climbing to minimize pixel RMS error!
  if (bestWcs && bestEval && bestEval.matchedStars.length >= 4) {
    let curWcs = { ...bestWcs };
    let curEval = bestEval;

    for (const stepScale of [1.0, 0.35, 0.12]) {
      const deltas: Array<Partial<SkyPhotoWCS>> = [
        { centerRa: (curWcs.centerRa + 0.08 * stepScale + 24) % 24 },
        { centerRa: (curWcs.centerRa - 0.08 * stepScale + 24) % 24 },
        { centerDec: Math.min(89.5, curWcs.centerDec + 1.1 * stepScale) },
        { centerDec: Math.max(-89.5, curWcs.centerDec - 1.1 * stepScale) },
        { fovDeg: curWcs.fovDeg + 1.5 * stepScale },
        { fovDeg: Math.max(15, curWcs.fovDeg - 1.5 * stepScale) },
        { rollDeg: curWcs.rollDeg + 1.5 * stepScale },
        { rollDeg: curWcs.rollDeg - 1.5 * stepScale },
      ];
      for (const patch of deltas) {
        const testWcs = { ...curWcs, ...patch };
        const testEv = evaluateWcsSolution(testWcs, detectedStars, width, height);
        if (testEv.score > curEval.score) {
          curWcs = testWcs;
          curEval = testEv;
        }
      }
    }

    const confidence = Math.min(99, Math.round(45 + curEval.matchedStars.length * 6.5));
    return {
      solved: true,
      method: 'geometric-ransac',
      confidence,
      wcs: curWcs,
      detectedStars,
      matchedStars: curEval.matchedStars,
      detectedConstellations: curEval.detectedConstellations,
      exifSummary: exifHint.summary,
      message: `로컬 기하학 삼각형 매칭 성공! 사진 속 별 ${curEval.matchedStars.length}개를 카탈로그와 정확히 일치시켰습니다.`,
    };
  }

  // Try Astrometry.net API if user provided an API key
  if (astrometryApiKey) {
    const apiWcs = await tryAstrometryNetSolve(astrometryApiKey, detectedStars, width, height, onProgress);
    if (apiWcs) {
      const ev = evaluateWcsSolution(apiWcs, detectedStars, width, height);
      return {
        solved: true,
        method: 'astrometry-api',
        confidence: 98,
        wcs: apiWcs,
        detectedStars,
        matchedStars: ev.matchedStars,
        detectedConstellations: ev.detectedConstellations,
        exifSummary: exifHint.summary,
        message: `Astrometry.net 정밀 천체 판독 완료! ${ev.detectedConstellations.join(', ')} 영역이 확인되었습니다.`,
      };
    }
  }

  const fallbackWcs: SkyPhotoWCS = bestWcs ?? {
    centerRa: 5.6,
    centerDec: 2.0,
    fovDeg: exifHint.estimatedFovDeg ?? 58,
    rollDeg: 0,
    parity: 1,
  };
  const fallbackEv = evaluateWcsSolution(fallbackWcs, detectedStars, width, height);

  return {
    solved: false,
    method: exifHint.summary ? 'exif-seed' : 'manual',
    confidence: Math.min(55, fallbackEv.matchedStars.length * 14),
    wcs: fallbackWcs,
    detectedStars,
    matchedStars: fallbackEv.matchedStars,
    detectedConstellations: fallbackEv.detectedConstellations,
    exifSummary: exifHint.summary,
    message:
      '자동 패턴 일치가 불확실하여 가장 유사한 후보 영역을 표시했습니다. 아래 미세 보정 슬라이더로 별자리를 사진에 정확히 맞출 수 있습니다.',
  };
}

export interface SampleSkyPreset {
  id: string;
  label: string;
  subtitle: string;
  centerRa: number;
  centerDec: number;
  fovDeg: number;
  rollDeg: number;
}

export const SAMPLE_SKY_PRESETS: SampleSkyPreset[] = [
  {
    id: 'winter_orion',
    label: '겨울 밤하늘 (오리온 · 황소 · 시리우스)',
    subtitle: '실제 성표 좌표로 촬영 시뮬레이션한 무마킹 밤하늘 사진',
    centerRa: 5.55,
    centerDec: 3.5,
    fovDeg: 58,
    rollDeg: -6,
  },
  {
    id: 'north_dipper',
    label: '북쪽 하늘 (북두칠성 · 북극성)',
    subtitle: '큰곰자리와 작은곰자리 영역 광각 밤하늘 사진',
    centerRa: 12.6,
    centerDec: 62.0,
    fovDeg: 56,
    rollDeg: 14,
  },
  {
    id: 'summer_triangle',
    label: '여름 은하수 (백조 · 거문고 · 독수리)',
    subtitle: '베가·데네브·알타이르 여름의 대삼각형 밤하늘 사진',
    centerRa: 19.75,
    centerDec: 30.0,
    fovDeg: 58,
    rollDeg: 8,
  },
  {
    id: 'autumn_pegasus',
    label: '가을 밤하늘 (페가수스 · 안드로메다)',
    subtitle: '가을의 대사각형과 안드로메다자리 밤하늘 사진',
    centerRa: 0.35,
    centerDec: 27.5,
    fovDeg: 56,
    rollDeg: -10,
  },
];

/**
 * Render an unmarked realistic astrophotography image (with PSF star profiles, subtle nebula/sky glow, and sensor grain)
 * so the user can test the blind pixel-based Plate Solver with 1 click!
 */
export function generateRealisticTestSkyPhoto(preset: SampleSkyPreset, width = 1080, height = 810): string {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;

  // Realistic night sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#040714');
  grad.addColorStop(0.65, '#091126');
  grad.addColorStop(1, '#131d38');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const wcs: SkyPhotoWCS = {
    centerRa: preset.centerRa,
    centerDec: preset.centerDec,
    fovDeg: preset.fovDeg,
    rollDeg: preset.rollDeg,
    parity: 1,
  };

  // Subtle deep sky glow (e.g., M42 Orion Nebula or M31 Andromeda)
  for (const dso of DEEP_SKY_OBJECTS) {
    const p = projectEquatorialToPhoto(dso.ra, dso.dec, wcs, width, height);
    if (!p.visible) continue;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 34);
    g.addColorStop(0, 'rgba(185, 145, 255, 0.25)');
    g.addColorStop(0.5, 'rgba(120, 165, 255, 0.08)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Faint background field stars + sensor noise
  let seed = Math.round(preset.centerRa * 1000 + preset.centerDec * 100);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.6 + rand() * 0.9;
    const alpha = 0.14 + rand() * 0.28;
    ctx.fillStyle = `rgba(215, 228, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Render real J2000 stars with realistic optical Point Spread Function (PSF)
  for (const star of NAMED_STARS) {
    const p = projectEquatorialToPhoto(star.ra, star.dec, wcs, width, height);
    if (!p.visible || p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10) continue;

    const fluxScale = Math.pow(10, -0.22 * star.mag); // physical brightness curve
    const coreR = Math.max(1.5, Math.min(5.2, 2.3 * Math.pow(fluxScale, 0.35)));
    const haloR = coreR * 4.2;
    const col = bvToStarColor(star.bv, false);

    const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
    halo.addColorStop(0, '#ffffff');
    halo.addColorStop(0.28, col);
    halo.addColorStop(1, 'rgba(150, 185, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, coreR * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  return c.toDataURL('image/jpeg', 0.94);
}
