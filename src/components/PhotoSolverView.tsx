import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  Download,
  ImagePlus,
  RotateCw,
  Sliders,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { NAMED_STARS, STAR_BY_ID } from '../data/starCatalog';
import { CONSTELLATIONS, DEEP_SKY_OBJECTS } from '../data/constellations';
import { getThemeById } from '../data/themes';
import type { AppThemeId } from '../types/celestial';
import { formatDecDms, formatRaHms } from '../engine/astronomy';
import {
  SAMPLE_SKY_PRESETS,
  evaluateWcsSolution,
  generateRealisticTestSkyPhoto,
  projectEquatorialToPhoto,
  solveSkyPhoto,
  type PhotoSolveResult,
  type SampleSkyPreset,
  type SkyPhotoWCS,
} from '../engine/plateSolver';

interface PhotoSolverViewProps {
  astrometryApiKey: string;
  nightVisionRed: boolean;
  themeId: AppThemeId;
  onSaveToLibrary: (payload: {
    imageDataUrl: string;
    rawImageDataUrl: string;
    title: string;
    centerRa: number;
    centerDec: number;
    fovDeg: number;
    detectedConstellations: string[];
    detectedObjects: string[];
  }) => void;
  onJumpToSkyView: (raHours: number, decDeg: number) => void;
}

