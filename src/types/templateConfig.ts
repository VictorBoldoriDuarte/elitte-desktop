// Todas as coordenadas estão em pixels do canvas de renderização (1122×794)

export interface FrontTextConfig {
  introY: number;
  introFontSize: number;
  introColor: string;
  introFontFamily: string;
  introFontStyle: 'normal' | 'italic';

  nameY: number;
  nameFontSize: number;
  nameColor: string;
  nameFontFamily: string;

  bodyY: number;
  bodyFontSize: number;
  bodyColor: string;
  bodyMarginX: number;
  bodyLineHeight: number;

  locationY: number;
  locationFontSize: number;
  locationColor: string;
  locationFontFamily: string;
}

export interface BackTextConfig {
  contentsLeftX: number;
  contentsRightX: number;
  contentsTopY: number;
  fontSize: number;
  lineHeightRatio: number;
  contentsColor: string;
  workloadY: number;       // posição central vertical
  workloadFontSize: number;
  workloadColor: string;
}

export const FONT_OPTIONS = [
  { label: 'Cinzel (Títulos)',           value: "'Cinzel', Georgia, serif" },
  { label: 'IM Fell English (Itálico)',  value: "'IM Fell English', Georgia, serif" },
  { label: 'Cormorant Garamond',         value: "'Cormorant Garamond', Georgia, serif" },
  { label: 'Georgia',                    value: 'Georgia, serif' },
  { label: 'Times New Roman',            value: '"Times New Roman", Times, serif' },
];

// ─── Defaults (derivados dos valores hardcoded nos templates existentes) ───────

export const DEFAULT_FRONT: FrontTextConfig = {
  introY: 272,  introFontSize: 19,  introColor: '#2a2a2a',
  introFontFamily: "'IM Fell English', Georgia, serif",  introFontStyle: 'italic',
  nameY: 311,   nameFontSize: 34,   nameColor: '#8B0000',
  nameFontFamily: "'Cinzel', Georgia, serif",
  bodyY: 380,   bodyFontSize: 22,   bodyColor: '#111111',
  bodyMarginX: 208,  bodyLineHeight: 1.55,
  locationY: 543, locationFontSize: 24, locationColor: '#8B0000',
  locationFontFamily: "'Cinzel', Georgia, serif",
};

export const DEFAULT_BACK_OFICIAL: BackTextConfig = {
  contentsLeftX: 206, contentsRightX: 640, contentsTopY: 333,
  fontSize: 24, lineHeightRatio: 1.8, contentsColor: '#111111',
  workloadY: 647, workloadFontSize: 26, workloadColor: '#8B0000',
};

export const DEFAULT_BACK_BASICO01: BackTextConfig = {
  contentsLeftX: 147, contentsRightX: 613, contentsTopY: 285,
  fontSize: 18, lineHeightRatio: 1.9, contentsColor: '#111111',
  workloadY: 685, workloadFontSize: 20, workloadColor: '#B8860B',
};

export const DEFAULT_BACK_BASICO02: BackTextConfig = {
  contentsLeftX: 132, contentsRightX: 613, contentsTopY: 263,
  fontSize: 18, lineHeightRatio: 1.8, contentsColor: '#111111',
  workloadY: 686, workloadFontSize: 19, workloadColor: '#B8860B',
};

export const DEFAULT_BACK_CUSTOM: BackTextConfig = { ...DEFAULT_BACK_BASICO01 };
