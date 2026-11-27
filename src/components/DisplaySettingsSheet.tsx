import React from 'react';
import { Eye, KeyRound, MapPin, Navigation, Palette, Sliders, X } from 'lucide-react';
import { APP_THEMES } from '../data/themes';
import { PRESET_LOCATIONS } from '../hooks/useDeviceSkySensors';
import type { AppThemeId, ObserverLocation, SkyDisplaySettings } from '../types/celestial';

interface DisplaySettingsSheetProps {
  open: boolean;
  onClose: () => void;
  settings: SkyDisplaySettings;
  onUpdateSettings: (patch: Partial<SkyDisplaySettings>) => void;
  onSelectTheme: (themeId: AppThemeId) => void;
  location: ObserverLocation;
  onSelectLocation: (loc: ObserverLocation) => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
}

export const DisplaySettingsSheet: React.FC<DisplaySettingsSheetProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onSelectTheme,
  location,
  onSelectLocation,
  onRequestGps,
  gpsLoading,
}) => {
  if (!open) return null;

  const toggles: Array<{ key: keyof SkyDisplaySettings; label: string; desc: string }> = [
    { key: 'nightVisionRed', label: '야간 시력 보호 모드 (적색광)', desc: '어두운 야외에서 눈의 암적응을 보호하는 루비 레드 테마' },
    { key: 'showConstellationLines', label: '별자리 선 표시', desc: '주요 별자리를 잇는 보조선 오버레이' },
    { key: 'showConstellationArt', label: '별자리 일러스트 · 영역 광채', desc: '신화 속 별자리 형상 및 성역 아우라 오버레이' },
    { key: 'showConstellationNames', label: '별자리 이름 표시', desc: '한글 별자리 명칭 라벨' },
    { key: 'showStarNames', label: '주요 일등성 · 별 이름 표시', desc: '시리우스, 베텔게우스, 북극성 등 밝은 별 이름' },
    { key: 'showPlanets', label: '달 · 태양 · 행성 표시', desc: '실시간 궤도 기반 달 위상 및 태양계 행성' },
    { key: 'showDeepSky', label: '성운 · 은하 · 성단 (메시에)', desc: '안드로메다 은하(M31), 오리온 대성운(M42) 등' },
    { key: 'showMilkyWay', label: '은하수 띠 표시', desc: '우리은하 은하면 은은한 성운기 렌더링' },
    { key: 'showEcliptic', label: '황도선 표시', desc: '태양과 행성들이 지나는 길 점선 표시' },
    { key: 'showGrid', label: '방위각 · 고도 천구 격자', desc: '하늘의 각도와 고도를 가늠하는 기준선' },
    { key: 'showHorizon', label: '지평선 및 동서남북 나침반', desc: '지평선 경계와 8방위 배지' },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Sliders size={18} />
            <h3>화면 표시 & 관측지 설정</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="설정 닫기">
            <X size={18} />
          </button>
        </div>

        <div className="settings-scroll">
          <section className="settings-section">
            <h4>
              <Palette size={15} /> 디자인 · 색상 테마 ({APP_THEMES.length}종)
            </h4>
            <div className="theme-settings-grid">
              {APP_THEMES.map((theme) => {
                const isSelected = settings.themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    className={`theme-setting-card ${isSelected ? 'active' : ''}`}
                    onClick={() => onSelectTheme(theme.id)}
                  >
                    <span className="theme-swatches" aria-hidden="true">
                      {theme.swatches.map((hex, i) => (
                        <i key={i} style={{ backgroundColor: hex }} />
                      ))}
                    </span>
                    <div>
                      <strong>{theme.nameKo}</strong>
                      <small>{theme.badge} · {theme.subtitle.split('·')[0].trim()}</small>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="settings-section">
            <h4>
              <MapPin size={15} /> 관측 위치 설정
            </h4>
            <div className="loc-current-bar">
              <span>현재 설정: <strong>{location.label}</strong></span>
              <button className="action-pill primary" onClick={onRequestGps} disabled={gpsLoading}>
                <Navigation size={13} />
                {gpsLoading ? 'GPS 수신 중...' : '내 위치 GPS 연동'}
              </button>
            </div>
            <div className="chip-group wrap">
              {PRESET_LOCATIONS.map((loc) => (
                <button
                  key={loc.label}
                  className={`chip ${location.label === loc.label ? 'active' : ''}`}
                  onClick={() => onSelectLocation(loc)}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </section>

          <section className="settings-section">
            <h4>
              <Eye size={15} /> 별자리 및 하늘 레이어
            </h4>
            <div className="mag-slider-box">
              <div className="mag-slider-label">
                <span>별 표시 한계 등급 (광해 조절)</span>
                <strong>{settings.magnitudeLimit.toFixed(1)} 등급 이하</strong>
              </div>
              <input
                type="range"
                min={2.5}
                max={5.6}
                step={0.1}
                value={settings.magnitudeLimit}
                onChange={(e) => onUpdateSettings({ magnitudeLimit: Number(e.target.value) })}
              />
              <div className="mag-hint-row">
                <span>도심 밤하늘 (밝은 별만)</span>
                <span>청정 산간 (수백 개 별)</span>
              </div>
            </div>

            <div className="toggle-list">
              {toggles.map((t) => (
                <label key={t.key} className="toggle-card">
                  <div>
                    <div className="toggle-title">{t.label}</div>
                    <div className="toggle-desc">{t.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings[t.key])}
                    onChange={(e) => onUpdateSettings({ [t.key]: e.target.checked })}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="settings-section">
            <h4>
              <KeyRound size={15} /> 정밀 천체 사진 판독 (선택 사항)
            </h4>
            <p className="settings-note">
              기본적으로 내장 로컬 기하학 별 패턴 분석기가 동작하며, 무료 Astrometry.net API 키를 입력하면 망원경/장노출 심우주 사진도 외부 천문 서버로 정밀 판독(Plate Solving)할 수 있습니다.
            </p>
            <input
              type="password"
              className="text-field"
              placeholder="nova.astrometry.net API Key (선택)"
              value={settings.astrometryApiKey}
              onChange={(e) => onUpdateSettings({ astrometryApiKey: e.target.value.trim() })}
            />
          </section>
        </div>
      </div>
    </div>
  );
};
