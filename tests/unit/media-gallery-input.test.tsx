import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

const getUploadSignature = vi.fn();
const discardUpload = vi.fn();
vi.mock('@/app/admin/(protected)/media/actions', () => ({
  getUploadSignature: (...args: unknown[]) => getUploadSignature(...args),
  discardUpload: (...args: unknown[]) => discardUpload(...args),
}));

import MediaGalleryInput from '@/components/admin/MediaGalleryInput';
import type { GalleryImage } from '@/lib/admin/gallery';

const u = (n: string) => `https://res.cloudinary.com/demo/image/upload/v1/${n}.jpg`;
const INITIAL: GalleryImage[] = [
  { url: u('fat-rahz/p/a'), publicId: 'fat-rahz/p/a' },
  { url: 'https://example.com/b.jpg', publicId: null },
  { url: u('fat-rahz/p/c'), publicId: 'fat-rahz/p/c' },
];

function hidden(container: HTMLElement) {
  const urls = container.querySelector('input[name="imageUrls"]') as HTMLInputElement;
  const ids = container.querySelector('input[name="cloudinaryPublicIds"]') as HTMLInputElement;
  return { urls: JSON.parse(urls.value) as string[], ids: JSON.parse(ids.value) as string[] };
}

const shortName = (url: string) => url.split('/').pop()?.replace('.jpg', '');

function setup(initial: GalleryImage[] = INITIAL, error?: string) {
  return render(<MediaGalleryInput initialImages={initial} error={error} />);
}

function file(name: string, type = 'image/jpeg', size = 1024): File {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
}

beforeEach(() => {
  getUploadSignature.mockReset();
  discardUpload.mockReset().mockResolvedValue({ ok: true });
  vi.unstubAllGlobals();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('MediaGalleryInput: showing and ordering', () => {
  it('shows every photo with the first marked as the cover', () => {
    const { container } = setup();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('Cover')).toBeTruthy();
    expect(screen.getByTestId('photo-total').textContent).toBe('3 of 10');
    expect(hidden(container).urls).toEqual(INITIAL.map((i) => i.url));
  });

  it('submits the uploaded subset of ids separately from the links', () => {
    const { container } = setup();
    expect(hidden(container).ids).toEqual(['fat-rahz/p/a', 'fat-rahz/p/c']);
  });

  it('moves a photo later and earlier', () => {
    const { container } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Move photo 1 later' }));
    expect(hidden(container).urls.map(shortName)).toEqual(['b', 'a', 'c']);
    fireEvent.click(screen.getByRole('button', { name: 'Move photo 3 earlier' }));
    expect(hidden(container).urls.map(shortName)).toEqual(['b', 'c', 'a']);
  });

  it('disables moving the first earlier and the last later', () => {
    setup();
    expect((screen.getByRole('button', { name: 'Move photo 1 earlier' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Move photo 3 later' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('makes any photo the cover', () => {
    const { container } = setup();
    expect(screen.queryByRole('button', { name: 'Make photo 1 the cover' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Make photo 3 the cover' }));
    expect(hidden(container).urls.map(shortName)).toEqual(['c', 'a', 'b']);
    expect(screen.getByRole('listitem', { name: /Photo 1 of 3, cover/ })).toBeTruthy();
  });

  it('keeps ids and links consistent after reordering', () => {
    const { container } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Make photo 3 the cover' }));
    const { urls, ids } = hidden(container);
    expect(ids).toEqual(['fat-rahz/p/c', 'fat-rahz/p/a']); // follows the photos, not the old positions
    expect(urls[0]).toBe(INITIAL[2].url);
  });
});

describe('MediaGalleryInput: removing', () => {
  it('removes a photo and promotes the next one when the cover is removed', () => {
    const { container } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }));
    expect(hidden(container).urls.map(shortName)).toEqual(['b', 'c']);
    expect(screen.getByRole('listitem', { name: /Photo 1 of 2, cover/ })).toBeTruthy();
  });

  it('does not delete a previously saved upload straight away (it is cleaned up when the form is saved)', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }));
    expect(discardUpload).not.toHaveBeenCalled();
  });

  it('can remove every photo and then shows the empty state', () => {
    const { container } = setup([{ url: 'https://example.com/only.jpg', publicId: null }]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }));
    expect(hidden(container).urls).toEqual([]);
    expect(screen.getByText(/No photos yet/)).toBeTruthy();
  });
});

