import { describe, it, expect, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { pickLocalized } from '@/lib/localized';
import LocalizedText from '@/components/LocalizedText';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';

afterEach(cleanup);

describe('pickLocalized', () => {
  it('returns the active language when it has text', () => {
    expect(pickLocalized('Hello', 'Helo', 'en')).toBe('Hello');
    expect(pickLocalized('Hello', 'Helo', 'ms')).toBe('Helo');
  });

  it('falls back to the other language when the active one is blank', () => {
    expect(pickLocalized('', 'Helo', 'en')).toBe('Helo');
    expect(pickLocalized(null, 'Helo', 'en')).toBe('Helo');
    expect(pickLocalized('   ', 'Helo', 'en')).toBe('Helo');
    expect(pickLocalized('Hello', undefined, 'ms')).toBe('Hello');
    expect(pickLocalized('Hello', '\n\t', 'ms')).toBe('Hello');
  });

  it('returns an empty string when both are blank', () => {
    expect(pickLocalized('', '', 'en')).toBe('');
    expect(pickLocalized(null, undefined, 'ms')).toBe('');
    expect(pickLocalized('  ', ' ', 'en')).toBe('');
  });

  it('never trims or rewrites the text it returns', () => {
    expect(pickLocalized('  padded  ', 'x', 'en')).toBe('  padded  ');
  });

  const text = fc.oneof(fc.constant(null), fc.constant(undefined), fc.constant(''), fc.constant('  '), fc.string());
  const lang = fc.constantFrom<'en' | 'ms'>('en', 'ms');

  it('always returns one of the inputs, or an empty string', () => {
    fc.assert(
      fc.property(text, text, lang, (en, ms, l) => {
        const out = pickLocalized(en, ms, l);
        expect(out === '' || out === en || out === ms).toBe(true);
      })
    );
  });

  it('prefers the active language whenever it is not blank', () => {
    fc.assert(
      fc.property(text, text, lang, (en, ms, l) => {
        const active = l === 'en' ? en : ms;
        if (active && active.trim() !== '') expect(pickLocalized(en, ms, l)).toBe(active);
      })
    );
  });

  it('is empty only when both languages are blank', () => {
    fc.assert(
      fc.property(text, text, lang, (en, ms, l) => {
        const blank = (v: string | null | undefined) => !v || v.trim() === '';
        expect(pickLocalized(en, ms, l) === '').toBe(blank(en) && blank(ms));
      })
    );
  });
});

function LangToggle() {
  const { toggle } = useLanguage();
  return <button onClick={toggle}>toggle-lang</button>;
}

describe('LocalizedText', () => {
  it('shows one description at a time and follows the language toggle', () => {
    render(
      <LanguageProvider>
        <LangToggle />
        <LocalizedText en="English text" ms="Teks Melayu" testId="desc" />
      </LanguageProvider>
    );
    expect(screen.getByTestId('desc').textContent).toBe('English text');
    expect(screen.queryByText('Teks Melayu')).toBeNull();

    fireEvent.click(screen.getByText('toggle-lang'));
    expect(screen.getByTestId('desc').textContent).toBe('Teks Melayu');
    expect(screen.queryByText('English text')).toBeNull();
  });

  it('falls back to the language that has text', () => {
    render(
      <LanguageProvider>
        <LangToggle />
        <LocalizedText en={null} ms="Hanya Melayu" testId="desc" />
      </LanguageProvider>
    );
    expect(screen.getByTestId('desc').textContent).toBe('Hanya Melayu');
    fireEvent.click(screen.getByText('toggle-lang'));
    expect(screen.getByTestId('desc').textContent).toBe('Hanya Melayu');
  });

  it('renders nothing when both are blank', () => {
    const { container } = render(
      <LanguageProvider>
        <LocalizedText en="" ms={null} testId="desc" />
      </LanguageProvider>
    );
    expect(container.querySelector('[data-testid="desc"]')).toBeNull();
  });
});
