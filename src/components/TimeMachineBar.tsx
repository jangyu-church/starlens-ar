import React from 'react';
import { Clock, FastForward, Pause, Play, Rewind, RotateCcw, X } from 'lucide-react';

interface TimeMachineBarProps {
  open: boolean;
  onClose: () => void;
  date: Date;
  isLive: boolean;
  speedMultiplier: number; // 1 = real-time, 600 = 10min/s, 3600 = 1hr/s, 86400 = 1day/s, 0 = paused
  onSetDate: (next: Date) => void;
  onResetLive: () => void;
  onSetSpeed: (mult: number) => void;
}

export const TimeMachineBar: React.FC<TimeMachineBarProps> = ({
  open,
  onClose,
  date,
  isLive,
  speedMultiplier,
  onSetDate,
  onResetLive,
  onSetSpeed,
}) => {
  if (!open) return null;

  const minutesOfDay = date.getHours() * 60 + date.getMinutes();

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const mins = Number(e.target.value);
    const next = new Date(date);
    next.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
    onSetDate(next);
  };

  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split('-').map(Number);
    if (!y || !m || !d) return;
    const next = new Date(date);
    next.setFullYear(y, m - 1, d);
    onSetDate(next);
  };

  const stepHours = (deltaHours: number) => {
    onSetDate(new Date(date.getTime() + deltaHours * 3600 * 1000));
  };

  const yyyyMmDd = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;

  return (
    <div className="timemachine-card">
      <div className="tm-top-row">
        <div className="tm-label">
          <Clock size={15} />
          <span>타임머신</span>
          <span className={`live-dot ${isLive ? 'on' : ''}`}>
            {isLive ? '실시간 동기화' : '시간 탐색 중'}
          </span>
        </div>

        <div className="tm-date-controls">
          <input
            type="date"
            className="tm-date-input"
            value={yyyyMmDd}
            onChange={handleDateInput}
          />
          <button className="tm-reset-btn" onClick={onResetLive} title="현재 시각으로 복귀">
            <RotateCcw size={13} />
            지금
          </button>
          <button className="icon-btn sm" onClick={onClose} aria-label="타임머신 닫기">
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="tm-slider-wrap">
        <span className="tm-time-readout">
          {String(date.getHours()).padStart(2, '0')}:{String(date.getMinutes()).padStart(2, '0')}
        </span>
        <input
          type="range"
          min={0}
          max={1439}
          value={minutesOfDay}
          onChange={handleSliderChange}
          className="tm-slider"
        />
      </div>

      <div className="tm-speed-row">
        <button className="tm-btn" onClick={() => stepHours(-1)} title="1시간 전">
          <Rewind size={14} /> -1시간
        </button>
        <button
          className={`tm-btn ${speedMultiplier === 0 ? 'active' : ''}`}
          onClick={() => onSetSpeed(speedMultiplier === 0 ? 1 : 0)}
        >
          {speedMultiplier === 0 ? <Play size={14} /> : <Pause size={14} />}
          {speedMultiplier === 0 ? '재생' : '정지'}
        </button>
        <button
          className={`tm-btn ${speedMultiplier === 600 ? 'active' : ''}`}
          onClick={() => onSetSpeed(600)}
        >
          10분/초
        </button>
        <button
          className={`tm-btn ${speedMultiplier === 3600 ? 'active' : ''}`}
          onClick={() => onSetSpeed(3600)}
        >
          <FastForward size={14} /> 1시간/초
        </button>
        <button
          className={`tm-btn ${speedMultiplier === 86400 ? 'active' : ''}`}
          onClick={() => onSetSpeed(86400)}
        >
          1일/초
        </button>
        <button className="tm-btn" onClick={() => stepHours(1)} title="1시간 후">
          +1시간
        </button>
      </div>
    </div>
  );
};
