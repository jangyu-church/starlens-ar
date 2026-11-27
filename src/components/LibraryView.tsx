import React, { useMemo, useState } from 'react';
import {
  BookImage,
  Camera,
  Download,
  Edit3,
  Eye,
  Heart,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { SavedSkyCapture } from '../types/celestial';

interface LibraryViewProps {
  captures: SavedSkyCapture[];
  onUpdateCapture: (updated: SavedSkyCapture) => void;
  onDeleteCapture: (id: string) => void;
  onGoToArCamera: () => void;
  onGoToPhotoSolver: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  captures,
  onUpdateCapture,
  onDeleteCapture,
  onGoToArCamera,
  onGoToPhotoSolver,
}) => {
  const [sourceFilter, setSourceFilter] = useState<'all' | 'ar-camera' | 'photo-solver' | 'planetarium' | 'fav'>('all');
  const [constellationFilter, setConstellationFilter] = useState<string>('all');
  const [activeItem, setActiveItem] = useState<SavedSkyCapture | null>(null);
  const [showRawPhoto, setShowRawPhoto] = useState(false);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingNotes, setEditingNotes] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const allConstellationTags = useMemo(() => {
    const set = new Set<string>();
    for (const c of captures) {
      c.detectedConstellations.forEach((t) => set.add(t));
    }
    return Array.from(set);
  }, [captures]);

  const filtered = useMemo(() => {
    return captures.filter((item) => {
      if (sourceFilter === 'fav' && !item.favorite) return false;
      if (sourceFilter !== 'all' && sourceFilter !== 'fav' && item.source !== sourceFilter) return false;
      if (constellationFilter !== 'all' && !item.detectedConstellations.includes(constellationFilter))
        return false;
      return true;
    });
  }, [captures, sourceFilter, constellationFilter]);

  const openDetail = (item: SavedSkyCapture) => {
    setActiveItem(item);
    setShowRawPhoto(false);
    setEditingTitle(item.title);
    setEditingNotes(item.notes);
    setIsEditing(false);
  };

  const handleSaveNotes = () => {
    if (!activeItem) return;
    const updated: SavedSkyCapture = {
      ...activeItem,
      title: editingTitle.trim() || activeItem.title,
      notes: editingNotes,
    };
    onUpdateCapture(updated);
    setActiveItem(updated);
    setIsEditing(false);
  };

  const handleToggleFav = (item: SavedSkyCapture, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updated = { ...item, favorite: !item.favorite };
    onUpdateCapture(updated);
    if (activeItem?.id === item.id) {
      setActiveItem(updated);
    }
  };

  const handleDownload = (item: SavedSkyCapture) => {
    const a = document.createElement('a');
    a.href = showRawPhoto && item.rawImageDataUrl ? item.rawImageDataUrl : item.imageDataUrl;
    a.download = `${item.title.replace(/\s+/g, '_')}_${item.id.slice(0, 6)}.png`;
    a.click();
  };

  const handleShare = async (item: SavedSkyCapture) => {
    try {
      const res = await fetch(item.imageDataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'starlens-constellation.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: item.title,
          text: `${item.title} (${item.detectedConstellations.join(', ')})`,
          files: [file],
        });
      } else {
        handleDownload(item);
      }
    } catch {
      handleDownload(item);
    }
  };

  const sourceLabel = (s: SavedSkyCapture['source']) => {
    if (s === 'ar-camera') return 'AR 카메라 촬영';
    if (s === 'photo-solver') return '사진 별자리 판독';
    return '하늘 뷰 스냅샷';
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div className="section-hero">
          <div>
            <h2>나의 별자리 관측 라이브러리</h2>
            <p>
              카메라로 비춘 밤하늘 스냅샷과 사진 판독 결과물을 별자리 태그·관측 일지와 함께 나만의 천체 도감으로 기록하세요.
            </p>
          </div>
          <div className="stat-pill-box">
            <span>총 기록 <strong>{captures.length}장</strong></span>
            <span>발견 별자리 <strong>{allConstellationTags.length}개</strong></span>
          </div>
        </div>

        <div className="filter-row library-filters">
          <div className="chip-group wrap">
            {(
              [
                ['all', '전체 기록'],
                ['ar-camera', 'AR 카메라'],
                ['photo-solver', '사진 판독'],
                ['planetarium', '플라네타리움'],
                ['fav', '★ 즐겨찾기'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                className={`chip ${sourceFilter === k ? 'active' : ''}`}
                onClick={() => setSourceFilter(k)}
              >
                {label}
              </button>
            ))}
          </div>

          {allConstellationTags.length > 0 && (
            <select
              className="select-pill"
              value={constellationFilter}
              onChange={(e) => setConstellationFilter(e.target.value)}
            >
              <option value="all">모든 별자리 필터</option>
              {allConstellationTags.map((tag) => (
                <option key={tag} value={tag}>
                  ✦ {tag}
                </option>
              ))}
            </select>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-library-card">
            <BookImage size={42} className="empty-icon" />
            <h3>저장된 밤하늘 별자리 사진이 없습니다</h3>
            <p>
              실시간 하늘 카메라 화면의 하단 촬영 버튼을 누르거나, 밤하늘 사진을 업로드해 별자리를 판독한 뒤 라이브러리에 저장해 보세요!
            </p>
            <div className="empty-actions">
              <button className="btn-primary" onClick={onGoToArCamera}>
                <Camera size={16} /> 실시간 하늘 뷰로 이동
              </button>
              <button className="btn-secondary" onClick={onGoToPhotoSolver}>
                <Sparkles size={16} /> 사진 별자리 판독하기
              </button>
            </div>
          </div>
        ) : (
          <div className="library-grid">
            {filtered.map((item) => (
              <article key={item.id} className="capture-card" onClick={() => openDetail(item)}>
                <div className="capture-thumb-wrap">
                  <img src={item.imageDataUrl} alt={item.title} loading="lazy" />
                  <span className="source-badge">{sourceLabel(item.source)}</span>
                  <button
                    className={`fav-icon-btn ${item.favorite ? 'on' : ''}`}
                    onClick={(e) => handleToggleFav(item, e)}
                    aria-label="즐겨찾기"
                  >
                    <Heart size={15} fill={item.favorite ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="capture-card-body">
                  <h4>{item.title}</h4>
                  <div className="capture-meta">
                    {new Date(item.observedAt).toLocaleString('ko-KR', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · {item.locationLabel}
                  </div>
                  <div className="capture-tags">
                    {item.detectedConstellations.slice(0, 3).map((c) => (
                      <span key={c} className="mini-tag">
                        {c}
                      </span>
                    ))}
                    {item.detectedConstellations.length > 3 && (
                      <span className="mini-tag">+{item.detectedConstellations.length - 3}</span>
                    )}
                  </div>
                  {item.notes && <p className="capture-note-preview">{item.notes}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {activeItem && (
        <div className="modal-backdrop" onClick={() => setActiveItem(null)}>
          <div className="modal-panel capture-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="detail-kicker">{sourceLabel(activeItem.source)}</span>
                <h3>{activeItem.title}</h3>
              </div>
              <button className="icon-btn" onClick={() => setActiveItem(null)} aria-label="상세 창 닫기">
                <X size={18} />
              </button>
            </div>

            <div className="capture-viewer-stage">
              <img
                src={
                  showRawPhoto && activeItem.rawImageDataUrl
                    ? activeItem.rawImageDataUrl
                    : activeItem.imageDataUrl
                }
                alt={activeItem.title}
              />
              {activeItem.rawImageDataUrl && (
                <button
                  className="raw-toggle-btn"
                  onClick={() => setShowRawPhoto((v) => !v)}
                >
                  <Eye size={14} />
                  {showRawPhoto ? '별자리 오버레이 보기' : '원본 밤하늘 사진 보기'}
                </button>
              )}
            </div>

            <div className="capture-detail-body">
              <div className="tag-cloud">
                {activeItem.detectedConstellations.map((c) => (
                  <span key={c} className="constellation-tag">
                    ✦ {c}
                  </span>
                ))}
              </div>

              <div className="capture-meta-detail">
                관측 시각: {new Date(activeItem.observedAt).toLocaleString('ko-KR')} · 관측지:{' '}
                {activeItem.locationLabel}
              </div>

              {isEditing ? (
                <div className="edit-note-form">
                  <input
                    type="text"
                    className="text-field"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    placeholder="관측 사진 제목"
                  />
                  <textarea
                    rows={3}
                    className="text-field"
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    placeholder="오늘 밤 날씨, 함께 본 사람, 관측 소감 등을 기록해 보세요..."
                  />
                  <div className="edit-form-btns">
                    <button className="btn-primary" onClick={handleSaveNotes}>
                      저장
                    </button>
                    <button className="btn-secondary" onClick={() => setIsEditing(false)}>
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <div className="note-display-box">
                  <p>{activeItem.notes || '작성된 관측 메모가 없습니다. 메모 추가 버튼을 눌러 관측 기록을 남겨보세요.'}</p>
                  <button className="action-pill" onClick={() => setIsEditing(true)}>
                    <Edit3 size={13} /> 메모 편집
                  </button>
                </div>
              )}

              <div className="solver-action-buttons">
                <button className="btn-primary" onClick={() => handleShare(activeItem)}>
                  <Share2 size={15} /> 공유하기
                </button>
                <button className="btn-secondary" onClick={() => handleDownload(activeItem)}>
                  <Download size={15} /> PNG 저장
                </button>
                <button
                  className="btn-secondary danger"
                  onClick={() => {
                    onDeleteCapture(activeItem.id);
                    setActiveItem(null);
                  }}
                >
                  <Trash2 size={15} /> 삭제
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
