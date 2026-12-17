export interface KeyItem {
  id: string;
  char: string;
  /** Teks link yang dibaca screen reader & Google */
  label: string;
  /** Target CSS selector (#section) or route path (/studio) */
  targetId: string;
  /** Optional SPA route destination instead of in-page scroll */
  route?: string;
  /** Matte PBT top face color */
  topColor: string;
  /** Slightly deeper PBT lower skirt color */
  frontColor: string;
  /** Double-shot legend ink color */
  textColor: string;
  /** Width in mechanical keycap units (1u default) */
  widthU?: number;
  pitch: number;
  hasBump?: boolean;
  isEnter?: boolean;
  isModifier?: boolean;
}

/**
 * Authentic GMK-Style Enthusiast Mechanical Color Blocking:
 * - Uniform Warm Retro Cream PBT for all alpha letters (BRAMAS / TYO) so the name reads effortlessly
 * - Botanical Forest Green PBT for the left programmer modifier key (`>_`)
 * - Iconic Burnt Terracotta Orange PBT for the Big-Ass L-Shaped Enter key (`↵`)
 */
const PBT_FOREST = { topColor: '#136B4E', frontColor: '#0C4C37', textColor: '#FAF6EE' };
const PBT_CREAM = { topColor: '#F4EFE3', frontColor: '#DFD7C6', textColor: '#1C221F' };
const PBT_TERRACOTTA = { topColor: '#DE6A38', frontColor: '#BA4E21', textColor: '#FFF9F2' };

export const ROW_1_KEYS: KeyItem[] = [
  { id: 'B', char: 'B', label: 'Projects', targetId: '#projects', ...PBT_CREAM, pitch: 0.94 },
  { id: 'R', char: 'R', label: 'About me', targetId: '#about', ...PBT_CREAM, pitch: 0.98 },
  { id: 'A1', char: 'A', label: 'Skills', targetId: '#expertise', ...PBT_CREAM, pitch: 1.02, hasBump: true },
  { id: 'M', char: 'M', label: 'Services', targetId: '#services', ...PBT_CREAM, pitch: 1.06 },
  { id: 'A2', char: 'A', label: 'Experience', targetId: '#career', ...PBT_CREAM, pitch: 1.1 },
  { id: 'S', char: 'S', label: 'BramKoes Studio', targetId: '/studio', route: '/studio', ...PBT_CREAM, pitch: 1.14 },
];

export const ROW_2_KEYS: KeyItem[] = [
  {
    id: 'CMD',
    char: '>_',
    label: 'Workstation',
    targetId: '#projects',
    ...PBT_FOREST,
    widthU: 1.85,
    pitch: 0.88,
    isModifier: true,
  },
  { id: 'T', char: 'T', label: 'Tech Stack', targetId: '#expertise', ...PBT_CREAM, pitch: 1.08, hasBump: true },
  { id: 'Y', char: 'Y', label: 'Certificates', targetId: '#certificates', ...PBT_CREAM, pitch: 1.16 },
  { id: 'O', char: 'O', label: 'Say hello', targetId: '#contact', ...PBT_CREAM, pitch: 1.22 },
];

export const ENTER_KEY: KeyItem = {
  id: 'ENTER',
  char: '↵',
  label: "Let's talk",
  targetId: '#contact',
  ...PBT_TERRACOTTA,
  pitch: 0.84,
  isEnter: true,
};

export const ALL_KEYS: KeyItem[] = [...ROW_1_KEYS, ...ROW_2_KEYS, ENTER_KEY];

export const KEY_BY_ID: Record<string, KeyItem> = Object.fromEntries(
  ALL_KEYS.map((k) => [k.id, k]),
);

export const SEQUENCE_IDS = ['B', 'R', 'A1', 'M', 'A2', 'S', 'T', 'Y', 'O', 'ENTER'];

/** Huruf A ditangani terpisah (bergantian A1 / A2) */
export const LETTER_TO_ID: Record<string, string> = {
  b: 'B',
  r: 'R',
  m: 'M',
  s: 'S',
  t: 'T',
  y: 'Y',
  o: 'O',
  '/': 'CMD',
};
