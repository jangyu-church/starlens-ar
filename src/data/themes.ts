import type { AppThemeId } from '../types/celestial';

export interface ThemeCanvasPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  constellationLine: string;
  constellationLineHighlight: string;
  constellationLabel: string;
  constellationLabelHighlight: string;
  artFill: string;
  artFillHighlight: string;
  artStroke: string;
  milkyWayInner: string;
  milkyWayMid: string;
  ecliptic: string;
  horizon: string;
  cardinalBorder: string;
  cardinalText: string;
  guideArrow: string;
  guideArrowGlow: string;
  selectedRing: string;
  photoLine: string;
  photoLabel: string;
  photoStarRing: string;
}

export interface AppThemeMeta {
  id: AppThemeId;
  nameKo: string;
  subtitle: string;
  badge: '다크' | '투톤' | '라이트';
  swatches: [string, string, string];
  themeColorMeta: string;
  canvas: ThemeCanvasPalette;
}

export const APP_THEMES: AppThemeMeta[] = [
  {
    id: 'midnight-observatory',
    nameKo: '미드나잇 천문대',
    subtitle: '딥 네이비 밤하늘 · 시안 별빛 · 글래스 (기본)',
    badge: '다크',
    swatches: ['#040816', '#101c38', '#38bdf8'],
    themeColorMeta: '#040816',
    canvas: {
      skyTop: '#030613',
      skyMid: '#070d24',
      skyBottom: '#0d1836',
      constellationLine: 'rgba(110, 178, 255, 0.50)',
      constellationLineHighlight: 'rgba(125, 215, 255, 0.95)',
      constellationLabel: 'rgba(168, 210, 255, 0.84)',
      constellationLabelHighlight: '#9ee6ff',
      artFill: 'rgba(86, 148, 255, 0.075)',
      artFillHighlight: 'rgba(96, 175, 255, 0.16)',
      artStroke: 'rgba(130, 185, 255, 0.20)',
      milkyWayInner: 'rgba(165, 195, 255, ALPHA)',
      milkyWayMid: 'rgba(120, 152, 235, ALPHA)',
      ecliptic: 'rgba(255, 206, 92, 0.34)',
      horizon: 'rgba(94, 210, 185, 0.48)',
      cardinalBorder: 'rgba(110, 220, 200, 0.55)',
      cardinalText: '#b8f4e8',
      guideArrow: '#38bdf8',
      guideArrowGlow: 'rgba(56, 189, 248, 0.8)',
      selectedRing: '#5ce1e6',
      photoLine: 'rgba(96, 195, 255, 0.85)',
      photoLabel: '#a8e6ff',
      photoStarRing: '#fde68a',
    },
  },
  {
    id: 'antique-atlas',
    nameKo: '고전 천구의 · 앤틱 골드',
    subtitle: '옥스퍼드 네이비 · 양피지 카드 · 황동 골드',
    badge: '투톤',
    swatches: ['#0e1b30', '#ece3d0', '#c89228'],
    themeColorMeta: '#0e1b30',
    canvas: {
      skyTop: '#081121',
      skyMid: '#0f1e36',
      skyBottom: '#182c4a',
      constellationLine: 'rgba(226, 185, 95, 0.52)',
      constellationLineHighlight: 'rgba(255, 218, 128, 0.96)',
      constellationLabel: 'rgba(244, 221, 168, 0.88)',
      constellationLabelHighlight: '#ffe599',
      artFill: 'rgba(212, 168, 83, 0.08)',
      artFillHighlight: 'rgba(234, 188, 96, 0.18)',
      artStroke: 'rgba(226, 185, 95, 0.24)',
      milkyWayInner: 'rgba(235, 214, 175, ALPHA)',
      milkyWayMid: 'rgba(170, 155, 130, ALPHA)',
      ecliptic: 'rgba(232, 118, 96, 0.44)',
      horizon: 'rgba(224, 184, 104, 0.50)',
      cardinalBorder: 'rgba(224, 184, 104, 0.62)',
      cardinalText: '#f6dfa4',
      guideArrow: '#f5be41',
      guideArrowGlow: 'rgba(245, 190, 65, 0.8)',
      selectedRing: '#ffd166',
      photoLine: 'rgba(235, 195, 102, 0.88)',
      photoLabel: '#fde6a2',
      photoStarRing: '#f8b4a0',
    },
  },
  {
    id: 'kodak-vintage',
    nameKo: '코닥 골드 · 빈티지 필름',
    subtitle: '필름 블랙 · 코닥 옐로우 골드 · 레드',
    badge: '다크',
    swatches: ['#12100d', '#211c16', '#ffb800'],
    themeColorMeta: '#12100d',
    canvas: {
      skyTop: '#090806',
      skyMid: '#13100c',
      skyBottom: '#211a13',
      constellationLine: 'rgba(255, 196, 61, 0.52)',
      constellationLineHighlight: 'rgba(255, 214, 92, 0.96)',
      constellationLabel: 'rgba(255, 224, 145, 0.88)',
      constellationLabelHighlight: '#ffdf78',
      artFill: 'rgba(255, 184, 0, 0.075)',
      artFillHighlight: 'rgba(255, 184, 0, 0.16)',
      artStroke: 'rgba(255, 184, 0, 0.24)',
      milkyWayInner: 'rgba(255, 215, 165, ALPHA)',
      milkyWayMid: 'rgba(195, 145, 95, ALPHA)',
      ecliptic: 'rgba(235, 75, 48, 0.46)',
      horizon: 'rgba(255, 184, 0, 0.48)',
      cardinalBorder: 'rgba(255, 184, 0, 0.62)',
      cardinalText: '#ffe082',
      guideArrow: '#ffb800',
      guideArrowGlow: 'rgba(255, 184, 0, 0.85)',
      selectedRing: '#ff6b4a',
      photoLine: 'rgba(255, 194, 52, 0.88)',
      photoLabel: '#ffe28a',
      photoStarRing: '#ff7052',
    },
  },
  {
    id: 'aurora-forest',
    nameKo: '딥 포레스트 · 오로라 민트',
    subtitle: '침엽수림 다크 · 북극 오로라 민트 · 라임',
    badge: '다크',
    swatches: ['#061812', '#103024', '#34d399'],
    themeColorMeta: '#061812',
    canvas: {
      skyTop: '#030e0a',
      skyMid: '#071b14',
      skyBottom: '#0e2d22',
      constellationLine: 'rgba(74, 222, 178, 0.50)',
      constellationLineHighlight: 'rgba(110, 247, 204, 0.96)',
      constellationLabel: 'rgba(167, 243, 208, 0.88)',
      constellationLabelHighlight: '#b9fceb',
      artFill: 'rgba(52, 211, 153, 0.08)',
      artFillHighlight: 'rgba(52, 211, 153, 0.17)',
      artStroke: 'rgba(110, 231, 183, 0.24)',
      milkyWayInner: 'rgba(130, 235, 195, ALPHA)',
      milkyWayMid: 'rgba(72, 185, 150, ALPHA)',
      ecliptic: 'rgba(228, 238, 138, 0.42)',
      horizon: 'rgba(52, 211, 153, 0.52)',
      cardinalBorder: 'rgba(110, 231, 183, 0.60)',
      cardinalText: '#a7f3d0',
      guideArrow: '#34d399',
      guideArrowGlow: 'rgba(52, 211, 153, 0.85)',
      selectedRing: '#bef264',
      photoLine: 'rgba(74, 222, 178, 0.88)',
      photoLabel: '#a7f3d0',
      photoStarRing: '#d9f99d',
    },
  },
  {
    id: 'pastel-dawn',
    nameKo: '소프트 파스텔 · 새벽 노을',
    subtitle: '포근한 크림 라이트 · 라벤더·스카이 · 3D 버튼',
    badge: '라이트',
    swatches: ['#f4f5fb', '#ffffff', '#5b6ef5'],
    themeColorMeta: '#f4f5fb',
    canvas: {
      skyTop: '#0f1636',
      skyMid: '#1d2759',
      skyBottom: '#353e7a',
      constellationLine: 'rgba(165, 195, 255, 0.58)',
      constellationLineHighlight: 'rgba(255, 224, 138, 0.96)',
      constellationLabel: 'rgba(218, 228, 255, 0.90)',
      constellationLabelHighlight: '#ffe08a',
      artFill: 'rgba(165, 180, 252, 0.10)',
      artFillHighlight: 'rgba(255, 224, 138, 0.18)',
      artStroke: 'rgba(196, 181, 253, 0.28)',
      milkyWayInner: 'rgba(205, 195, 255, ALPHA)',
      milkyWayMid: 'rgba(155, 170, 245, ALPHA)',
      ecliptic: 'rgba(255, 209, 102, 0.48)',
      horizon: 'rgba(147, 224, 210, 0.58)',
      cardinalBorder: 'rgba(165, 220, 255, 0.65)',
      cardinalText: '#dff6ff',
      guideArrow: '#ffd166',
      guideArrowGlow: 'rgba(255, 209, 102, 0.85)',
      selectedRing: '#ff8fab',
      photoLine: 'rgba(165, 195, 255, 0.90)',
      photoLabel: '#e0e7ff',
      photoStarRing: '#ffd166',
    },
  },
  {
    id: 'velvet-nebula',
    nameKo: '로즈 와인 · 벨벳 성운',
    subtitle: '딥 버건디 성운 · 로즈 골드 · 샴페인',
    badge: '다크',
    swatches: ['#170914', '#2a1222', '#f472b6'],
    themeColorMeta: '#170914',
    canvas: {
      skyTop: '#0d040b',
      skyMid: '#1b0917',
      skyBottom: '#2d1125',
      constellationLine: 'rgba(244, 134, 190, 0.52)',
      constellationLineHighlight: 'rgba(253, 186, 220, 0.96)',
      constellationLabel: 'rgba(251, 207, 232, 0.88)',
      constellationLabelHighlight: '#fde68a',
      artFill: 'rgba(244, 114, 182, 0.08)',
      artFillHighlight: 'rgba(244, 114, 182, 0.18)',
      artStroke: 'rgba(249, 168, 212, 0.25)',
      milkyWayInner: 'rgba(245, 170, 210, ALPHA)',
      milkyWayMid: 'rgba(175, 105, 165, ALPHA)',
      ecliptic: 'rgba(251, 191, 36, 0.44)',
      horizon: 'rgba(244, 114, 182, 0.50)',
      cardinalBorder: 'rgba(249, 168, 212, 0.62)',
      cardinalText: '#fbcfe8',
      guideArrow: '#f472b6',
      guideArrowGlow: 'rgba(244, 114, 182, 0.85)',
      selectedRing: '#fbbf24',
      photoLine: 'rgba(244, 140, 195, 0.88)',
      photoLabel: '#fbcfe8',
      photoStarRing: '#fde68a',
    },
  },
];

export const THEME_BY_ID: Record<AppThemeId, AppThemeMeta> = Object.fromEntries(
  APP_THEMES.map((t) => [t.id, t])
) as Record<AppThemeId, AppThemeMeta>;

export function getThemeById(id?: string): AppThemeMeta {
  if (id && id in THEME_BY_ID) {
    return THEME_BY_ID[id as AppThemeId];
  }
  return THEME_BY_ID['midnight-observatory'];
}
