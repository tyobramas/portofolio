export interface KeyItem {
  id: string;
  char: string;
  /** Teks link yang dibaca screen reader & Google */
  label: string;
  targetId: string;
  /** Matte PBT top face color */
  topColor: string;
  /** Slightly deeper PBT lower skirt color */
  frontColor: string;
  /** Double-shot legend ink color */
  textColor: string;
  pitch: number;
  hasBump?: boolean;
  isEnter?: boolean;
}

/**
 * Custom Enthusiast PBT Mechanical Colorway (GMK Botanical × Retro Cream × Terracotta)
 * Harmonizes directly with Warm Ivory (#FAF8F4), Deep Forest Emerald (#065F46), and Terracotta Accent.
 */
const PBT_FOREST = { topColor: '#136B4E', frontColor: '#0C4C37', textColor: '#FAF6EE' };
const PBT_CREAM = { topColor: '#F4EFE3', frontColor: '#DFD7C6', textColor: '#1C221F' };
const PBT_MIST = { topColor: '#D6E4DF', frontColor: '#BCCFC8', textColor: '#17342B' };
const PBT_TERRACOTTA = { topColor: '#DE6A38', frontColor: '#BA4E21', textColor: '#FFF9F2' };

export const ROW_1_KEYS: KeyItem[] = [
  { id: 'B', char: 'B', label: 'Projects', targetId: '#projects', ...PBT_FOREST, pitch: 0.95 },
  { id: 'R', char: 'R', label: 'About me', targetId: '#about', ...PBT_CREAM, pitch: 1.0 },
  { id: 'A1', char: 'A', label: 'Skills', targetId: '#expertise', ...PBT_CREAM, pitch: 1.05, hasBump: true },
  { id: 'M', char: 'M', label: 'Services', targetId: '#services', ...PBT_MIST, pitch: 1.1 },
];

export const ROW_2_KEYS: KeyItem[] = [
  { id: 'A2', char: 'A', label: 'Explore', targetId: '#projects', ...PBT_MIST, pitch: 1.02 },
  { id: 'S', char: 'S', label: 'Focus', targetId: '#about', ...PBT_CREAM, pitch: 1.08 },
  { id: 'T', char: 'T', label: 'Expertise', targetId: '#expertise', ...PBT_CREAM, pitch: 1.12, hasBump: true },
  { id: 'Y', char: 'Y', label: 'Certificates', targetId: '#certificates', ...PBT_CREAM, pitch: 1.15 },
  { id: 'O', char: 'O', label: 'Say hello', targetId: '#contact', ...PBT_FOREST, pitch: 1.2 },
];

export const ENTER_KEY: KeyItem = {
  id: 'ENTER',
  char: '↵',
  label: "Let's talk",
  targetId: '#contact',
  ...PBT_TERRACOTTA,
  pitch: 0.85,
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
};
