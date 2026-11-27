import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookImage,
  Camera,
  CameraOff,
  Clock,
  Compass,
  Eye,
  Image as ImageIcon,
  Moon,
  Search,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import './App.css';
import { CONSTELLATION_BY_ID } from './data/constellations';
import { getThemeById } from './data/themes';
import { azimuthToCardinalKo } from './engine/astronomy';
import { useDeviceSkySensors } from './hooks/useDeviceSkySensors';
import { deleteCaptureById, getAllCaptures, saveCapture } from './storage/libraryDb';
import { CelestialDetailSheet } from './components/CelestialDetailSheet';
import { DisplaySettingsSheet } from './components/DisplaySettingsSheet';
import { LibraryView } from './components/LibraryView';
import { PhotoSolverView } from './components/PhotoSolverView';
import { SearchModal } from './components/SearchModal';
import { SkyCanvas, type SkyCanvasHandle } from './components/SkyCanvas';
import { ThemePopover } from './components/ThemePopover';
import { TimeMachineBar } from './components/TimeMachineBar';
import { TonightGuideView } from './components/TonightGuideView';
import type {
  AppThemeId,
  SavedSkyCapture,
  SelectableTarget,
  SkyDisplaySettings,
} from './types/celestial';

type MainTab = 'sky' | 'photo' | 'tonight' | 'library';

