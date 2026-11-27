import React, { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { ALL_STARS, NAMED_STARS, STAR_BY_ID, bvToStarColor } from '../data/starCatalog';
import { CONSTELLATIONS, DEEP_SKY_OBJECTS } from '../data/constellations';
import { getThemeById } from '../data/themes';
import {
  ECLIPTIC_J2000_POINTS,
  MILKY_WAY_J2000_NODES,
  azimuthToCardinalKo,
  computeFixedObjectRiseSet,
  computeSolarSystemBodies,
  computeTargetGuidance,
  createCameraBasis,
  equatorialToHorizontalFast,
  getLocalSiderealTimeHours,
  projectHorizontalToScreen,
  screenToHorizontal,
} from '../engine/astronomy';
import type {
  ObserverLocation,
  SelectableTarget,
  SkyDisplaySettings,
  SolarSystemBodyHorizontal,
} from '../types/celestial';

export interface SkySnapshotPayload {
  imageDataUrl: string;
  centerAz: number;
  centerAlt: number;
  fovDeg: number;
  detectedConstellations: string[];
  detectedObjects: string[];
}

export interface SkyCanvasHandle {
  captureSnapshot: () => SkySnapshotPayload | null;
  lookAtEquatorial: (raHours: number, decDeg: number) => void;
  lookAtHorizontal: (azDeg: number, altDeg: number) => void;
}

interface SkyCanvasProps {
  date: Date;
  location: ObserverLocation;
  settings: SkyDisplaySettings;
  cameraActive: boolean;
  gyroActive: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onOrientationRef: React.MutableRefObject<((ori: { az: number; alt: number; roll: number }) => void) | null>;
  selectedTarget: SelectableTarget | null;
  guideTarget: SelectableTarget | null;
  onSelectTarget: (target: SelectableTarget | null) => void;
  onViewChange?: (az: number, alt: number, fov: number) => void;
}

interface HitCandidate {
  x: number;
  y: number;
  radius: number;
  priority: number;
  buildTarget: () => SelectableTarget;
}

export const SkyCanvas = React.forwardRef<SkyCanvasHandle, SkyCanvasProps>(function SkyCanvas(
  {
    date,
    location,
    settings,
    cameraActive,
    gyroActive,
    videoRef,
    onOrientationRef,
    selectedTarget,
    guideTarget,
    onSelectTarget,
    onViewChange,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef({ az: 165, alt: 42, roll: 0, fov: 65 });
  const dragRef = useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    pinchStartDist: number | null;
    pinchStartFov: number;
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    pinchStartDist: null,
    pinchStartFov: 65,
  });

  const hitCandidatesRef = useRef<HitCandidate[]>([]);
  const visibleConstellationNamesRef = useRef<string[]>([]);
  const visibleObjectNamesRef = useRef<string[]>([]);
  const solarBodiesCacheRef = useRef<{ ts: number; lat: number; lon: number; bodies: SolarSystemBodyHorizontal[] }>({
    ts: 0,
    lat: 0,
    lon: 0,
    bodies: [],
  });

  // Connect gyroscope updates directly to viewRef for 60fps zero-re-render tracking
  useEffect(() => {
    onOrientationRef.current = (ori) => {
      if (gyroActive) {
        viewRef.current.az = ori.az;
        viewRef.current.alt = ori.alt;
        viewRef.current.roll = ori.roll;
        onViewChange?.(ori.az, ori.alt, viewRef.current.fov);
      }
    };
    return () => {
      onOrientationRef.current = null;
    };
  }, [gyroActive, onOrientationRef, onViewChange]);

  // Reset roll to 0 when leaving gyro mode
  useEffect(() => {
    if (!gyroActive) {
      viewRef.current.roll = 0;
    }
  }, [gyroActive]);

  const getSolarBodies = useCallback(
    (d: Date, loc: ObserverLocation) => {
      const cache = solarBodiesCacheRef.current;
      // Recompute every 2 seconds of sky time or location change
      if (
        Math.abs(d.getTime() - cache.ts) > 2000 ||
        cache.lat !== loc.lat ||
        cache.lon !== loc.lon ||
        cache.bodies.length === 0
      ) {
        const bodies = computeSolarSystemBodies(d, loc, false);
        solarBodiesCacheRef.current = { ts: d.getTime(), lat: loc.lat, lon: loc.lon, bodies };
      }
      return solarBodiesCacheRef.current.bodies;
    },
    []
  );

  const renderSkyToContext = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      drawVideoFeed: boolean,
      stampMetadata: boolean
    ) => {
      const { az: viewAz, alt: viewAlt, roll: viewRoll, fov } = viewRef.current;
      const isRed = settings.nightVisionRed;
      const theme = getThemeById(settings.themeId);
      const cam = createCameraBasis(viewAz, viewAlt, viewRoll, fov, width, height);

      const lstHours = getLocalSiderealTimeHours(date, location.lon);
      const yrsSinceJ2000 = (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400 * 1000);
      const bodies = getSolarBodies(date, location);
      const sun = bodies.find((b) => b.id === 'sun');
      const sunAlt = sun ? sun.alt : -25;

      // 1. Background: Live Camera OR Atmospheric Sky Dome
      if (cameraActive && videoRef.current && videoRef.current.readyState >= 2) {
        if (drawVideoFeed) {
          const vid = videoRef.current;
          const vw = vid.videoWidth || width;
          const vh = vid.videoHeight || height;
          const scale = Math.max(width / vw, height / vh);
          const dw = vw * scale;
          const dh = vh * scale;
          ctx.drawImage(vid, (width - dw) * 0.5, (height - dh) * 0.5, dw, dh);
          // Subtle AR legibility vignette
          ctx.fillStyle = isRed ? 'rgba(28, 0, 0, 0.48)' : 'rgba(4, 9, 24, 0.34)';
          ctx.fillRect(0, 0, width, height);
        } else {
          ctx.clearRect(0, 0, width, height);
          // Subtle vignette over live HTML <video> element underneath
          const vig = ctx.createRadialGradient(
            width * 0.5,
            height * 0.5,
            Math.min(width, height) * 0.25,
            width * 0.5,
            height * 0.5,
            Math.max(width, height) * 0.75
          );
          vig.addColorStop(0, isRed ? 'rgba(25, 0, 0, 0.18)' : 'rgba(4, 8, 22, 0.14)');
          vig.addColorStop(1, isRed ? 'rgba(20, 0, 0, 0.52)' : 'rgba(3, 6, 18, 0.46)');
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, width, height);
        }
      } else {
        // Rich Planetarium Sky Gradient reacting to Sun Altitude (Day / Twilight / Night)
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        if (isRed) {
          grad.addColorStop(0, '#090000');
          grad.addColorStop(0.6, '#160202');
          grad.addColorStop(1, '#240404');
        } else if (sunAlt > 2) {
          // Daytime sky (still dimmed slightly so constellations remain inspectable)
          grad.addColorStop(0, '#0d2654');
          grad.addColorStop(0.55, '#1c498a');
          grad.addColorStop(1, '#3b74b8');
        } else if (sunAlt > -12) {
          // Civil/Nautical Twilight
          const t = (sunAlt + 12) / 14;
          grad.addColorStop(0, `rgb(${Math.round(5 + 12 * t)}, ${Math.round(9 + 24 * t)}, ${Math.round(24 + 55 * t)})`);
          grad.addColorStop(0.65, `rgb(${Math.round(12 + 28 * t)}, ${Math.round(18 + 38 * t)}, ${Math.round(42 + 75 * t)})`);
          grad.addColorStop(1, `rgb(${Math.round(28 + 90 * t)}, ${Math.round(26 + 52 * t)}, ${Math.round(58 + 55 * t)})`);
        } else {
          // Deep Astronomical Night (tinted per active theme)
          grad.addColorStop(0, theme.canvas.skyTop);
          grad.addColorStop(0.55, theme.canvas.skyMid);
          grad.addColorStop(1, theme.canvas.skyBottom);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Milky Way Band (in Night / Planetarium or subtle in AR)
      if (settings.showMilkyWay && (!cameraActive || drawVideoFeed)) {
        ctx.save();
        const mwAlphaScale = cameraActive ? 0.04 : sunAlt > -4 ? 0.025 : 0.075;
        for (const node of MILKY_WAY_J2000_NODES) {
          const hor = equatorialToHorizontalFast(node.ra, node.dec, lstHours, location.lat, yrsSinceJ2000, false);
          if (hor.alt < -8 && settings.showHorizon && !cameraActive) continue;
          const p = projectHorizontalToScreen(hor.az, hor.alt, cam);
          if (!p.visible) continue;
          const radPx = Math.max(28, (node.radiusDeg * Math.PI / 180) * cam.focalPx * 2.1);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radPx);
          const a = mwAlphaScale * node.intensity;
          if (isRed) {
            g.addColorStop(0, `rgba(220, 40, 40, ${a})`);
            g.addColorStop(0.55, `rgba(140, 20, 20, ${a * 0.45})`);
            g.addColorStop(1, 'rgba(80, 0, 0, 0)');
          } else {
            g.addColorStop(0, theme.canvas.milkyWayInner.replace('ALPHA', a.toFixed(4)));
            g.addColorStop(0.5, theme.canvas.milkyWayMid.replace('ALPHA', (a * 0.48).toFixed(4)));
            g.addColorStop(1, 'rgba(60, 90, 180, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radPx, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Azimuth / Altitude Coordinate Grid
      if (settings.showGrid) {
        ctx.save();
        ctx.strokeStyle = isRed ? 'rgba(255, 70, 70, 0.16)' : 'rgba(120, 175, 255, 0.14)';
        ctx.lineWidth = 1;

        // Altitude circles (-30, 0, 30, 60)
        for (const altDeg of [-30, 0, 30, 60]) {
          ctx.beginPath();
          let started = false;
          for (let azDeg = 0; azDeg <= 360; azDeg += 5) {
            const p = projectHorizontalToScreen(azDeg, altDeg, cam);
            if (p.cosAngle > 0.08) {
              if (!started) {
                ctx.moveTo(p.x, p.y);
                started = true;
              } else {
                ctx.lineTo(p.x, p.y);
              }
            } else {
              started = false;
            }
          }
          ctx.stroke();
        }

        // Azimuth meridians every 30 deg
        for (let azDeg = 0; azDeg < 360; azDeg += 30) {
          ctx.beginPath();
          let started = false;
          for (let altDeg = -60; altDeg <= 85; altDeg += 5) {
            const p = projectHorizontalToScreen(azDeg, altDeg, cam);
            if (p.cosAngle > 0.08) {
              if (!started) {
                ctx.moveTo(p.x, p.y);
                started = true;
              } else {
                ctx.lineTo(p.x, p.y);
              }
            } else {
              started = false;
            }
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Ecliptic Curve (황도)
      if (settings.showEcliptic) {
        ctx.save();
        ctx.strokeStyle = isRed ? 'rgba(255, 95, 95, 0.35)' : theme.canvas.ecliptic;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        let started = false;
        for (const [ra, dec] of ECLIPTIC_J2000_POINTS) {
          const hor = equatorialToHorizontalFast(ra, dec, lstHours, location.lat, yrsSinceJ2000, true);
          const p = projectHorizontalToScreen(hor.az, hor.alt, cam);
          if (p.cosAngle > 0.1) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Pre-project Named Stars for fast constellation line & label drawing
      const namedProjected = new Map<
        string,
        { x: number; y: number; visible: boolean; cosAngle: number; az: number; alt: number }
      >();
      for (const star of NAMED_STARS) {
        const hor = equatorialToHorizontalFast(star.ra, star.dec, lstHours, location.lat, yrsSinceJ2000, true);
        const proj = projectHorizontalToScreen(hor.az, hor.alt, cam);
        namedProjected.set(star.id, { ...proj, az: hor.az, alt: hor.alt });
      }

      const candidates: HitCandidate[] = [];
      const visibleConstellations: string[] = [];
      const visibleObjects: string[] = [];

      // 5. Stylized Constellation Art Overlays (별자리 그림/일러스트)
      if (settings.showConstellationArt) {
        ctx.save();
        for (const con of CONSTELLATIONS) {
          const isSelected = selectedTarget?.id === con.id || guideTarget?.id === con.id;
          // Draw soft polygon/hull glow around constellation stars or artPaths
          if (con.artPaths && con.artPaths.length > 0) {
            for (const poly of con.artPaths) {
              const pts = poly.map(([ra, dec]) => {
                const h = equatorialToHorizontalFast(ra, dec, lstHours, location.lat, yrsSinceJ2000, true);
                return projectHorizontalToScreen(h.az, h.alt, cam);
              });
              if (pts.every((p) => p.cosAngle > 0.12)) {
                ctx.beginPath();
                pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
                ctx.closePath();
                ctx.fillStyle = isRed
                  ? isSelected
                    ? 'rgba(255, 60, 60, 0.14)'
                    : 'rgba(220, 40, 40, 0.065)'
                  : isSelected
                    ? theme.canvas.artFillHighlight
                    : theme.canvas.artFill;
                ctx.fill();
                ctx.strokeStyle = isRed ? 'rgba(255, 90, 90, 0.22)' : theme.canvas.artStroke;
                ctx.lineWidth = 1;
                ctx.stroke();
              }
            }
          }
          // Also draw soft mythic aura glow at constellation center when art is enabled
          const cHor = equatorialToHorizontalFast(con.centerRa, con.centerDec, lstHours, location.lat, yrsSinceJ2000, true);
          const cp = projectHorizontalToScreen(cHor.az, cHor.alt, cam);
          if (cp.visible && (cHor.alt > -5 || !settings.showHorizon)) {
            const r = Math.max(36, cam.focalPx * 0.22);
            const g = ctx.createRadialGradient(cp.x, cp.y, 0, cp.x, cp.y, r);
            if (isRed) {
              g.addColorStop(0, 'rgba(255, 65, 65, 0.09)');
              g.addColorStop(1, 'rgba(180, 20, 20, 0)');
            } else {
              g.addColorStop(0, 'rgba(110, 165, 255, 0.10)');
              g.addColorStop(1, 'rgba(60, 110, 220, 0)');
            }
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cp.x, cp.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 6. Constellation Stick Lines & Names
      if (settings.showConstellationLines || settings.showConstellationNames) {
        ctx.save();
        for (const con of CONSTELLATIONS) {
          const isHighlighted = selectedTarget?.id === con.id || guideTarget?.id === con.id;

          if (settings.showConstellationLines) {
            ctx.beginPath();
            for (const [idA, idB] of con.lines) {
              const pA = namedProjected.get(idA);
              const pB = namedProjected.get(idB);
              if (!pA || !pB) continue;
              if (pA.cosAngle <= 0.08 || pB.cosAngle <= 0.08) continue;
              if (settings.showHorizon && !cameraActive && pA.alt < -2 && pB.alt < -2) continue;
              ctx.moveTo(pA.x, pA.y);
              ctx.lineTo(pB.x, pB.y);
            }
            ctx.strokeStyle = isRed
              ? isHighlighted
                ? 'rgba(255, 110, 110, 0.92)'
                : 'rgba(255, 75, 75, 0.46)'
              : isHighlighted
                ? theme.canvas.constellationLineHighlight
                : theme.canvas.constellationLine;
            ctx.lineWidth = isHighlighted ? 2.4 : 1.35;
            ctx.stroke();
          }

          const cHor = equatorialToHorizontalFast(con.centerRa, con.centerDec, lstHours, location.lat, yrsSinceJ2000, true);
          const cp = projectHorizontalToScreen(cHor.az, cHor.alt, cam);
          if (cp.visible && cp.x > 20 && cp.x < width - 20 && cp.y > 20 && cp.y < height - 20) {
            if (!settings.showHorizon || cameraActive || cHor.alt > -2) {
              if (cHor.alt > 0) {
                visibleConstellations.push(con.nameKo);
              }
              if (settings.showConstellationNames) {
                ctx.font = isHighlighted ? '600 13px system-ui, -apple-system, sans-serif' : '500 12px system-ui, -apple-system, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = isRed
                  ? isHighlighted
                    ? '#ff9e9e'
                    : 'rgba(255, 115, 115, 0.78)'
                  : isHighlighted
                    ? theme.canvas.constellationLabelHighlight
                    : theme.canvas.constellationLabel;
                ctx.fillText(con.nameKo, cp.x, cp.y);
              }

              candidates.push({
                x: cp.x,
                y: cp.y,
                radius: 28,
                priority: 1,
                buildTarget: () => {
                  const rs = computeFixedObjectRiseSet(con.centerRa, con.centerDec, date, location);
                  return {
                    id: con.id,
                    category: 'constellation',
                    nameKo: con.nameKo,
                    nameSub: `${con.nameLatin} · ${con.season} 별자리`,
                    ra: con.centerRa,
                    dec: con.centerDec,
                    az: cHor.az,
                    alt: cHor.alt,
                    description: con.summary,
                    mythology: con.mythology,
                    season: con.season,
                    riseTime: rs.riseTime,
                    setTime: rs.setTime,
                  };
                },
              });
            }
          }
        }
        ctx.restore();
      }

      // 7. Deep Sky Objects (Messier Nebulae & Galaxies)
      if (settings.showDeepSky && fov <= 85) {
        ctx.save();
        for (const dso of DEEP_SKY_OBJECTS) {
          const hor = equatorialToHorizontalFast(dso.ra, dso.dec, lstHours, location.lat, yrsSinceJ2000, true);
          if (settings.showHorizon && !cameraActive && hor.alt < -1) continue;
          const p = projectHorizontalToScreen(hor.az, hor.alt, cam);
          if (!p.visible) continue;

          // Soft nebula/galaxy oval
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(0.45);
          ctx.strokeStyle = isRed ? 'rgba(255, 95, 95, 0.65)' : 'rgba(192, 148, 255, 0.72)';
          ctx.fillStyle = isRed ? 'rgba(255, 60, 60, 0.14)' : 'rgba(175, 130, 255, 0.16)';
          ctx.lineWidth = 1.1;
          ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.ellipse(0, 0, 9, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          if (fov <= 68) {
            ctx.font = '500 10.5px system-ui, -apple-system, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = isRed ? 'rgba(255, 130, 130, 0.8)' : 'rgba(214, 185, 255, 0.85)';
            ctx.fillText(`${dso.messier} ${dso.nameKo.split(' ')[0]}`, p.x + 12, p.y + 3);
          }

          candidates.push({
            x: p.x,
            y: p.y,
            radius: 18,
            priority: 2,
            buildTarget: () => {
              const rs = computeFixedObjectRiseSet(dso.ra, dso.dec, date, location);
              return {
                id: dso.id,
                category: 'dso',
                nameKo: `${dso.nameKo} (${dso.messier})`,
                nameSub: `${dso.nameEn} · ${dso.type}`,
                ra: dso.ra,
                dec: dso.dec,
                az: hor.az,
                alt: hor.alt,
                mag: dso.mag,
                distanceLabel: dso.distanceLy,
                description: dso.description,
                riseTime: rs.riseTime,
                setTime: rs.setTime,
              };
            },
          });
        }
        ctx.restore();
      }

      // 8. Stars (Ambient + Named J2000 Catalog)
      ctx.save();
      const nowSec = performance.now() * 0.001;
      for (let i = 0; i < ALL_STARS.length; i++) {
        const star = ALL_STARS[i];
        if (star.mag > settings.magnitudeLimit) continue;

        let px: number;
        let py: number;
        let visible: boolean;
        let az: number;
        let alt: number;

        const cached = star.nameKo ? namedProjected.get(star.id) : undefined;
        if (cached) {
          px = cached.x;
          py = cached.y;
          visible = cached.visible;
          az = cached.az;
          alt = cached.alt;
        } else {
          const hor = equatorialToHorizontalFast(star.ra, star.dec, lstHours, location.lat, yrsSinceJ2000, false);
          az = hor.az;
          alt = hor.alt;
          const proj = projectHorizontalToScreen(az, alt, cam);
          px = proj.x;
          py = proj.y;
          visible = proj.visible;
        }

        if (!visible) continue;
        if (settings.showHorizon && !cameraActive && alt < -0.5) continue;

        const twinkle = star.mag < 2.5 ? 0.9 + 0.1 * Math.sin(nowSec * 2.4 + i * 1.7) : 1;
        const radius = Math.max(0.85, (5.7 - star.mag) * 0.68) * twinkle;
        const color = bvToStarColor(star.bv, isRed);

        // Soft glow halo for bright stars (mag <= 2.3)
        if (star.mag <= 2.3) {
          const haloR = radius * (star.mag < 0.8 ? 4.4 : 3.0);
          const g = ctx.createRadialGradient(px, py, 0, px, py, haloR);
          if (isRed) {
            g.addColorStop(0, 'rgba(255, 110, 110, 0.55)');
            g.addColorStop(1, 'rgba(255, 40, 40, 0)');
          } else {
            g.addColorStop(0, 'rgba(235, 244, 255, 0.55)');
            g.addColorStop(0.45, color + '44');
            g.addColorStop(1, 'rgba(180, 210, 255, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = color;
        ctx.globalAlpha = star.mag > 4.2 ? 0.62 : 0.96;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();

        if (star.nameKo) {
          const labelMagCutoff = fov < 45 ? 3.1 : fov < 72 ? 2.1 : 1.35;
          if (settings.showStarNames && (star.mag <= labelMagCutoff || star.id === 'polaris')) {
            ctx.globalAlpha = 0.9;
            ctx.font = star.mag < 1.2 ? '600 11.5px system-ui, -apple-system, sans-serif' : '400 10.5px system-ui, -apple-system, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = isRed ? '#ffb0b0' : '#eef5ff';
            ctx.fillText(star.nameKo.split(' ')[0], px + radius + 5, py + 3.5);
          }

          if (star.mag < 1.5 && alt > 0) {
            visibleObjects.push(star.nameKo.split(' ')[0]);
          }

          candidates.push({
            x: px,
            y: py,
            radius: Math.max(16, radius + 11),
            priority: 3,
            buildTarget: () => {
              const rs = computeFixedObjectRiseSet(star.ra, star.dec, date, location);
              return {
                id: star.id,
                category: 'star',
                nameKo: star.nameKo,
                nameSub: star.nameEn,
                ra: star.ra,
                dec: star.dec,
                az,
                alt,
                mag: star.mag,
                distanceLabel: star.distanceLy ? `${star.distanceLy.toLocaleString()} 광년` : undefined,
                description:
                  star.description ||
                  `${STAR_BY_ID[star.id] ? '' : ''}겉보기 밝기 ${star.mag}등급으로 빛나는 항성입니다.`,
                riseTime: rs.riseTime,
                setTime: rs.setTime,
              };
            },
          });
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // 9. Solar System Bodies (Sun, Moon with Phase, Planets + Saturn Ring)
      if (settings.showPlanets) {
        ctx.save();
        for (const body of bodies) {
          if (settings.showHorizon && !cameraActive && body.alt < -1.5) continue;
          const p = projectHorizontalToScreen(body.az, body.alt, cam);
          if (!p.visible) continue;

          if (body.alt > 0 && body.id !== 'sun') {
            visibleObjects.push(body.nameKo.split(' ')[0]);
          }

          const r = body.radiusPx;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.2);
          if (isRed) {
            g.addColorStop(0, 'rgba(255, 110, 110, 0.65)');
            g.addColorStop(1, 'rgba(255, 30, 30, 0)');
          } else {
            g.addColorStop(0, body.color + 'aa');
            g.addColorStop(1, body.color + '00');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 3.2, 0, Math.PI * 2);
          ctx.fill();

          if (body.id === 'saturn') {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(-0.35);
            ctx.strokeStyle = isRed ? '#ff8a8a' : '#f5dca0';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, r * 2.15, r * 0.72, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.fillStyle = isRed ? '#ff7070' : body.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();

          // Render realistic lunar shadow terminator on Moon disc
          if (body.id === 'moon' && typeof body.phaseAngle === 'number') {
            const phaseRad = (body.phaseAngle * Math.PI) / 180;
            ctx.save();
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = isRed ? 'rgba(40, 0, 0, 0.78)' : 'rgba(15, 22, 42, 0.80)';
            const isWaxing = body.phaseAngle < 180;
            // Draw shadow over unlit portion
            const k = Math.cos(phaseRad); // +1 at new moon, 0 at quarter, -1 at full moon
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, -Math.PI / 2, Math.PI / 2, isWaxing);
            ctx.ellipse(p.x, p.y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0 ? !isWaxing : isWaxing);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          ctx.font = '600 12px system-ui, -apple-system, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = isRed ? '#ffbaba' : '#fff7dc';
          ctx.fillText(body.nameKo.split(' ')[0], p.x + r + 6, p.y + 4);

          candidates.push({
            x: p.x,
            y: p.y,
            radius: Math.max(20, r + 12),
            priority: 4,
            buildTarget: () => ({
              id: body.id,
              category: body.category,
              nameKo: body.nameKo,
              nameSub: `${body.nameEn} · 태양계 천체`,
              ra: body.ra,
              dec: body.dec,
              az: body.az,
              alt: body.alt,
              mag: body.mag,
              distanceLabel:
                body.id === 'moon'
                  ? `약 ${Math.round(body.distanceAu * 149597871).toLocaleString()} km`
                  : `${body.distanceAu.toFixed(2)} AU`,
              description: body.description,
              illumination: body.illumination,
              riseTime: body.riseTime,
              setTime: body.setTime,
            }),
          });
        }
        ctx.restore();
      }

      // 10. Horizon Line, Ground Mask (in Planetarium mode), and Compass Cardinal Badges
      if (settings.showHorizon) {
        ctx.save();
        const horizonPts: Array<{ x: number; y: number; visible: boolean; cosAngle: number }> = [];
        for (let azDeg = 0; azDeg <= 360; azDeg += 3) {
          horizonPts.push(projectHorizontalToScreen(azDeg, 0, cam));
        }

        // Subtle translucent ground band in Planetarium mode
        if (!cameraActive) {
          ctx.beginPath();
          let started = false;
          let firstX = 0;
          let lastX = 0;
          for (const pt of horizonPts) {
            if (pt.cosAngle > 0.12) {
              if (!started) {
                ctx.moveTo(pt.x, pt.y);
                firstX = pt.x;
                started = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
              lastX = pt.x;
            }
          }
          if (started && Math.abs(lastX - firstX) > width * 0.25) {
            ctx.lineTo(lastX > firstX ? width + 200 : -200, height + 200);
            ctx.lineTo(lastX > firstX ? -200 : width + 200, height + 200);
            ctx.closePath();
            ctx.fillStyle = isRed ? 'rgba(14, 0, 0, 0.72)' : 'rgba(4, 9, 18, 0.68)';
            ctx.fill();
          }
        }

        // Horizon curve stroke
        ctx.beginPath();
        let startedLine = false;
        for (const pt of horizonPts) {
          if (pt.cosAngle > 0.1) {
            if (!startedLine) {
              ctx.moveTo(pt.x, pt.y);
              startedLine = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          } else {
            startedLine = false;
          }
        }
        ctx.strokeStyle = isRed ? 'rgba(255, 90, 90, 0.45)' : theme.canvas.horizon;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Cardinal Compass Points (북, 북동, 동, 남동, 남, 남서, 서, 북서)
        const cardinals: Array<{ az: number; label: string; major: boolean }> = [
          { az: 0, label: '북 N', major: true },
          { az: 45, label: '북동', major: false },
          { az: 90, label: '동 E', major: true },
          { az: 135, label: '남동', major: false },
          { az: 180, label: '남 S', major: true },
          { az: 225, label: '남서', major: false },
          { az: 270, label: '서 W', major: true },
          { az: 315, label: '북서', major: false },
        ];

        for (const c of cardinals) {
          const p = projectHorizontalToScreen(c.az, 0.5, cam);
          if (!p.visible || p.cosAngle <= 0.15) continue;
          ctx.font = c.major ? '700 13px system-ui, -apple-system, sans-serif' : '500 11px system-ui, -apple-system, sans-serif';
          const tw = ctx.measureText(c.label).width;
          ctx.fillStyle = isRed ? 'rgba(45, 5, 5, 0.82)' : 'rgba(8, 18, 36, 0.80)';
          ctx.beginPath();
          ctx.roundRect(p.x - tw * 0.5 - 8, p.y - 11, tw + 16, 22, 11);
          ctx.fill();
          ctx.strokeStyle = isRed
            ? 'rgba(255, 95, 95, 0.55)'
            : c.az === 0
              ? 'rgba(255, 115, 115, 0.8)'
              : theme.canvas.cardinalBorder;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = isRed ? '#ff9898' : c.az === 0 ? '#ff8b8b' : theme.canvas.cardinalText;
          ctx.fillText(c.label, p.x, p.y + 4);
        }
        ctx.restore();
      }

      // 11. Selected Target Highlight Ring
      if (selectedTarget) {
        const sHor =
          selectedTarget.category === 'planet' ||
          selectedTarget.category === 'moon' ||
          selectedTarget.category === 'sun'
            ? bodies.find((b) => b.id === selectedTarget.id) ?? { az: selectedTarget.az, alt: selectedTarget.alt }
            : equatorialToHorizontalFast(
                selectedTarget.ra,
                selectedTarget.dec,
                lstHours,
                location.lat,
                yrsSinceJ2000,
                true
              );
        const sp = projectHorizontalToScreen(sHor.az, sHor.alt, cam);
        if (sp.visible) {
          ctx.save();
          const pulse = 18 + Math.sin(performance.now() * 0.006) * 3;
          ctx.strokeStyle = isRed ? '#ff6b6b' : theme.canvas.selectedRing;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 12. AR Wayfinder Arrow & Center Reticle (천체 검색 길찾기 화살표)
      if (!stampMetadata) {
        ctx.save();
        const cx = width * 0.5;
        const cy = height * 0.5;

        // Subtle center camera reticle
        ctx.strokeStyle = isRed ? 'rgba(255, 90, 90, 0.35)' : 'rgba(190, 225, 255, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.stroke();

        if (guideTarget) {
          const gHor =
            guideTarget.category === 'planet' ||
            guideTarget.category === 'moon' ||
            guideTarget.category === 'sun'
              ? bodies.find((b) => b.id === guideTarget.id) ?? { az: guideTarget.az, alt: guideTarget.alt }
              : equatorialToHorizontalFast(
                  guideTarget.ra,
                  guideTarget.dec,
                  lstHours,
                  location.lat,
                  yrsSinceJ2000,
                  true
                );

          const guidance = computeTargetGuidance(gHor.az, gHor.alt, cam);
          const gp = projectHorizontalToScreen(gHor.az, gHor.alt, cam);

          if (guidance.inReticle && gp.visible) {
            // Locked on!
            ctx.strokeStyle = isRed ? '#ff5555' : '#4ade80';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(gp.x, gp.y, 28, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            // Dashed line if on screen, or directional orbiting arrow around center HUD ring
            const ringR = Math.min(width, height) * 0.28;
            const ax = cx + Math.cos(guidance.angleRad) * ringR;
            const ay = cy + Math.sin(guidance.angleRad) * ringR;

            if (gp.visible) {
              ctx.save();
              ctx.setLineDash([6, 6]);
              ctx.strokeStyle = isRed ? 'rgba(255, 95, 95, 0.7)' : theme.canvas.guideArrowGlow;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(gp.x, gp.y);
              ctx.stroke();
              ctx.restore();
            }

            // Draw sleek directional arrow chevron
            ctx.save();
            ctx.translate(ax, ay);
            ctx.rotate(guidance.angleRad);
            ctx.fillStyle = isRed ? '#ff5c5c' : theme.canvas.guideArrow;
            ctx.shadowColor = isRed ? 'rgba(255, 60, 60, 0.7)' : theme.canvas.guideArrowGlow;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(16, 0);
            ctx.lineTo(-10, -10);
            ctx.lineTo(-5, 0);
            ctx.lineTo(-10, 10);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Distance badge below center
            const badgeText = `🎯 ${guideTarget.nameKo} · ${guidance.directionHintKo} (${Math.round(guidance.angularDistanceDeg)}°)`;
            ctx.font = '600 12.5px system-ui, -apple-system, sans-serif';
            const bw = ctx.measureText(badgeText).width + 24;
            ctx.fillStyle = isRed ? 'rgba(40, 4, 4, 0.86)' : 'rgba(8, 20, 42, 0.86)';
            ctx.beginPath();
            ctx.roundRect(cx - bw * 0.5, cy + 34, bw, 30, 15);
            ctx.fill();
            ctx.strokeStyle = isRed ? 'rgba(255, 90, 90, 0.6)' : theme.canvas.guideArrow;
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.fillStyle = isRed ? '#ffb4b4' : '#e0f7ff';
            ctx.fillText(badgeText, cx, cy + 53);
          }
        }
        ctx.restore();
      }

      // 13. Optional Snapshot Watermark Stamp (when saving photo to Library!)
      if (stampMetadata) {
        ctx.save();
        const pad = 18;
        const boxH = 64;
        ctx.fillStyle = 'rgba(6, 12, 28, 0.78)';
        ctx.beginPath();
        ctx.roundRect(pad, height - boxH - pad, width - pad * 2, boxH, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 180, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#e8f2ff';
        ctx.font = '700 14px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        const topCons = visibleConstellations.slice(0, 4).join(' · ') || '밤하늘 관측 기록';
        ctx.fillText(`✦ StarLens AR  |  ${topCons}`, pad + 16, height - boxH - pad + 26);

        ctx.fillStyle = 'rgba(180, 210, 255, 0.85)';
        ctx.font = '500 12px system-ui, -apple-system, sans-serif';
        const timeStr = date.toLocaleString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
        const dirStr = `${azimuthToCardinalKo(viewAz)} ${Math.round(viewAz)}° · 고도 ${Math.round(viewAlt)}°`;
        ctx.fillText(`${timeStr}  |  ${location.label}  |  ${dirStr}`, pad + 16, height - boxH - pad + 47);
        ctx.restore();
      }

      hitCandidatesRef.current = candidates;
      visibleConstellationNamesRef.current = Array.from(new Set(visibleConstellations));
      visibleObjectNamesRef.current = Array.from(new Set(visibleObjects));
    },
    [
      cameraActive,
      date,
      getSolarBodies,
      guideTarget,
      location,
      selectedTarget,
      settings,
      videoRef,
    ]
  );

  // Main 60fps animation loop
  useEffect(() => {
    let rafId = 0;
    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, Math.floor(rect.width));
        const h = Math.max(1, Math.floor(rect.height));
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          renderSkyToContext(ctx, w, h, false, false);
          ctx.restore();
        }
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };
    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [renderSkyToContext]);

  // Imperative methods for snapshot capture & jumping to searched object
  useImperativeHandle(
    ref,
    () => ({
      captureSnapshot: () => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(800, Math.round(rect.width * 1.5));
        const h = Math.max(600, Math.round(rect.height * 1.5));
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d');
        if (!ctx) return null;
        renderSkyToContext(ctx, w, h, true, true);
        return {
          imageDataUrl: off.toDataURL('image/png'),
          centerAz: Math.round(viewRef.current.az),
          centerAlt: Math.round(viewRef.current.alt),
          fovDeg: Math.round(viewRef.current.fov),
          detectedConstellations: visibleConstellationNamesRef.current.slice(0, 8),
          detectedObjects: visibleObjectNamesRef.current.slice(0, 8),
        };
      },
      lookAtEquatorial: (raHours: number, decDeg: number) => {
        const lst = getLocalSiderealTimeHours(date, location.lon);
        const yrs = (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400 * 1000);
        const hor = equatorialToHorizontalFast(raHours, decDeg, lst, location.lat, yrs, true);
        viewRef.current.az = hor.az;
        viewRef.current.alt = Math.max(-75, Math.min(89, hor.alt));
        onViewChange?.(viewRef.current.az, viewRef.current.alt, viewRef.current.fov);
      },
      lookAtHorizontal: (azDeg: number, altDeg: number) => {
        viewRef.current.az = ((azDeg % 360) + 360) % 360;
        viewRef.current.alt = Math.max(-75, Math.min(89, altDeg));
        onViewChange?.(viewRef.current.az, viewRef.current.alt, viewRef.current.fov);
      },
    }),
    [date, location, onViewChange, renderSkyToContext]
  );

  // Pointer & Touch Gesture Handlers (Pan + Pinch Zoom + Tap Selection)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.dragging = true;
    dragRef.current.moved = false;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging || dragRef.current.pinchStartDist !== null) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    if (
      Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 6
    ) {
      dragRef.current.moved = true;
    }
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    if (!gyroActive) {
      const degPerPx = viewRef.current.fov / Math.max(320, window.innerWidth * 0.85);
      viewRef.current.az = (viewRef.current.az - dx * degPerPx + 360) % 360;
      viewRef.current.alt = Math.max(-80, Math.min(89.5, viewRef.current.alt + dy * degPerPx));
      onViewChange?.(viewRef.current.az, viewRef.current.alt, viewRef.current.fov);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging) return;
    const wasTap = !dragRef.current.moved;
    dragRef.current.dragging = false;

    if (wasTap && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      let best: HitCandidate | null = null;
      let bestScore = Infinity;
      for (const c of hitCandidatesRef.current) {
        const d = Math.hypot(c.x - x, c.y - y);
        if (d <= c.radius) {
          // Prefer planets/named stars over broad constellation centers when directly tapped
          const score = d - c.priority * 4;
          if (score < bestScore) {
            bestScore = score;
            best = c;
          }
        }
      }
      onSelectTarget(best ? best.buildTarget() : null);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const nextFov = Math.max(24, Math.min(105, viewRef.current.fov + (e.deltaY > 0 ? 4.5 : -4.5)));
    viewRef.current.fov = nextFov;
    onViewChange?.(viewRef.current.az, viewRef.current.alt, nextFov);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      dragRef.current.pinchStartDist = d;
      dragRef.current.pinchStartFov = viewRef.current.fov;
      dragRef.current.moved = true;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2 && dragRef.current.pinchStartDist) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scale = dragRef.current.pinchStartDist / Math.max(20, d);
      const nextFov = Math.max(24, Math.min(105, dragRef.current.pinchStartFov * scale));
      viewRef.current.fov = nextFov;
      onViewChange?.(viewRef.current.az, viewRef.current.alt, nextFov);
    }
  };

  const handleTouchEnd = () => {
    dragRef.current.pinchStartDist = null;
  };

  // Suppress unused import lint if screenToHorizontal is reserved
  void screenToHorizontal;

  return (
    <div className="sky-stage">
      <video
        ref={videoRef}
        className={`ar-camera-video ${cameraActive ? 'visible' : ''}`}
        playsInline
        muted
        autoPlay
      />
      <canvas
        ref={canvasRef}
        className="sky-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current.dragging = false;
        }}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
    </div>
  );
});
