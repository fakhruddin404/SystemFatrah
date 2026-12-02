import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { useState, type ReactNode } from 'react';

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

import ImageGallery from '@/components/ImageGallery';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';

const IMAGES = [
  'https://res.cloudinary.com/demo/image/upload/1.jpg',
  'https://res.cloudinary.com/demo/image/upload/2.jpg',
  'https://res.cloudinary.com/demo/image/upload/3.jpg',
];

function Providers({ children }: { children: ReactNode }) {
  return <LanguageProvider>{children}</LanguageProvider>;
}

function LangToggle() {
  const { toggle } = useLanguage();
  return <button onClick={toggle}>toggle-lang</button>;
}

const mainImage = () => screen.getByRole('img') as HTMLImageElement;
const thumbnails = () => within(screen.getByTestId('gallery-thumbnails')).getAllByRole('button');

afterEach(() => cleanup());

describe('ImageGallery with several photos', () => {
  function setup(images = IMAGES) {
    return render(
      <Providers>
        <ImageGallery images={images} alt="Pesisir Sling" />
      </Providers>
    );
  }

  it('shows the first photo large, one thumbnail per photo, and a counter', () => {
    setup();
    expect(mainImage().src).toBe(IMAGES[0]);
    expect(thumbnails()).toHaveLength(3);
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 3');
  });

  it('includes the position in the main image alt text', () => {
    setup();
    expect(mainImage().alt).toBe('Pesisir Sling (1/3)');
  });

  it('switches the main photo when a thumbnail is clicked', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Show photo 3 of 3' }));
    expect(mainImage().src).toBe(IMAGES[2]);
    expect(screen.getByTestId('gallery-counter').textContent).toBe('3 / 3');
    expect(screen.getByRole('button', { name: 'Show photo 3 of 3' }).getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('button', { name: 'Show photo 1 of 3' }).getAttribute('aria-current')).toBeNull();
  });

  it('moves with the next and previous buttons and wraps around', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(mainImage().src).toBe(IMAGES[2]); // 1 -> wraps to last
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(mainImage().src).toBe(IMAGES[0]); // last -> wraps to first
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(mainImage().src).toBe(IMAGES[1]);
  });

  it('supports the keyboard arrows', () => {
    setup();
    const gallery = screen.getByTestId('image-gallery');
    fireEvent.keyDown(gallery, { key: 'ArrowRight' });
    expect(mainImage().src).toBe(IMAGES[1]);
    fireEvent.keyDown(gallery, { key: 'ArrowLeft' });
    fireEvent.keyDown(gallery, { key: 'ArrowLeft' });
    expect(mainImage().src).toBe(IMAGES[2]);
    fireEvent.keyDown(gallery, { key: 'Enter' }); // other keys do nothing
    expect(mainImage().src).toBe(IMAGES[2]);
  });

  describe('swipe', () => {
    const swipe = (from: number, to: number) => {
      const frame = mainImage().parentElement as HTMLElement;
      fireEvent.touchStart(frame, { touches: [{ clientX: from }] });
      fireEvent.touchEnd(frame, { changedTouches: [{ clientX: to }] });
    };

    it('goes to the next photo on a swipe left and the previous on a swipe right', () => {
      setup();
      swipe(250, 100);
      expect(mainImage().src).toBe(IMAGES[1]);
      swipe(100, 250);
      expect(mainImage().src).toBe(IMAGES[0]);
    });

    it('ignores short movements such as taps', () => {
      setup();
      swipe(200, 185);
      expect(mainImage().src).toBe(IMAGES[0]);
    });
  });

  it('keeps the thumbnail strip scrollable with large touch targets', () => {
    setup();
    const strip = screen.getByTestId('gallery-thumbnails');
    expect(strip.className).toContain('overflow-x-auto');
    expect(strip.className).toContain('snap-x');
    // 64x80px on phones: well above the 44px minimum touch target.
    for (const button of thumbnails()) expect(button.className).toMatch(/h-20 w-16/);
  });

  it('has an accessible carousel region', () => {
    setup();
    const region = screen.getByRole('group', { name: 'Pesisir Sling photos' });
    expect(region.getAttribute('aria-roledescription')).toBe('carousel');
    expect(region.getAttribute('tabindex')).toBe('0');
  });

  it('translates its labels', () => {
    render(
      <Providers>
        <LangToggle />
        <ImageGallery images={IMAGES} alt="Pesisir Sling" />
      </Providers>
    );
    fireEvent.click(screen.getByText('toggle-lang'));
    expect(screen.getByRole('button', { name: 'Foto sebelumnya' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Foto seterusnya' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Papar foto 2 daripada 3' })).toBeTruthy();
  });
});

describe('ImageGallery with one photo', () => {
  it('shows just the photo: no thumbnails, arrows or counter', () => {
    render(
      <Providers>
        <ImageGallery images={[IMAGES[0]]} alt="Malam Clutch" />
      </Providers>
    );
    expect(mainImage().src).toBe(IMAGES[0]);
    expect(mainImage().alt).toBe('Malam Clutch');
    expect(screen.queryByTestId('gallery-thumbnails')).toBeNull();
    expect(screen.queryByTestId('gallery-counter')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('ignores arrow keys and swipes', () => {
    render(
      <Providers>
        <ImageGallery images={[IMAGES[0]]} alt="Malam Clutch" />
      </Providers>
    );
    const gallery = screen.getByTestId('image-gallery');
    fireEvent.keyDown(gallery, { key: 'ArrowRight' });
    expect(mainImage().src).toBe(IMAGES[0]);
    expect(gallery.getAttribute('tabindex')).toBeNull();
  });
});

describe('ImageGallery with no photos', () => {
  it('renders an empty frame without breaking', () => {
    const { container } = render(
      <Providers>
        <ImageGallery images={[]} alt="Nothing" />
      </Providers>
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.firstChild).not.toBeNull();
  });
});

describe('ImageGallery reset between items', () => {
  /** Mimics a detail page whose item changes; `key` is what the real pages pass. */
  function Page() {
    const [item, setItem] = useState<'a' | 'b'>('a');
    const photos = item === 'a' ? IMAGES : ['https://res.cloudinary.com/demo/image/upload/b1.jpg', 'https://res.cloudinary.com/demo/image/upload/b2.jpg'];
    return (
      <>
        <button onClick={() => setItem('b')}>open-b</button>
        <ImageGallery key={item} images={photos} alt={item} />
      </>
    );
  }

  it('starts at the first photo of the newly selected item and shows only its photos', () => {
    render(
      <Providers>
        <Page />
      </Providers>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Show photo 3 of 3' }));
    expect(mainImage().src).toBe(IMAGES[2]);

    fireEvent.click(screen.getByText('open-b'));
    expect(mainImage().src).toBe('https://res.cloudinary.com/demo/image/upload/b1.jpg');
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 2');
    expect(thumbnails()).toHaveLength(2);
  });
});
