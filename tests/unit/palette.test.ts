// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import config from '../../tailwind.config';
import { ADMIN_DANGER, PALETTE } from '@/lib/palette';

const ROOT = path.join(__dirname, '..', '..');
const css = readFileSync(path.join(ROOT, 'app', 'globals.css'), 'utf8');

/** "6 20 27" -> "#06141B" */
function channelsToHex(channels: string): string {
  const [r, g, b] = channels.trim().split(/\s+/).map(Number);
  return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function cssVar(name: string): string {
  const match = new RegExp(`--color-${name}:\\s*([0-9 ]+);`).exec(css);
  if (!match) throw new Error(`--color-${name} not found in globals.css`);
  return channelsToHex(match[1]);
}

/** WCAG relative luminance and contrast ratio. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('palette', () => {
  it('is exactly the six specified colours', () => {
    expect(PALETTE).toEqual({
      midnight: '#06141B',
      deep: '#11212D',
      dusk: '#253745',
      steel: '#4A5C6A',
      silver: '#9BA8AB',
      mist: '#CCD0CF',
    });
  });

  it('is defined as CSS variables in globals.css with the same values', () => {
    for (const [name, hex] of Object.entries(PALETTE)) {
      expect(cssVar(name), name).toBe(hex);
    }
    expect(cssVar('danger')).toBe(ADMIN_DANGER);
  });

  it('is the only colour set exposed by tailwind.config.ts', () => {
    const colors = (config.theme?.extend?.colors ?? {}) as Record<string, string>;
    expect(Object.keys(colors).sort()).toEqual(
      ['danger', 'deep', 'dusk', 'midnight', 'mist', 'silver', 'steel'].sort()
    );
    for (const [name, value] of Object.entries(colors)) {
      expect(value, name).toBe(`rgb(var(--color-${name}) / <alpha-value>)`);
    }
  });

  it('uses the palette for the page background and text', () => {
    expect(css).toMatch(/body\s*\{[^}]*bg-mist[^}]*text-midnight/);
  });
});

describe('contrast (WCAG)', () => {
  const ratio = (fg: keyof typeof PALETTE, bg: keyof typeof PALETTE) => contrast(PALETTE[fg], PALETTE[bg]);

  it('primary text and buttons are comfortably readable (AAA, 7:1)', () => {
    expect(ratio('midnight', 'mist')).toBeGreaterThanOrEqual(7);
    expect(ratio('deep', 'mist')).toBeGreaterThanOrEqual(7);
    expect(ratio('mist', 'deep')).toBeGreaterThanOrEqual(7);
    expect(ratio('mist', 'midnight')).toBeGreaterThanOrEqual(7);
    expect(ratio('mist', 'dusk')).toBeGreaterThanOrEqual(7);
  });

  it('muted-on-dark and caption text meet AA (4.5:1)', () => {
    expect(ratio('silver', 'midnight')).toBeGreaterThanOrEqual(4.5);
    expect(ratio('silver', 'deep')).toBeGreaterThanOrEqual(4.5);
    expect(ratio('dusk', 'mist')).toBeGreaterThanOrEqual(4.5); // captions under 14px use dusk
    expect(contrast(ADMIN_DANGER, PALETTE.mist)).toBeGreaterThanOrEqual(4.5);
  });

  it('secondary text (steel on mist) is documented as just under AA for small text', () => {
    // The palette specifies steel for secondary body text. It is about 4.45:1 on mist, a hair
    // below 4.5:1, so body copy using it stays at 15px+ and small captions use dusk instead.
    const r = ratio('steel', 'mist');
    expect(r).toBeGreaterThan(4.4);
    expect(r).toBeLessThan(4.6);
  });

  it('silver is only for borders and dividers on mist, never for text', () => {
    // Too faint for text (below 3:1); fine for decorative dividers.
    expect(ratio('silver', 'mist')).toBeLessThan(3);
  });
});

/** All TS/TSX under the given folders, excluding anything admin-related. */
function publicSources(): string[] {
  const roots = ['app', 'components', 'context', 'content', 'hooks', 'lib'];
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      const rel = path.relative(ROOT, full).split(path.sep).join('/');
      if (statSync(full).isDirectory()) {
        if (rel === 'app/admin' || rel === 'components/admin' || rel === 'lib/admin') continue;
        walk(full);
      } else if (/\.(ts|tsx)$/.test(name)) {
        out.push(rel);
      }
    }
  };
  roots.forEach((r) => walk(path.join(ROOT, r)));
  return out;
}

function adminSources(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(name)) out.push(path.relative(ROOT, full).split(path.sep).join('/'));
    }
  };
  ['app/admin', 'components/admin'].forEach((d) => walk(path.join(ROOT, d)));
  return out;
}

const UTILITIES = '(?:bg|text|border|divide|ring|outline|from|via|to|fill|stroke|accent|shadow|placeholder|decoration|caret)';
const OLD_TOKENS = new RegExp(`\\b${UTILITIES}-(?:sand|warm-white|ink|ink-soft|maroon|maroon-deep|gold|ready|ready-deep|line)\\b`);
const DEFAULT_PALETTE = new RegExp(
  `\\b${UTILITIES}-(?:white|black|gray|grey|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\\d{2,3})?\\b`
);
const ARBITRARY_HEX = /\[#[0-9a-fA-F]{3,8}\]/;
const HEX_LITERAL = /#[0-9a-fA-F]{6}\b/;
const DANGER = new RegExp(`${UTILITIES}-danger\\b`);

describe('public storefront stays inside the six-colour palette', () => {
  const files = publicSources();

  it('scans a meaningful number of files', () => {
    expect(files.length).toBeGreaterThan(40);
  });

  it('uses no retired colour tokens', () => {
    const offenders = files.filter((f) => OLD_TOKENS.test(readFileSync(path.join(ROOT, f), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('uses no default Tailwind palette colours (white, gray, red, green...)', () => {
    const offenders = files.filter((f) => DEFAULT_PALETTE.test(readFileSync(path.join(ROOT, f), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('uses no arbitrary hex colours in class names', () => {
    const offenders = files.filter((f) => ARBITRARY_HEX.test(readFileSync(path.join(ROOT, f), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('keeps literal hex values in lib/palette.ts only', () => {
    const offenders = files
      .filter((f) => f !== 'lib/palette.ts')
      .filter((f) => HEX_LITERAL.test(readFileSync(path.join(ROOT, f), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('never uses the admin-only danger colour', () => {
    const offenders = files.filter((f) => DANGER.test(readFileSync(path.join(ROOT, f), 'utf8')));
    expect(offenders).toEqual([]);
  });
});

describe('admin area', () => {
  const files = adminSources();

  it('uses no retired colour tokens or default Tailwind colours', () => {
    const offenders = files.filter((f) => {
      const text = readFileSync(path.join(ROOT, f), 'utf8');
      return OLD_TOKENS.test(text) || DEFAULT_PALETTE.test(text) || ARBITRARY_HEX.test(text);
    });
    expect(offenders).toEqual([]);
  });

  it('uses danger for Delete actions and error alerts', () => {
    const submit = readFileSync(path.join(ROOT, 'components/admin/SubmitButton.tsx'), 'utf8');
    expect(submit).toMatch(/danger:\s*'[^']*text-danger[^']*border-danger/);
    const field = readFileSync(path.join(ROOT, 'components/admin/Field.tsx'), 'utf8');
    expect(field).toMatch(/role="alert"[\s\S]*?text-danger/);
  });
});
