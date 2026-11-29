import { vars } from 'nativewind';
import type { ThemeName } from '@/store/patient';

/**
 * Two high-contrast themes:
 * - dark  (default) — deep charcoal #121212 for dark rescue cabs / night ops.
 * - light ("Sunlight") — pure white + black ink, saturated accents for glare.
 * Colors are "R G B" triplets consumed by Tailwind tokens (see tailwind.config.js).
 */
const palettes = {
  dark: {
    bg: '18 18 18',
    surface: '30 30 30',
    raised: '44 44 44',
    line: '70 70 70',
    ink: '242 242 236',
    muted: '176 176 170',
    als: '248 81 73',
    bls: '52 211 113',
    warn: '251 176 36',
    info: '96 196 255',
    'on-accent': '18 18 18',
  },
  light: {
    bg: '255 255 255',
    surface: '243 243 243',
    raised: '226 226 226',
    line: '140 140 140',
    ink: '0 0 0',
    muted: '60 60 60',
    als: '185 20 20',
    bls: '10 120 50',
    warn: '160 82 0',
    info: '0 90 160',
    'on-accent': '255 255 255',
  },
} as const;

const rgb = (triplet: string) => `rgb(${triplet.split(' ').join(', ')})`;

export function themeVars(name: ThemeName) {
  const p = palettes[name];
  return vars(Object.fromEntries(Object.entries(p).map(([k, v]) => [`--${k}`, v])));
}

/** Raw colors for APIs that can't take class names (navigation, StatusBar, placeholders). */
export function themeColors(name: ThemeName) {
  const p = palettes[name];
  return {
    bg: rgb(p.bg),
    surface: rgb(p.surface),
    raised: rgb(p.raised),
    line: rgb(p.line),
    ink: rgb(p.ink),
    muted: rgb(p.muted),
    als: rgb(p.als),
    bls: rgb(p.bls),
    warn: rgb(p.warn),
    info: rgb(p.info),
  };
}
