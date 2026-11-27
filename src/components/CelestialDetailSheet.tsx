import React from 'react';
import { Camera, Compass, Sparkles, Sunrise, Sunset, X } from 'lucide-react';
import { azimuthToCardinalKo, formatDecDms, formatRaHms } from '../engine/astronomy';
import type { SelectableTarget } from '../types/celestial';

interface CelestialDetailSheetProps {
  target: SelectableTarget | null;
  isGuided: boolean;
  onClose: () => void;
  onToggleGuide: (target: SelectableTarget) => void;
  onCaptureSnapshot: () => void;
}

function formatClock(d?: Date | null): string {
  if (!d) return '주극성 / 출몰 없음';
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

export const CelestialDetailSheet: React.FC<CelestialDetailSheetProps> = ({
  target,
  isGuided,
  onClose,
  onToggleGuide,
  onCaptureSnapshot,
}) => {
  if (!target) return null;

  return (
    <div className="detail-sheet">
      <div className="detail-sheet-header">
        <div>
          <div className="detail-kicker">{target.nameSub}</div>
          <h3 className="detail-title">{target.nameKo}</h3>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="정보창 닫기">
          <X size={18} />
        </button>
      </div>

      <div className="detail-metrics-grid">
        <div className="metric-box">
          <span className="metric-label">현재 방위·고도</span>
          <strong className="metric-val">
            {azimuthToCardinalKo(target.az)} {Math.round(target.az)}° / {target.alt >= 0 ? '+' : ''}
            {target.alt.toFixed(1)}°
          </strong>
        </div>
        <div className="metric-box">
          <span className="metric-label">적경 / 적위 (J2000)</span>
          <strong className="metric-val">
            {formatRaHms(target.ra)} · {formatDecDms(target.dec)}
          </strong>
        </div>
        {typeof target.mag === 'number' && (
          <div className="metric-box">
            <span className="metric-label">겉보기 등급</span>
            <strong className="metric-val">{target.mag.toFixed(2)} 등급</strong>
          </div>
        )}
        {target.distanceLabel && (
          <div className="metric-box">
            <span className="metric-label">지구와의 거리</span>
            <strong className="metric-val">{target.distanceLabel}</strong>
          </div>
        )}
        {typeof target.illumination === 'number' && target.category === 'moon' && (
          <div className="metric-box">
            <span className="metric-label">달 밝기 (조도)</span>
            <strong className="metric-val">{target.illumination}%</strong>
          </div>
        )}
      </div>

      <div className="rise-set-strip">
        <span>
          <Sunrise size={14} /> 뜨는 시각: <strong>{formatClock(target.riseTime)}</strong>
        </span>
        <span>
          <Sunset size={14} /> 지는 시각: <strong>{formatClock(target.setTime)}</strong>
        </span>
      </div>

      <p className="detail-desc">{target.description}</p>

      {target.mythology && (
        <div className="myth-box">
          <div className="myth-title">
            <Sparkles size={14} /> 별자리 신화 & 이야기
          </div>
          <p>{target.mythology}</p>
        </div>
      )}

      <div className="detail-actions">
        <button
          className={`btn-secondary ${isGuided ? 'active' : ''}`}
          onClick={() => onToggleGuide(target)}
        >
          <Compass size={16} />
          {isGuided ? 'AR 길찾기 해제' : 'AR 화살표로 추적'}
        </button>
        <button className="btn-primary" onClick={onCaptureSnapshot}>
          <Camera size={16} />이 하늘 별자리 저장
        </button>
      </div>
    </div>
  );
};