export const PhotoSolverView: React.FC<PhotoSolverViewProps> = ({
  astrometryApiKey,
  nightVisionRed,
  themeId,
  onSaveToLibrary,
  onJumpToSkyView,
}) => {
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [solving, setSolving] = useState(false);
  const [statusText, setStatusText] = useState<string>('');
  const [result, setResult] = useState<PhotoSolveResult | null>(null);
  const [wcs, setWcs] = useState<SkyPhotoWCS | null>(null);

  const [showOverlayLines, setShowOverlayLines] = useState(true);
  const [showOverlayLabels, setShowOverlayLabels] = useState(true);
  const [showDetectedDots, setShowDetectedDots] = useState(true);
  const [showManualTune, setShowManualTune] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runAnalysisOnDataUrl = useCallback(
    (dataUrl: string, file?: File) => {
      setRawImageUrl(dataUrl);
      setSolving(true);
      setStatusText('밤하늘 이미지를 불러오는 중...');
      const img = new Image();
      img.onload = async () => {
        setLoadedImg(img);
        const solved = await solveSkyPhoto(img, {
          file,
          astrometryApiKey,
          onProgress: (msg) => setStatusText(msg),
        });
        setResult(solved);
        setWcs(solved.wcs);
        setShowManualTune(!solved.solved);
        setSolving(false);
      };
      img.src = dataUrl;
    },
    [astrometryApiKey]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        runAnalysisOnDataUrl(reader.result, file);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = (preset: SampleSkyPreset) => {
    const url = generateRealisticTestSkyPhoto(preset, 1080, 810);
    runAnalysisOnDataUrl(url);
  };

  // Re-evaluate constellations whenever user manually fine-tunes WCS
  const activeEval = React.useMemo(() => {
    if (!loadedImg || !wcs || !result) return null;
    return evaluateWcsSolution(
      wcs,
      result.detectedStars,
      loadedImg.naturalWidth || loadedImg.width,
      loadedImg.naturalHeight || loadedImg.height
    );
  }, [loadedImg, wcs, result]);

  // Draw annotated constellation overlay on photo canvas
  const drawAnnotatedCanvas = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement,
      curWcs: SkyPhotoWCS,
      includeWatermark: boolean
    ) => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const scaleFactor = Math.max(1, w / 900);
      const themeCanvas = getThemeById(themeId).canvas;

      // 1. Detected star centroids circles
      if (showDetectedDots && result && !includeWatermark) {
        ctx.save();
        for (const det of result.detectedStars) {
          ctx.strokeStyle = nightVisionRed ? 'rgba(255, 100, 100, 0.55)' : themeCanvas.photoLine;
          ctx.lineWidth = 1.4 * scaleFactor;
          ctx.beginPath();
          ctx.arc(det.x, det.y, 8 * scaleFactor, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Constellation Lines & Korean Labels
      if (showOverlayLines) {
        ctx.save();
        ctx.strokeStyle = nightVisionRed ? 'rgba(255, 95, 95, 0.85)' : themeCanvas.photoLine;
        ctx.lineWidth = 2.2 * scaleFactor;
        for (const con of CONSTELLATIONS) {
          ctx.beginPath();
          for (const [idA, idB] of con.lines) {
            const sA = STAR_BY_ID[idA];
            const sB = STAR_BY_ID[idB];
            if (!sA || !sB) continue;
            const pA = projectEquatorialToPhoto(sA.ra, sA.dec, curWcs, w, h);
            const pB = projectEquatorialToPhoto(sB.ra, sB.dec, curWcs, w, h);
            if (!pA.visible || !pB.visible) continue;
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
          }
          ctx.stroke();

          if (showOverlayLabels) {
            const cp = projectEquatorialToPhoto(con.centerRa, con.centerDec, curWcs, w, h);
            if (cp.visible && cp.x > 30 && cp.x < w - 30 && cp.y > 30 && cp.y < h - 30) {
              ctx.font = `700 ${Math.round(16 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillStyle = 'rgba(4, 10, 26, 0.68)';
              const tw = ctx.measureText(con.nameKo).width;
              ctx.beginPath();
              ctx.roundRect(
                cp.x - tw * 0.5 - 10 * scaleFactor,
                cp.y - 14 * scaleFactor,
                tw + 20 * scaleFactor,
                26 * scaleFactor,
                13 * scaleFactor
              );
              ctx.fill();
              ctx.fillStyle = nightVisionRed ? '#ff9c9c' : themeCanvas.photoLabel;
              ctx.fillText(con.nameKo, cp.x, cp.y + 4 * scaleFactor);
            }
          }
        }
        ctx.restore();
      }

      // 3. Named Bright Stars & Deep Sky Objects Labels
      if (showOverlayLabels) {
        ctx.save();
        for (const star of NAMED_STARS) {
          if (star.mag > 2.35) continue;
          const p = projectEquatorialToPhoto(star.ra, star.dec, curWcs, w, h);
          if (!p.visible || p.x < 15 || p.x > w - 15 || p.y < 15 || p.y > h - 15) continue;

          ctx.strokeStyle = nightVisionRed ? '#ff8080' : themeCanvas.photoStarRing;
          ctx.lineWidth = 1.4 * scaleFactor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5.5 * scaleFactor, 0, Math.PI * 2);
          ctx.stroke();

          ctx.font = `600 ${Math.round(12.5 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = 'left';
          ctx.fillStyle = nightVisionRed ? '#ffd0d0' : '#fff7d6';
          ctx.fillText(star.nameKo.split(' ')[0], p.x + 9 * scaleFactor, p.y + 4 * scaleFactor);
        }

        for (const dso of DEEP_SKY_OBJECTS) {
          const p = projectEquatorialToPhoto(dso.ra, dso.dec, curWcs, w, h);
          if (!p.visible || p.x < 15 || p.x > w - 15 || p.y < 15 || p.y > h - 15) continue;
          ctx.strokeStyle = nightVisionRed ? '#ff9494' : '#d8b4fe';
          ctx.setLineDash([4 * scaleFactor, 3 * scaleFactor]);
          ctx.lineWidth = 1.5 * scaleFactor;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 12 * scaleFactor, 7 * scaleFactor, 0.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = `500 ${Math.round(11.5 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
          ctx.fillStyle = nightVisionRed ? '#ffb8b8' : '#e9d5ff';
          ctx.fillText(`${dso.messier} ${dso.nameKo.split(' ')[0]}`, p.x + 14 * scaleFactor, p.y + 4 * scaleFactor);
        }
        ctx.restore();
      }

      if (includeWatermark) {
        const pad = 18 * scaleFactor;
        const boxH = 58 * scaleFactor;
        ctx.fillStyle = 'rgba(5, 11, 26, 0.80)';
        ctx.beginPath();
        ctx.roundRect(pad, h - boxH - pad, w - pad * 2, boxH, 12 * scaleFactor);
        ctx.fill();
        ctx.fillStyle = '#e8f3ff';
        ctx.font = `700 ${Math.round(14 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
        const cons = activeEval?.detectedConstellations.slice(0, 4).join(' · ') || '밤하늘 별자리 분석';
        ctx.fillText(`✦ StarLens 사진 판독  |  ${cons}`, pad + 16 * scaleFactor, h - boxH - pad + 24 * scaleFactor);
        ctx.fillStyle = 'rgba(175, 208, 255, 0.86)';
        ctx.font = `500 ${Math.round(12 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
        ctx.fillText(
          `중심 적경 ${formatRaHms(curWcs.centerRa)} · 적위 ${formatDecDms(curWcs.centerDec)} · 화각 ${Math.round(curWcs.fovDeg)}°`,
          pad + 16 * scaleFactor,
          h - boxH - pad + 44 * scaleFactor
        );
      }
    },
    [activeEval, nightVisionRed, result, showDetectedDots, showOverlayLabels, showOverlayLines, themeId]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg || !wcs) return;
    const w = loadedImg.naturalWidth || loadedImg.width;
    const h = loadedImg.naturalHeight || loadedImg.height;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawAnnotatedCanvas(ctx, loadedImg, wcs, false);
    }
  }, [drawAnnotatedCanvas, loadedImg, wcs]);

  const handleSaveAnnotated = () => {
    if (!loadedImg || !wcs || !rawImageUrl) return;
    const off = document.createElement('canvas');
    off.width = loadedImg.naturalWidth || loadedImg.width;
    off.height = loadedImg.naturalHeight || loadedImg.height;
    const ctx = off.getContext('2d');
    if (!ctx) return;
    drawAnnotatedCanvas(ctx, loadedImg, wcs, true);
    const cons = activeEval?.detectedConstellations ?? [];
    const objs = (activeEval?.matchedStars ?? []).slice(0, 6).map((m) => m.star.nameKo.split(' ')[0]);

    onSaveToLibrary({
      imageDataUrl: off.toDataURL('image/png'),
      rawImageDataUrl: rawImageUrl,
      title: cons.length > 0 ? `${cons[0]} 밤하늘 사진 판독` : '밤하늘 별자리 사진 분석',
      centerRa: wcs.centerRa,
      centerDec: wcs.centerDec,
      fovDeg: Math.round(wcs.fovDeg),
      detectedConstellations: cons,
      detectedObjects: objs,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  const handleDownloadPng = () => {
    if (!loadedImg || !wcs) return;
    const off = document.createElement('canvas');
    off.width = loadedImg.naturalWidth || loadedImg.width;
    off.height = loadedImg.naturalHeight || loadedImg.height;
    const ctx = off.getContext('2d');
    if (!ctx) return;
    drawAnnotatedCanvas(ctx, loadedImg, wcs, true);
    const a = document.createElement('a');
    a.href = off.toDataURL('image/png');
    a.download = `starlens-solved-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div className="section-hero">
          <div>
            <h2>밤하늘 사진 별자리 판독기</h2>
            <p>
              직접 찍은 밤하늘 사진을 넣으면 별들의 기하학적 삼각형 비율(RANSAC Plate Solving)을 분석해 어떤 별자리인지 자동으로 찾아 그려줍니다.
            </p>
          </div>
          <div className="hero-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <button className="btn-primary" onClick={() => fileInputRef.current?.click()}>
              <ImagePlus size={17} /> 내 사진 불러오기
            </button>
          </div>
        </div>

        <div className="sample-preset-strip">
          <span className="strip-title">
            <Wand2 size={14} /> 바로 테스트해 볼 수 있는 무마킹 밤하늘 샘플 사진:
          </span>
          <div className="sample-grid">
            {SAMPLE_SKY_PRESETS.map((p) => (
              <button key={p.id} className="sample-card" onClick={() => handleLoadSample(p)}>
                <strong>{p.label}</strong>
                <span>{p.subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        {solving && (
          <div className="solver-loading-box">
            <div className="spinner" />
            <p>{statusText}</p>
          </div>
        )}

        {!solving && loadedImg && wcs && result && (
          <div className="solver-workspace">
            <div className="solver-canvas-card">
              <canvas ref={canvasRef} className="solved-photo-canvas" />
              <div className="overlay-toolbar">
                <label className="chip-check">
                  <input
                    type="checkbox"
                    checked={showOverlayLines}
                    onChange={(e) => setShowOverlayLines(e.target.checked)}
                  />
                  별자리 선
                </label>
                <label className="chip-check">
                  <input
                    type="checkbox"
                    checked={showOverlayLabels}
                    onChange={(e) => setShowOverlayLabels(e.target.checked)}
                  />
                  별·별자리 이름
                </label>
                <label className="chip-check">
                  <input
                    type="checkbox"
                    checked={showDetectedDots}
                    onChange={(e) => setShowDetectedDots(e.target.checked)}
                  />
                  검출된 별 마커 ({result.detectedStars.length})
                </label>
                <button
                  className={`chip ${showManualTune ? 'active' : ''}`}
                  onClick={() => setShowManualTune((v) => !v)}
                >
                  <Sliders size={13} /> 위치 미세 보정
                </button>
              </div>
            </div>

            <div className="solver-info-card">
              <div className={`solve-status-banner ${result.solved ? 'ok' : 'warn'}`}>
                <CheckCircle2 size={18} />
                <div>
                  <strong>
                    {result.solved
                      ? `별자리 자동 판독 완료 (신뢰도 ${result.confidence}%)`
                      : '수동 보정 가능 모드'}
                  </strong>
                  <p>{result.message}</p>
                </div>
              </div>

              {result.exifSummary && <div className="exif-pill">📷 EXIF 정보: {result.exifSummary}</div>}

              {showManualTune && (
                <div className="manual-tune-box">
                  <h4>
                    <RotateCw size={14} /> 별자리 오버레이 미세 맞춤
                  </h4>
                  <div className="tune-grid">
                    <label>
                      <span>적경 (좌우 회전): {wcs.centerRa.toFixed(2)}h</span>
                      <input
                        type="range"
                        min={0}
                        max={23.95}
                        step={0.05}
                        value={wcs.centerRa}
                        onChange={(e) => setWcs({ ...wcs, centerRa: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      <span>적위 (상하 이동): {wcs.centerDec.toFixed(1)}°</span>
                      <input
                        type="range"
                        min={-88}
                        max={88}
                        step={0.5}
                        value={wcs.centerDec}
                        onChange={(e) => setWcs({ ...wcs, centerDec: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      <span>카메라 기울기 (회전): {Math.round(wcs.rollDeg)}°</span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={wcs.rollDeg}
                        onChange={(e) => setWcs({ ...wcs, rollDeg: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      <span>렌즈 화각 (FOV): {Math.round(wcs.fovDeg)}°</span>
                      <input
                        type="range"
                        min={18}
                        max={105}
                        step={1}
                        value={wcs.fovDeg}
                        onChange={(e) => setWcs({ ...wcs, fovDeg: Number(e.target.value) })}
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="detected-summary-section">
                <h4>
                  <Sparkles size={15} /> 사진 속에서 확인된 별자리 ({activeEval?.detectedConstellations.length ?? 0})
                </h4>
                <div className="tag-cloud">
                  {(activeEval?.detectedConstellations ?? []).length > 0 ? (
                    activeEval!.detectedConstellations.map((name) => (
                      <span key={name} className="constellation-tag">
                        ✦ {name}
                      </span>
                    ))
                  ) : (
                    <span className="muted-text">범위 내 주요 별자리 없음</span>
                  )}
                </div>
              </div>

              {activeEval && activeEval.matchedStars.length > 0 && (
                <div className="detected-summary-section">
                  <h4>식별된 주요 별 ({activeEval.matchedStars.length}개 매칭)</h4>
                  <div className="matched-star-list">
                    {activeEval.matchedStars.slice(0, 8).map((m) => (
                      <div key={m.star.id} className="matched-star-chip">
                        <strong>{m.star.nameKo}</strong>
                        <span>{m.star.mag.toFixed(1)}등급</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="solver-action-buttons">
                <button className="btn-primary" onClick={handleSaveAnnotated}>
                  <BookmarkPlus size={16} />
                  {savedToast ? '라이브러리에 저장됨!' : '별자리 라이브러리에 저장'}
                </button>
                <button className="btn-secondary" onClick={handleDownloadPng}>
                  <Download size={16} /> 이미지 다운로드
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => onJumpToSkyView(wcs.centerRa, wcs.centerDec)}
                >
                  <Sparkles size={16} /> 하늘 뷰에서 이 영역 보기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
