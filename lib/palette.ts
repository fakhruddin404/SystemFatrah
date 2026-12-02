/**
 * The six brand colours, for the few places that need a literal value (browser theme colour,
 * tests). Styling uses the Tailwind tokens, which read the CSS variables in app/globals.css.
 * tests/unit/palette.test.ts keeps this file, globals.css and tailwind.config.ts in sync.
 */
export const PALETTE = {
  /** Midnight Navy: primary text, footer, dark bands. */
  midnight: '#06141B',
  /** Deep Slate: primary buttons, active states. */
  deep: '#11212D',
  /** Muted Slate: button hover, secondary dark accents. */
  dusk: '#253745',
  /** Steel Grey: secondary body text, muted icons. */
  steel: '#4A5C6A',
  /** Cool Silver: borders, subtle dividers, secondary badges. */
  silver: '#9BA8AB',
  /** Light Mist Grey: page background, light card surfaces. */
  mist: '#CCD0CF',
} as const;

/** Admin only: Delete actions and error alerts. Never used on the public storefront. */
export const ADMIN_DANGER = '#8F1D1D';

export type PaletteName = keyof typeof PALETTE;
