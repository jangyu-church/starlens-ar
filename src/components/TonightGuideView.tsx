import React, { useMemo } from 'react';
import { Calendar, Compass, Moon, Sparkles, Sun, Sunrise, Sunset } from 'lucide-react';
import { METEOR_SHOWERS } from '../data/constellations';
import { azimuthToCardinalKo, computeTonightSummary } from '../engine/astronomy';
import type { ObserverLocation, SelectableTarget } from '../types/celestial';

interface TonightGuideViewProps {
  date: Date;
  location: ObserverLocation;
  onFindInSky: (target: SelectableTarget, jumpImmediately: boolean) => void;
  onJumpToConstellation: (constellationId: string) => void;
}

function fmtTime(d: Date | null): string {
  if (!d) return '--:--';
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

export const TonightGuideView: React.FC<TonightGuideViewProps> = ({
  date,
  location,
  onFindInSky,
  onJumpToConstellation,
}) => {
  const summary = useMemo(() => computeTonightSummary(date, location), [date, location]);

  const planets = summary.bodies.filter((b) => b.category === 'planet');

  const upcomingShowers = useMemo(() => {
    const curMonth = date.getMonth() + 1;
    const curDay = date.getDate();
    return [...METEOR_SHOWERS].sort((a, b) => {
      const daysA = ((a.peakMonth - curMonth) * 30 + (a.peakDay - curDay) + 365) % 365;
      const daysB = ((b.peakMonth - curMonth) * 30 + (b.peakDay - curDay) + 365) % 365;
      return daysA - daysB;
    });
  }, [date]);

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div className="section-hero">
          <div>
            <h2>오늘 밤 관측 가이드</h2>
            <p>
              <strong>{location.label}</strong> 기준{' '}
              {date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })} 밤하늘의 달 위상, 관측 가능한 행성, 추천 별자리 브리핑입니다.
            </p>
          </div>
        </div>

        {/* Twilight & Moon Summary Grid */}
        <div className="tonight-top-grid">
          <div className="glass-card">
            <div className="card-header-sm">
              <Sun size={16} /> 일몰 · 천문박명 · 일출 시각
            </div>
            <div className="twilight-times">
              <div>
                <span><Sunset size={14} /> 일몰</span>
                <strong>{fmtTime(summary.sunset)}</strong>
              </div>
              <div>
                <span><Sparkles size={14} /> 완전한 밤 시작</span>
                <strong>{fmtTime(summary.astroDusk)}</strong>
              </div>
              <div>
                <span><Sparkles size={14} /> 박명 시작</span>
                <strong>{fmtTime(summary.astroDawn)}</strong>
              </div>
              <div>
                <span><Sunrise size={14} /> 내일 일출</span>
                <strong>{fmtTime(summary.sunrise)}</strong>
              </div>
            </div>
            <p className="card-footnote">
              가장 어두운 별과 은하수는 태양 고도가 -18° 아래인 <strong>{fmtTime(summary.astroDusk)} ~ {fmtTime(summary.astroDawn)}</strong> 사이에 가장 선명합니다.
            </p>
          </div>

          <div className="glass-card moon-card">
            <div className="card-header-sm">
              <Moon size={16} /> 오늘의 달 위상 & 관측 조건
            </div>
            <div className="moon-hero-row">
              <div className="moon-emoji-badge">{summary.moonEmoji}</div>
              <div>
                <h4>
                  {summary.moonPhaseName} · 밝기 {summary.moonIllumination}%
                </h4>
                <div className="moon-sub">
                  월출 {fmtTime(summary.moonRise)} · 월몰 {fmtTime(summary.moonSet)} · 현재 고도{' '}
                  {summary.moonAltNow}°
                </div>
                <div className="darkness-badge">{summary.darknessQuality}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Planets Section */}
        <section className="guide-section">
          <h3>🪐 태양계 행성 실시간 현황</h3>
          <div className="planet-cards-grid">
            {planets.map((p) => {
              const isUp = p.alt > 0;
              return (
                <div key={p.id} className="planet-card">
                  <div className="planet-card-top">
                    <span className="planet-dot" style={{ backgroundColor: p.color }} />
                    <div>
                      <strong>{p.nameKo}</strong>
                      <span className="planet-mag">{p.mag.toFixed(1)}등급</span>
                    </div>
                    <span className={`alt-pill ${isUp ? 'up' : 'down'}`}>
                      {isUp
                        ? `${azimuthToCardinalKo(p.az)} ${Math.round(p.alt)}° 떠 있음`
                        : '지평선 아래'}
                    </span>
                  </div>
                  <p className="planet-desc">{p.description}</p>
                  <div className="planet-card-footer">
                    <span className="rise-set-mini">
                      출 {fmtTime(p.riseTime)} · 몰 {fmtTime(p.setTime)}
                    </span>
                    <button
                      className="action-pill primary"
                      onClick={() =>
                        onFindInSky(
                          {
                            id: p.id,
                            category: 'planet',
                            nameKo: p.nameKo,
                            nameSub: p.nameEn,
                            ra: p.ra,
                            dec: p.dec,
                            az: p.az,
                            alt: p.alt,
                            mag: p.mag,
                            description: p.description,
                            riseTime: p.riseTime,
                            setTime: p.setTime,
                          },
                          false
                        )
                      }
                    >
                      <Compass size={13} /> AR 길찾기
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tonight's Recommended Constellations */}
        <section className="guide-section">
          <h3>✨ 오늘 밤 머리 위 추천 별자리 (21시 기준)</h3>
          <div className="constellation-guide-grid">
            {summary.bestConstellationsTonight.map((c) => (
              <div key={c.id} className="con-guide-card">
                <div className="con-guide-top">
                  <div>
                    <strong>{c.nameKo}</strong>
                    <span className="con-latin">{c.nameLatin}</span>
                  </div>
                  <span className="alt-pill up">
                    {azimuthToCardinalKo(c.azAt9Pm)} · 고도 {c.altAt9Pm}°
                  </span>
                </div>
                <p>{c.summary}</p>
                <button
                  className="action-pill"
                  onClick={() => onJumpToConstellation(c.id)}
                >
                  <Sparkles size={13} /> 하늘 뷰에서 위치 보기
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Meteor Showers */}
        <section className="guide-section">
          <h3>
            <Calendar size={17} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            다가오는 주요 유성우 일정
          </h3>
          <div className="meteor-list">
            {upcomingShowers.slice(0, 4).map((m, idx) => (
              <div key={m.nameKo} className={`meteor-item ${idx === 0 ? 'highlight' : ''}`}>
                <div>
                  <strong>
                    {idx === 0 && <span className="soon-tag">가장 가까움</span>}
                    {m.nameKo}
                  </strong>
                  <p>{m.note} · 복사점: {m.radiantConstellation}</p>
                </div>
                <div className="meteor-meta">
                  <span className="peak-date">
                    {m.peakMonth}월 {m.peakDay}일 극대
                  </span>
                  <span className="zhr-badge">시간당 최대 {m.zhr}개</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
