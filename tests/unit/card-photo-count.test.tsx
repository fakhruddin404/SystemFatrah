import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import type { ReactNode } from 'react';

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

import PreorderCard from '@/components/PreorderCard';
import ReadyStockCard from '@/components/ReadyStockCard';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import { CartProvider } from '@/context/CartContext';
import { product, readyItem, readyItemOneSize } from './fixtures';

function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <CartProvider>{children}</CartProvider>
    </LanguageProvider>
  );
}

function LangToggle() {
  const { toggle } = useLanguage();
  return <button onClick={toggle}>toggle-lang</button>;
}

beforeEach(() => {
  // jsdom has no IntersectionObserver (used by the scroll-reveal hook in cards).
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('photo-count indicator on cards', () => {
  it('shows the number of photos on a pre-order card with several photos', () => {
    render(
      <Providers>
        <PreorderCard product={product} />
      </Providers>
    );
    const pill = screen.getByTestId('photo-count');
    expect(pill.getAttribute('aria-label')).toBe('3 photos');
    expect(pill.textContent).toBe('3');
  });

  it('shows the number of photos on a ready-stock card with several photos', () => {
    render(
      <Providers>
        <ReadyStockCard item={readyItem} />
      </Providers>
    );
    expect(screen.getByTestId('photo-count').getAttribute('aria-label')).toBe('2 photos');
  });

  it('shows nothing when there is only one photo', () => {
    render(
      <Providers>
        <ReadyStockCard item={readyItemOneSize} />
        <PreorderCard product={{ ...product, imageUrls: [product.imageUrl] }} />
      </Providers>
    );
    expect(screen.queryByTestId('photo-count')).toBeNull();
  });

  it('uses only the cover (first) photo as the card image', () => {
    render(
      <Providers>
        <PreorderCard product={product} />
      </Providers>
    );
    const images = screen.getAllByRole('img').filter((el) => el.tagName === 'IMG') as HTMLImageElement[];
    expect(images).toHaveLength(1);
    expect(images[0].src).toBe(product.imageUrls[0]);
  });

  it('translates the label and never intercepts taps on the card link', () => {
    render(
      <Providers>
        <LangToggle />
        <ReadyStockCard item={readyItem} />
      </Providers>
    );
    const pill = screen.getByTestId('photo-count');
    expect(pill.className).toContain('pointer-events-none');
    fireEvent.click(screen.getByText('toggle-lang'));
    expect(screen.getByTestId('photo-count').getAttribute('aria-label')).toBe('2 foto');
  });
});
