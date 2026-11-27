import { useCallback, useEffect, useRef, useState } from 'react';
import type { ObserverLocation } from '../types/celestial';

export interface SkyOrientation {
  az: number;
  alt: number;
  roll: number;
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Convert W3C DeviceOrientation (alpha, beta, gamma) + screen orientation angle
 * into the 3D world direction that the smartphone's REAR camera (-Z device axis) points toward!
 * Uses full 3x3 rotation matrix R = Rz(alpha) * Rx(beta) * Ry(gamma) * Rz(-screenAngle)
 * per W3C DeviceOrientation spec so pointing near the horizon (beta ~ 90 deg) or zenith has NO gimbal lock.
 */
function deviceEulerToRearCameraSky(
  alphaDeg: number,
  betaDeg: number,
  gammaDeg: number,
  screenAngleDeg: number,
  webkitCompassHeading?: number
): SkyOrientation {
  const a = alphaDeg * DEG2RAD;
  const b = betaDeg * DEG2RAD;
  const g = gammaDeg * DEG2RAD;

  const cA = Math.cos(a);
  const sA = Math.sin(a);
  const cB = Math.cos(b);
  const sB = Math.sin(b);
  const cG = Math.cos(g);
  const sG = Math.sin(g);

  // Device +X (right), +Y (top), +Z (out of screen) expressed in Earth ENU frame (X=East, Y=North, Z=Up)
  // W3C Z-X'-Y'' intrinsic rotation:
  const r00 = cA * cG - sA * sB * sG;
  const r01 = -cB * sA;
  const r02 = cG * sA * sB + cA * sG;

  const r10 = cG * sA + cA * sB * sG;
  const r11 = cA * cB;
  const r12 = sA * sG - cA * cG * sB;

  const r20 = -cB * sG;
  const r21 = sB;
  const r22 = cB * cG;

  // Rear camera optical axis is -Z of device: (-r02, -r12, -r22)
  const forwardE = -r02;
  const forwardN = -r12;
  const forwardU = -r22;

  const alt = Math.asin(Math.max(-1, Math.min(1, forwardU))) * RAD2DEG;
  let az = Math.atan2(forwardE, forwardN) * RAD2DEG;
  if (az < 0) az += 360;

  // If iOS Safari provides true/magnetic compass heading via webkitCompassHeading when alpha is arbitrary:
  if (typeof webkitCompassHeading === 'number' && !Number.isNaN(webkitCompassHeading)) {
    az = webkitCompassHeading;
  }

  // Screen right vector in device frame rotated by screenAngleDeg
  const sRad = -screenAngleDeg * DEG2RAD;
  const camRightE = r00 * Math.cos(sRad) + r01 * Math.sin(sRad);
  const camRightN = r10 * Math.cos(sRad) + r11 * Math.sin(sRad);
  const camRightU = r20 * Math.cos(sRad) + r21 * Math.sin(sRad);

  // Measure roll angle relative to horizontal right vector (cosAz, -sinAz, 0)
  const azRad = az * DEG2RAD;
  const hRightE = Math.cos(azRad);
  const hRightN = -Math.sin(azRad);
  const hUpE = -Math.sin(alt * DEG2RAD) * Math.sin(azRad);
  const hUpN = -Math.sin(alt * DEG2RAD) * Math.cos(azRad);
  const hUpU = Math.cos(alt * DEG2RAD);

  const dotRight = camRightE * hRightE + camRightN * hRightN;
  const dotUp = camRightE * hUpE + camRightN * hUpN + camRightU * hUpU;
  const roll = Math.atan2(dotUp, dotRight) * RAD2DEG;

  return { az, alt, roll };
}

function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let diff = ((toDeg - fromDeg + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

export const PRESET_LOCATIONS: ObserverLocation[] = [
  { lat: 37.5665, lon: 126.9780, elevation: 38, label: '서울특별시', isGps: false },
  { lat: 37.6245, lon: 128.7389, elevation: 1100, label: '강릉 안반데기 (별 관측 명소)', isGps: false },
  { lat: 35.1796, lon: 129.0756, elevation: 25, label: '부산광역시', isGps: false },
  { lat: 33.3617, lon: 126.5292, elevation: 1100, label: '제주 한라산 1100고지', isGps: false },
  { lat: 19.8207, lon: -155.4681, elevation: 4205, label: '하와이 마우나케아 천문대', isGps: false },
  { lat: -33.8688, lon: 151.2093, elevation: 30, label: '호주 시드니 (남반구 별자리)', isGps: false },
];

export function useDeviceSkySensors() {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [gyroActive, setGyroActive] = useState(false);
  const [gyroSupported, setGyroSupported] = useState<boolean>(
    typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
  );
  const [gyroError, setGyroError] = useState<string | null>(null);
  const [location, setLocation] = useState<ObserverLocation>(PRESET_LOCATIONS[0]);
  const [gpsLoading, setGpsLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const smoothedRef = useRef<SkyOrientation>({ az: 175, alt: 38, roll: 0 });
  const onOrientationRef = useRef<((ori: SkyOrientation) => void) | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('현재 브라우저에서 카메라 API를 사용할 수 없습니다 (HTTPS 또는 localhost 환경 필요).');
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '권한 거부';
      setCameraError(`카메라를 실행할 수 없습니다 (${msg}). 가상 밤하늘 모드로 동작합니다.`);
      setCameraActive(false);
      return false;
    }
  }, []);

  const requestGyro = useCallback(async () => {
    setGyroError(null);
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setGyroSupported(false);
      setGyroError('이 기기에는 방향 센서(자이로·나침반)가 없습니다. 화면을 드래그해 하늘을 둘러보세요.');
      return false;
    }

    // iOS 13+ permission check
    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res !== 'granted') {
          setGyroError('기기 방향 센서 권한이 거부되었습니다.');
          return false;
        }
      } catch {
        setGyroError('방향 센서 권한 요청 중 오류가 발생했습니다.');
        return false;
      }
    }

    setGyroActive(true);
    return true;
  }, []);

  const stopGyro = useCallback(() => {
    setGyroActive(false);
  }, []);

  useEffect(() => {
    if (!gyroActive) return;

    let receivedValidSample = false;

    const handleOrientation = (ev: DeviceOrientationEvent) => {
      if (ev.alpha === null || ev.beta === null || ev.gamma === null) {
        return;
      }
      receivedValidSample = true;
      const screenAngle =
        typeof window.screen?.orientation?.angle === 'number'
          ? window.screen.orientation.angle
          : 0;
      const webkitHeading = (ev as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;

      const raw = deviceEulerToRearCameraSky(
        ev.alpha,
        ev.beta,
        ev.gamma,
        screenAngle,
        webkitHeading
      );

      // Exponential low-pass filter for silky smooth AR star tracking
      const prev = smoothedRef.current;
      const k = 0.18;
      const nextAz = (prev.az + shortestAngleDelta(prev.az, raw.az) * k + 360) % 360;
      const nextAlt = prev.alt + (raw.alt - prev.alt) * k;
      const nextRoll = prev.roll + shortestAngleDelta(prev.roll, raw.roll) * k;

      const next = { az: nextAz, alt: Math.max(-88, Math.min(89.5, nextAlt)), roll: nextRoll };
      smoothedRef.current = next;
      onOrientationRef.current?.(next);
    };

    const win = window as Window & typeof globalThis;
    const hasAbsolute = 'ondeviceorientationabsolute' in win;
    const eventName = hasAbsolute ? 'deviceorientationabsolute' : 'deviceorientation';

    win.addEventListener(eventName as 'deviceorientation', handleOrientation, true);

    const checkTimer = window.setTimeout(() => {
      if (!receivedValidSample) {
        setGyroError('자이로 센서 신호가 감지되지 않는 기기(PC 등)입니다. 터치/마우스 드래그로 하늘을 회전할 수 있습니다.');
        setGyroActive(false);
      }
    }, 1800);

    return () => {
      window.clearTimeout(checkTimer);
      win.removeEventListener(eventName as 'deviceorientation', handleOrientation, true);
    };
  }, [gyroActive]);

  const requestGpsLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          elevation: pos.coords.altitude ? Math.max(0, Math.round(pos.coords.altitude)) : 35,
          label: `현재 GPS 위치 (${pos.coords.latitude.toFixed(2)}°N, ${pos.coords.longitude.toFixed(2)}°E)`,
          isGps: true,
        });
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return {
    videoRef,
    cameraActive,
    cameraError,
    startCamera,
    stopCamera,
    gyroActive,
    gyroSupported,
    gyroError,
    requestGyro,
    stopGyro,
    onOrientationRef,
    smoothedRef,
    location,
    setLocation,
    gpsLoading,
    requestGpsLocation,
  };
}