describe('MediaGalleryInput: pasting links', () => {
  const linksBox = () => screen.getByLabelText('Image links') as HTMLTextAreaElement;
  const addButton = () => screen.getByRole('button', { name: 'Add links' }) as HTMLButtonElement;

  it('adds several links at once, in the order pasted', () => {
    const { container } = setup([]);
    fireEvent.change(linksBox(), { target: { value: 'https://example.com/1.jpg\nhttps://example.com/2.jpg\nhttps://example.com/3.jpg' } });
    fireEvent.click(addButton());
    expect(hidden(container).urls.map(shortName)).toEqual(['1', '2', '3']);
    expect(screen.getByText('3 links added.')).toBeTruthy();
    expect(linksBox().value).toBe('');
  });

  it('reports invalid and duplicate links and keeps them in the box to correct', () => {
    const { container } = setup([{ url: 'https://example.com/a.jpg', publicId: null }]);
    fireEvent.change(linksBox(), {
      target: { value: 'https://example.com/a.jpg\nhttp://insecure.example/b.jpg\nhttps://example.com/c.jpg' },
    });
    fireEvent.click(addButton());
    expect(hidden(container).urls.map(shortName)).toEqual(['a', 'c']);
    expect(screen.getByRole('alert').textContent).toMatch(/1 not a valid https:\/\/ link, 1 already added/);
    expect(linksBox().value).toBe('https://example.com/a.jpg\nhttp://insecure.example/b.jpg');
  });

  it('disables Add links while the box is empty', () => {
    setup([]);
    expect(addButton().disabled).toBe(true);
    fireEvent.change(linksBox(), { target: { value: 'https://example.com/a.jpg' } });
    expect(addButton().disabled).toBe(false);
  });

  it('stops at ten photos and says so', () => {
    const ten = Array.from({ length: 10 }, (_, i) => ({ url: `https://example.com/${i}.jpg`, publicId: null }));
    setup(ten);
    expect(screen.getByText(/limit of 10 photos is reached/)).toBeTruthy();
    expect(linksBox().disabled).toBe(true);
    expect(addButton().disabled).toBe(true);
  });

  it('reports links beyond the limit when pasting past ten', () => {
    const nine = Array.from({ length: 9 }, (_, i) => ({ url: `https://example.com/${i}.jpg`, publicId: null }));
    const { container } = setup(nine);
    fireEvent.change(linksBox(), { target: { value: 'https://example.com/x.jpg https://example.com/y.jpg' } });
    fireEvent.click(addButton());
    expect(hidden(container).urls).toHaveLength(10);
    expect(screen.getByRole('alert').textContent).toMatch(/1 over the limit of 10 photos/);
  });
});