const DEFAULT_SETTINGS: SkyDisplaySettings = {
  showConstellationLines: true,
  showConstellationNames: true,
  showConstellationArt: true,
  showStarNames: true,
  showPlanets: true,
  showDeepSky: true,
  showGrid: false,
  showEcliptic: true,
  showMilkyWay: true,
  showHorizon: true,
  nightVisionRed: false,
  themeId: 'midnight-observatory',
  magnitudeLimit: 4.9,
  astrometryApiKey: '',
};

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('sky');
  const [settings, setSettings] = useState<SkyDisplaySettings>(() => {
    try {
      const saved = localStorage.getItem('starlens-settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Sky Clock & Time Machine State
  const [skyDate, setSkyDate] = useState<Date>(() => new Date());
  const [isLiveTime, setIsLiveTime] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);

  // Modals & Selection
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<SelectableTarget | null>(null);
  const [guideTarget, setGuideTarget] = useState<SelectableTarget | null>(null);
  const [viewReadout, setViewReadout] = useState({ az: 165, alt: 42, fov: 65 });
  const [toast, setToast] = useState<string | null>(null);

  // Saved Sky Library (IndexedDB)
  const [captures, setCaptures] = useState<SavedSkyCapture[]>([]);

  const skyCanvasRef = useRef<SkyCanvasHandle | null>(null);

  const {
    videoRef,
    cameraActive,
    cameraError,
    startCamera,
    stopCamera,
    gyroActive,
    gyroError,
    requestGyro,
    stopGyro,
    onOrientationRef,
    location,
    setLocation,
    gpsLoading,
    requestGpsLocation,
  } = useDeviceSkySensors();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2800);
  }, []);

  useEffect(() => {
    getAllCaptures()
      .then(setCaptures)
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('starlens-settings', JSON.stringify(settings));
    } catch {
      // ignore storage quota
    }
  }, [settings]);

  // Apply chosen design theme on <html> and browser <meta name="theme-color">
  useEffect(() => {
    const activeTheme = getThemeById(settings.themeId);
    document.documentElement.dataset.theme = activeTheme.id;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.nightVisionRed ? '#0a0000' : activeTheme.themeColorMeta
      );
    }
  }, [settings.themeId, settings.nightVisionRed]);

  // Surface sensor feedback messages cleanly
  useEffect(() => {
    if (cameraError) showToast(cameraError);
  }, [cameraError, showToast]);

  useEffect(() => {
    if (gyroError) showToast(gyroError);
  }, [gyroError, showToast]);

  // Time advancement ticker (supports live 1x clock + fast-forward Time Machine!)
  useEffect(() => {
    if (speedMultiplier === 0) return;
    const intervalMs = isLiveTime && speedMultiplier === 1 ? 1000 : 80;
    const timer = window.setInterval(() => {
      if (isLiveTime && speedMultiplier === 1) {
        setSkyDate(new Date());
      } else {
        setSkyDate((prev) => new Date(prev.getTime() + speedMultiplier * intervalMs));
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isLiveTime, speedMultiplier]);

  const updateSettings = useCallback((patch: Partial<SkyDisplaySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectTheme = useCallback(
    (themeId: AppThemeId) => {
      const nextTheme = getThemeById(themeId);
      setSettings((prev) => ({
        ...prev,
        themeId: nextTheme.id,
        nightVisionRed: false,
      }));
      showToast(`"${nextTheme.nameKo}" 테마로 전환되었습니다.`);
    },
    [showToast]
  );

  const handleToggleArMode = async () => {
    if (cameraActive) {
      stopCamera();
      stopGyro();
      showToast('가상 플라네타리움 밤하늘 모드로 전환했습니다.');
    } else {
      const camOk = await startCamera();
      await requestGyro();
      if (camOk) {
        showToast('AR 카메라 활성화! 하늘로 스마트폰을 비춰보세요.');
      }
    }
  };

  const handleToggleGyroOnly = async () => {
    if (gyroActive) {
      stopGyro();
      showToast('센서 추적을 끄고 터치 드래그 모드로 전환했습니다.');
    } else {
      const ok = await requestGyro();
      if (ok) {
        showToast('스마트폰 방향 센서 추적이 켜졌습니다.');
      }
    }
  };

  const handleCaptureFromSky = async () => {
    const snap = skyCanvasRef.current?.captureSnapshot();
    if (!snap) return;

    const topCon = snap.detectedConstellations[0];
    const item: SavedSkyCapture = {
      id: `cap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      observedAt: skyDate.toISOString(),
      source: cameraActive ? 'ar-camera' : 'planetarium',
      imageDataUrl: snap.imageDataUrl,
      title: topCon ? `${topCon} 하늘 관측 스냅샷` : '밤하늘 별자리 스냅샷',
      notes: '',
      locationLabel: location.label,
      lat: location.lat,
      lon: location.lon,
      centerAz: snap.centerAz,
      centerAlt: snap.centerAlt,
      fovDeg: snap.fovDeg,
      detectedConstellations: snap.detectedConstellations,
      detectedObjects: snap.detectedObjects,
      favorite: false,
    };

    await saveCapture(item);
    setCaptures((prev) => [item, ...prev]);
    showToast('📸 현재 하늘 별자리 사진이 라이브러리에 저장되었습니다!');
  };

  const handleSaveFromPhotoSolver = async (payload: {
    imageDataUrl: string;
    rawImageDataUrl: string;
    title: string;
    centerRa: number;
    centerDec: number;
    fovDeg: number;
    detectedConstellations: string[];
    detectedObjects: string[];
  }) => {
    const item: SavedSkyCapture = {
      id: `sol_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      observedAt: new Date().toISOString(),
      source: 'photo-solver',
      imageDataUrl: payload.imageDataUrl,
      rawImageDataUrl: payload.rawImageDataUrl,
      title: payload.title,
      notes: '',
      locationLabel: location.label,
      lat: location.lat,
      lon: location.lon,
      centerRa: payload.centerRa,
      centerDec: payload.centerDec,
      fovDeg: payload.fovDeg,
      detectedConstellations: payload.detectedConstellations,
      detectedObjects: payload.detectedObjects,
      favorite: false,
    };
    await saveCapture(item);
    setCaptures((prev) => [item, ...prev]);
    showToast('✨ 판독된 밤하늘 별자리 사진을 라이브러리에 저장했습니다!');
  };

  const handleUpdateCapture = async (updated: SavedSkyCapture) => {
    await saveCapture(updated);
    setCaptures((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleDeleteCapture = async (id: string) => {
    await deleteCaptureById(id);
    setCaptures((prev) => prev.filter((c) => c.id !== id));
    showToast('라이브러리에서 사진을 삭제했습니다.');
  };

  const handleStartGuide = (target: SelectableTarget, jumpImmediately: boolean) => {
    setActiveTab('sky');
    setGuideTarget(target);
    if (jumpImmediately && !gyroActive) {
      setSelectedTarget(target);
      window.setTimeout(() => {
        skyCanvasRef.current?.lookAtHorizontal(target.az, target.alt);
      }, 40);
    } else {
      // Keep sky center unobstructed so the AR directional arrow HUD is clearly visible
      setSelectedTarget(null);
    }
  };

  const handleJumpToConstellation = (constellationId: string) => {
    const con = CONSTELLATION_BY_ID[constellationId];
    if (!con) return;
    setActiveTab('sky');
    if (gyroActive) stopGyro();
    window.setTimeout(() => {
      skyCanvasRef.current?.lookAtEquatorial(con.centerRa, con.centerDec);
      showToast(`${con.nameKo} 방향으로 하늘 시선을 이동했습니다.`);
    }, 50);
  };

  return (
    <div className={`app-shell ${settings.nightVisionRed ? 'night-vision' : ''}`}>
      {toast && <div className="toast-banner">{toast}</div>}

      {activeTab === 'sky' && (
        <div className="sky-view-wrapper">
          {/* Top HUD */}
          <header className="sky-hud-top">
            <div className="hud-brand-pill" onClick={() => setSettingsOpen(true)} style={{ cursor: 'pointer' }}>
              <span className="brand-dot" />
              <div className="brand-meta">
                <strong>StarLens AR</strong>
                <span>
                  {location.label.split(' ')[0].replace(/(특별시|광역시)$/, '')} ·{' '}
                  {skyDate.toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })}
                </span>
              </div>
            </div>

            <div className="hud-right-tools">
              <button className="hud-btn" onClick={() => setSearchOpen(true)} title="별자리·행성 검색">
                <Search size={15} />
                <span className="hide-sm">검색·길찾기</span>
              </button>

              <button
                className={`hud-btn ${timeMachineOpen || !isLiveTime ? 'active' : ''}`}
                onClick={() => setTimeMachineOpen((v) => !v)}
                title="타임머신 시간 조절"
              >
                <Clock size={15} />
                <span className="hide-sm">타임머신</span>
              </button>

              <button
                className={`hud-btn ${settings.nightVisionRed ? 'active' : ''}`}
                onClick={() => updateSettings({ nightVisionRed: !settings.nightVisionRed })}
                title="야간 시력 보호 적색 모드"
              >
                <Eye size={15} />
                <span className="hide-sm">야간모드</span>
              </button>

              <ThemePopover
                themeId={settings.themeId}
                onSelectTheme={handleSelectTheme}
                variant="hud"
              />

              <button
                className="hud-btn"
                onClick={() => setSettingsOpen(true)}
                title="레이어 및 위치 설정"
              >
                <Sliders size={15} />
              </button>
            </div>
          </header>

          {/* Sub HUD Readout & Active Guide Pill */}
          <div className="sky-hud-sub">
            <div className="hud-sub-strip">
              <div className="direction-readout">
                <Compass size={13} />
                <span>
                  {azimuthToCardinalKo(viewReadout.az)} {Math.round(viewReadout.az)}° · 고도{' '}
                  {Math.round(viewReadout.alt)}° · 시야 {Math.round(viewReadout.fov)}°
                </span>
              </div>

              {guideTarget && (
                <button
                  className="guide-cancel-pill"
                  onClick={() => setGuideTarget(null)}
                >
                  🎯 {guideTarget.nameKo} 추적 중 <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* 360 Interactive AR / Planetarium Canvas */}
          <SkyCanvas
            ref={skyCanvasRef}
            date={skyDate}
            location={location}
            settings={settings}
            cameraActive={cameraActive}
            gyroActive={gyroActive}
            videoRef={videoRef}
            onOrientationRef={onOrientationRef}
            selectedTarget={selectedTarget}
            guideTarget={guideTarget}
            onSelectTarget={setSelectedTarget}
            onViewChange={(az, alt, fov) => setViewReadout({ az, alt, fov })}
          />

          {/* Time Machine Drawer */}
          <TimeMachineBar
            open={timeMachineOpen}
            onClose={() => setTimeMachineOpen(false)}
            date={skyDate}
            isLive={isLiveTime && speedMultiplier === 1}
            speedMultiplier={speedMultiplier}
            onSetDate={(next) => {
              setIsLiveTime(false);
              setSpeedMultiplier(0);
              setSkyDate(next);
            }}
            onResetLive={() => {
              setIsLiveTime(true);
              setSpeedMultiplier(1);
              setSkyDate(new Date());
            }}
            onSetSpeed={(mult) => {
              if (mult !== 1) setIsLiveTime(false);
              setSpeedMultiplier(mult);
            }}
          />

          {/* Tapped Object Details */}
          <CelestialDetailSheet
            target={selectedTarget}
            isGuided={Boolean(selectedTarget && guideTarget?.id === selectedTarget.id)}
            onClose={() => setSelectedTarget(null)}
            onToggleGuide={(t) =>
              setGuideTarget((cur) => (cur?.id === t.id ? null : t))
            }
            onCaptureSnapshot={handleCaptureFromSky}
          />

          {/* Bottom Floating AR & Shutter Controls */}
          <div className="sky-floating-controls">
            <button
              className={`floating-pill-btn ${cameraActive ? 'active' : ''}`}
              onClick={handleToggleArMode}
            >
              {cameraActive ? <CameraOff size={15} /> : <Camera size={15} />}
              <span>{cameraActive ? 'AR 끄기' : 'AR 카메라'}</span>
            </button>

            <button className="shutter-btn" onClick={handleCaptureFromSky}>
              <Sparkles size={16} />
              <span>촬영 저장</span>
            </button>

            <button
              className={`floating-pill-btn ${gyroActive ? 'active' : ''}`}
              onClick={handleToggleGyroOnly}
              title="스마트폰 자이로 방향 센서 추적 전환"
            >
              <Compass size={15} />
              <span>{gyroActive ? '센서 ON' : '수동 모드'}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab !== 'sky' && (
        <header className="page-top-bar">
          <div className="page-top-brand">
            <span className="brand-dot" />
            <div>
              <strong>StarLens AR</strong>
              <span> · {location.label.split(' ')[0]}</span>
            </div>
          </div>
          <div className="page-top-actions">
            <button
              type="button"
              className={`page-theme-btn ${settings.nightVisionRed ? 'active' : ''}`}
              onClick={() => updateSettings({ nightVisionRed: !settings.nightVisionRed })}
              title="야간 시력 보호 적색 모드"
            >
              <Eye size={14} />
              <span>야간모드</span>
            </button>
            <ThemePopover
              themeId={settings.themeId}
              onSelectTheme={handleSelectTheme}
              variant="page"
            />
            <button
              type="button"
              className="page-theme-btn"
              onClick={() => setSettingsOpen(true)}
              title="레이어 및 위치 설정"
            >
              <Sliders size={14} />
            </button>
          </div>
        </header>
      )}

      {activeTab === 'photo' && (
        <PhotoSolverView
          astrometryApiKey={settings.astrometryApiKey}
          nightVisionRed={settings.nightVisionRed}
          themeId={settings.themeId}
          onSaveToLibrary={handleSaveFromPhotoSolver}
          onJumpToSkyView={(ra, dec) => {
            setActiveTab('sky');
            if (gyroActive) stopGyro();
            window.setTimeout(() => {
              skyCanvasRef.current?.lookAtEquatorial(ra, dec);
              showToast('판독된 사진 속 밤하늘 좌표로 이동했습니다.');
            }, 60);
          }}
        />
      )}

      {activeTab === 'tonight' && (
        <TonightGuideView
          date={skyDate}
          location={location}
          onFindInSky={handleStartGuide}
          onJumpToConstellation={handleJumpToConstellation}
        />
      )}

      {activeTab === 'library' && (
        <LibraryView
          captures={captures}
          onUpdateCapture={handleUpdateCapture}
          onDeleteCapture={handleDeleteCapture}
          onGoToArCamera={() => setActiveTab('sky')}
          onGoToPhotoSolver={() => setActiveTab('photo')}
        />
      )}

      {/* Search & Settings Modals */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        date={skyDate}
        location={location}
        onStartGuide={handleStartGuide}
        gyroActive={gyroActive}
      />

      <DisplaySettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onSelectTheme={handleSelectTheme}
        location={location}
        onSelectLocation={(loc) => {
          setLocation(loc);
          showToast(`관측 위치를 '${loc.label}'(으)로 변경했습니다.`);
        }}
        onRequestGps={requestGpsLocation}
        gpsLoading={gpsLoading}
      />

      {/* Bottom Primary Tab Bar */}
      <nav className="bottom-tab-bar">
        <button
          className={`tab-item ${activeTab === 'sky' ? 'active' : ''}`}
          onClick={() => setActiveTab('sky')}
        >
          <Compass size={20} />
          <span>실시간 하늘 AR</span>
        </button>

        <button
          className={`tab-item ${activeTab === 'photo' ? 'active' : ''}`}
          onClick={() => setActiveTab('photo')}
        >
          <ImageIcon size={20} />
          <span>사진 별자리 판독</span>
        </button>

        <button
          className={`tab-item ${activeTab === 'tonight' ? 'active' : ''}`}
          onClick={() => setActiveTab('tonight')}
        >
          <Moon size={20} />
          <span>오늘 밤 가이드</span>
        </button>

        <button
          className={`tab-item ${activeTab === 'library' ? 'active' : ''}`}
          onClick={() => setActiveTab('library')}
        >
          <BookImage size={20} />
          <span>관측 라이브러리</span>
          {captures.length > 0 && <span className="tab-badge">{captures.length}</span>}
        </button>
      </nav>
    </div>
  );
}

export default App;
