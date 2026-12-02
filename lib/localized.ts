export type Lang = 'en' | 'ms';

type MaybeText = string | null | undefined;

const isBlank = (value: MaybeText): boolean => value === null || value === undefined || value.trim() === '';

/**
 * Picks the text for the active language. When that language is blank (null, '' or only
 * whitespace) it falls back to the other language, and returns '' when both are blank.
 */
export function pickLocalized(en: MaybeText, ms: MaybeText, lang: Lang): string {
  const [primary, secondary] = lang === 'en' ? [en, ms] : [ms, en];
  if (!isBlank(primary)) return primary as string;
  if (!isBlank(secondary)) return secondary as string;
  return '';
}