describe('MediaGalleryInput: uploading files', () => {
  const openUploadTab = () => fireEvent.click(screen.getByRole('tab', { name: 'Upload files' }));
  const fileInput = () => screen.getByLabelText('Image files') as HTMLInputElement;
  const signature = { ok: true, signature: { cloudName: 'demo', apiKey: 'k', timestamp: 1, folder: 'fat-rahz/test', signature: 's' } };

  function stubUploads(ids: string[]) {
    let n = 0;
    const fetchMock = vi.fn(async () => {
      const id = ids[n++];
      return {
        ok: true,
        json: async () => ({ secure_url: u(id), public_id: id }),
      } as Response;
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  }

  it('uploads several files in one go and appends them in order', async () => {
    getUploadSignature.mockResolvedValue(signature);
    const fetchMock = stubUploads(['fat-rahz/test/one', 'fat-rahz/test/two']);
    const { container } = setup([]);
    openUploadTab();
    fireEvent.change(fileInput(), { target: { files: [file('one.jpg'), file('two.png', 'image/png')] } });

    await waitFor(() => expect(hidden(container).urls).toHaveLength(2));
    expect(hidden(container).urls.map(shortName)).toEqual(['one', 'two']);
    expect(hidden(container).ids).toEqual(['fat-rahz/test/one', 'fat-rahz/test/two']);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(getUploadSignature).toHaveBeenCalledTimes(2); // one signature per file
    expect(await screen.findByText('2 photos uploaded.')).toBeTruthy();
  });

  it('posts to Cloudinary with the signed fields and the file', async () => {
    getUploadSignature.mockResolvedValue(signature);
    const fetchMock = stubUploads(['fat-rahz/test/one']);
    setup([]);
    openUploadTab();
    fireEvent.change(fileInput(), { target: { files: [file('one.jpg')] } });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, { method: string; body: FormData }];
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo/image/upload');
    expect(init.method).toBe('POST');
    expect(init.body.get('signature')).toBe('s');
    expect(init.body.get('folder')).toBe('fat-rahz/test');
    expect(init.body.get('api_key')).toBe('k');
    expect(init.body.get('file')).toBeInstanceOf(File);
  });

  it('skips files that are the wrong type or too large, and says which', async () => {
    getUploadSignature.mockResolvedValue(signature);
    stubUploads(['fat-rahz/test/ok']);
    const { container } = setup([]);
    openUploadTab();
    fireEvent.change(fileInput(), {
      target: { files: [file('doc.pdf', 'application/pdf'), file('huge.jpg', 'image/jpeg', 9 * 1024 * 1024), file('ok.jpg')] },
    });
    await waitFor(() => expect(hidden(container).urls).toHaveLength(1));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/doc\.pdf: use a JPG, PNG or WebP image/);
    expect(alert.textContent).toMatch(/huge\.jpg: larger than 8 MB/);
  });

  it('keeps the photos that worked when one upload fails', async () => {
    getUploadSignature.mockResolvedValue(signature);
    let call = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        call++;
        if (call === 1) return { ok: false, json: async () => ({ error: { message: 'Invalid image file' } }) } as Response;
        return { ok: true, json: async () => ({ secure_url: u('fat-rahz/test/two'), public_id: 'fat-rahz/test/two' }) } as Response;
      })
    );
    const { container } = setup([]);
    openUploadTab();
    fireEvent.change(fileInput(), { target: { files: [file('bad.jpg'), file('good.jpg')] } });
    await waitFor(() => expect(hidden(container).urls).toHaveLength(1));
    expect(hidden(container).ids).toEqual(['fat-rahz/test/two']);
    expect((await screen.findByRole('alert')).textContent).toMatch(/bad\.jpg: Invalid image file/);
  });

  it('explains when uploads are not configured and offers links instead', async () => {
    getUploadSignature.mockResolvedValue({ ok: false, error: 'Image upload is not configured. Paste an image link instead.' });
    stubUploads([]);
    setup([]);
    openUploadTab();
    fireEvent.change(fileInput(), { target: { files: [file('a.jpg')] } });
    expect((await screen.findByRole('alert')).textContent).toMatch(/not configured/);
  });

  it('refuses files beyond the limit of ten', async () => {
    getUploadSignature.mockResolvedValue(signature);
    stubUploads(['fat-rahz/test/x']);
    const nine = Array.from({ length: 9 }, (_, i) => ({ url: `https://example.com/${i}.jpg`, publicId: null }));
    const { container } = setup(nine);
    openUploadTab();
    fireEvent.change(fileInput(), { target: { files: [file('a.jpg'), file('b.jpg')] } });
    await waitFor(() => expect(hidden(container).urls).toHaveLength(10));
    expect((await screen.findByRole('alert')).textContent).toMatch(/b\.jpg: the limit of 10 photos was reached/);
  });

  it('deletes a file uploaded in this session if it is removed again before saving', async () => {
    getUploadSignature.mockResolvedValue(signature);
    stubUploads(['fat-rahz/test/fresh']);
    const { container } = setup([]);
    openUploadTab();
    fireEvent.change(fileInput(), { target: { files: [file('fresh.jpg')] } });
    await waitFor(() => expect(hidden(container).urls).toHaveLength(1));

    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }));
    expect(discardUpload).toHaveBeenCalledWith('fat-rahz/test/fresh');
    expect(hidden(container).urls).toEqual([]);
  });
});

describe('MediaGalleryInput: errors', () => {
  it('shows a validation error from the server', () => {
    setup([], 'Add at least one photo');
    expect(screen.getByRole('alert').textContent).toBe('Add at least one photo');
  });

  it('offers touch-sized controls', () => {
    setup();
    for (const name of ['Move photo 1 later', 'Remove photo 1', 'Make photo 2 the cover']) {
      expect(screen.getByRole('button', { name }).className).toContain('min-h-[44px]');
    }
  });
});
