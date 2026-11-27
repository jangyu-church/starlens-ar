import React, { useMemo, useState } from 'react';
import { Compass, Eye, Search, Sparkles, Star, X } from 'lucide-react';
import { NAMED_STARS } from '../data/starCatalog';
import { CONSTELLATIONS, DEEP_SKY_OBJECTS } from '../data/constellations';
import {
  azimuthToCardinalKo,
  computeFixedObjectRiseSet,
  computeSolarSystemBodies,
  equatorialToHorizontalFast,
  getLocalSiderealTimeHours,
} from '../engine/astronomy';
import type { ObserverLocation, SelectableTarget } from '../types/celestial';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  date: Date;
  location: ObserverLocation;
  onStartGuide: (target: SelectableTarget, jumpImmediately: boolean) => void;
  gyroActive: boolean;
}

type FilterTab = 'all' | 'constellation' | 'planet' | 'star' | 'dso';

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  date,
  location,
  onStartGuide,
  gyroActive,
}) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [onlyVisible, setOnlyVisible] = useState(false);

  const allItems = useMemo<SelectableTarget[]>(() => {
    if (!open) return [];
    const lst = getLocalSiderealTimeHours(date, location.lon);
    const yrs = (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400 * 1000);
    const bodies = computeSolarSystemBodies(date, location, true);

    const planetItems: SelectableTarget[] = bodies.map((b) => ({
      id: b.id,
      category: b.category,
      nameKo: b.nameKo,
      nameSub: `${b.nameEn} · 태양계`,
      ra: b.ra,
      dec: b.dec,
      az: b.az,
      alt: b.alt,
      mag: b.mag,
      description: b.description,
      illumination: b.illumination,
      riseTime: b.riseTime,
      setTime: b.setTime,
    }));

    const conItems: SelectableTarget[] = CONSTELLATIONS.map((c) => {
      const hor = equatorialToHorizontalFast(c.centerRa, c.centerDec, lst, location.lat, yrs, true);
      const rs = computeFixedObjectRiseSet(c.centerRa, c.centerDec, date, location);
      return {
        id: c.id,
        category: 'constellation',
        nameKo: c.nameKo,
        nameSub: `${c.nameLatin} · ${c.season}`,
        ra: c.centerRa,
        dec: c.centerDec,
        az: hor.az,
        alt: hor.alt,
        description: c.summary,
        mythology: c.mythology,
        season: c.season,
        riseTime: rs.riseTime,
        setTime: rs.setTime,
      };
    });

    const starItems: SelectableTarget[] = NAMED_STARS.filter((s) => s.mag <= 2.5).map((s) => {
      const hor = equatorialToHorizontalFast(s.ra, s.dec, lst, location.lat, yrs, true);
      const rs = computeFixedObjectRiseSet(s.ra, s.dec, date, location);
      return {
        id: s.id,
        category: 'star',
        nameKo: s.nameKo,
        nameSub: `${s.nameEn} · ${s.mag.toFixed(2)}등급`,
        ra: s.ra,
        dec: s.dec,
        az: hor.az,
        alt: hor.alt,
        mag: s.mag,
        distanceLabel: s.distanceLy ? `${s.distanceLy} 광년` : undefined,
        description: s.description || `겉보기 등급 ${s.mag}등급의 밝은 별입니다.`,
        riseTime: rs.riseTime,
        setTime: rs.setTime,
      };
    });

    const dsoItems: SelectableTarget[] = DEEP_SKY_OBJECTS.map((d) => {
      const hor = equatorialToHorizontalFast(d.ra, d.dec, lst, location.lat, yrs, true);
      const rs = computeFixedObjectRiseSet(d.ra, d.dec, date, location);
      return {
        id: d.id,
        category: 'dso',
        nameKo: `${d.nameKo} (${d.messier})`,
        nameSub: `${d.nameEn} · ${d.type}`,
        ra: d.ra,
        dec: d.dec,
        az: hor.az,
        alt: hor.alt,
        mag: d.mag,
        distanceLabel: d.distanceLy,
        description: d.description,
        riseTime: rs.riseTime,
        setTime: rs.setTime,
      };
    });

    return [...planetItems, ...conItems, ...starItems, ...dsoItems];
  }, [open, date, location]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (tab === 'constellation' && item.category !== 'constellation') return false;
      if (tab === 'planet' && item.category !== 'planet' && item.category !== 'moon' && item.category !== 'sun')
        return false;
      if (tab === 'star' && item.category !== 'star') return false;
      if (tab === 'dso' && item.category !== 'dso') return false;
      if (onlyVisible && item.alt <= 0) return false;
      if (!q) return true;
      return (
        item.nameKo.toLowerCase().includes(q) ||
        item.nameSub.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [allItems, query, tab, onlyVisible]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Search size={18} />
            <h3>천체 검색 및 AR 길찾기</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="별자리, 행성, 별 이름 검색 (예: 오리온, 북두칠성, 목성, 시리우스)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button className="clear-btn" onClick={() => setQuery('')}>
              지우기
            </button>
          )}
        </div>

        <div className="filter-row">
          <div className="chip-group">
            {(
              [
                ['all', '전체'],
                ['constellation', '별자리'],
                ['planet', '달·행성'],
                ['star', '주요 별'],
                ['dso', '성운·은하'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                className={`chip ${tab === key ? 'active' : ''}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="toggle-inline">
            <input
              type="checkbox"
              checked={onlyVisible}
              onChange={(e) => setOnlyVisible(e.target.checked)}
            />
            <span>현재 떠 있는 천체만</span>
          </label>
        </div>

        <div className="search-results">
          {filtered.length === 0 ? (
            <div className="empty-hint">일치하는 천체가 없습니다.</div>
          ) : (
            filtered.map((item) => {
              const above = item.alt > 0;
              return (
                <div key={`${item.category}_${item.id}`} className="search-item">
                  <div className="search-item-info">
                    <div className="search-item-title">
                      <span className="cat-badge">
                        {item.category === 'constellation' ? (
                          <Sparkles size={13} />
                        ) : (
                          <Star size={13} />
                        )}
                      </span>
                      <strong>{item.nameKo}</strong>
                      <span className={`alt-pill ${above ? 'up' : 'down'}`}>
                        {above
                          ? `${azimuthToCardinalKo(item.az)} · 고도 ${Math.round(item.alt)}°`
                          : `지평선 아래 (${Math.round(item.alt)}°)`}
                      </span>
                    </div>
                    <div className="search-item-sub">{item.nameSub}</div>
                  </div>
                  <div className="search-item-actions">
                    <button
                      className="action-pill primary"
                      onClick={() => {
                        onStartGuide(item, false);
                        onClose();
                      }}
                      title="현재 방향에서 화살표로 위치 안내"
                    >
                      <Compass size={14} />
                      AR 안내
                    </button>
                    {!gyroActive && (
                      <button
                        className="action-pill"
                        onClick={() => {
                          onStartGuide(item, true);
                          onClose();
                        }}
                        title="즉시 해당 천체로 시선 이동"
                      >
                        <Eye size={14} />
                        바로 보기
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
