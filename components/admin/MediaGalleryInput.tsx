'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { discardUpload, getUploadSignature } from '@/app/admin/(protected)/media/actions';
import { MAX_IMAGES } from '@/lib/images';
import {
  addLinks,
  addUploaded,
  makeCover,
  moveEarlier,
  moveLater,
  removeImage,
  serializeImages,
  type GalleryImage,
} from '@/lib/admin/gallery';
import { inputClass } from '@/components/admin/Field';

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const CLOUDINARY_PREFIX = 'https://res.cloudinary.com/';

type Mode = 'links' | 'upload';

const tileButton =
  'inline-flex min-h-[44px] flex-1 items-center justify-center border border-midnight px-2 text-xs font-medium text-midnight transition-colors hover:bg-deep hover:text-mist disabled:cursor-not-allowed disabled:border-silver disabled:text-steel disabled:hover:bg-transparent disabled:hover:text-steel';

/**
 * Photo manager for products and ready-stock bags. Add several photos by pasting links or by
 * uploading files to Cloudinary, preview them, reorder them, make any photo the cover (the first
 * photo) and remove photos. Submits two hidden fields: `imageUrls` (ordered links) and
 * `cloudinaryPublicIds` (the uploaded subset, so removed uploads can be cleaned up).
 */
export default function MediaGalleryInput({
  initialImages = [],
  error,
}: {
  initialImages?: GalleryImage[];
  error?: string;
}) {
  const [images, setImagesState] = useState<GalleryImage[]>(initialImages);
  // Mirrors `images` so several async uploads in a row always see the latest list.
  const imagesRef = useRef<GalleryImage[]>(initialImages);
  // Uploaded during this editing session: safe to delete at once if the admin removes them again.
  const sessionUploads = useRef<Set<string>>(new Set());

  const [mode, setMode] = useState<Mode>('links');
  const [linksText, setLinksText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [progress, setProgress] = useState<string | null>(null);

  const setImages = (next: GalleryImage[]) => {
    imagesRef.current = next;
    setImagesState(next);
  };

  const { imageUrls, cloudinaryPublicIds } = serializeImages(images);
  const full = images.length >= MAX_IMAGES;

  function handleAddLinks() {
    const result = addLinks(imagesRef.current, linksText);
    setImages(result.list);

    const messages: string[] = [];
    const count = (reason: string) => result.rejected.filter((r) => r.reason === reason).length;
    if (count('invalid')) messages.push(`${count('invalid')} not a valid https:// link`);
    if (count('duplicate')) messages.push(`${count('duplicate')} already added`);
    if (count('limit')) messages.push(`${count('limit')} over the limit of ${MAX_IMAGES} photos`);

    setProblems(messages.length ? [`Skipped: ${messages.join(', ')}.`] : []);
    setNotice(result.added > 0 ? `${result.added} link${result.added === 1 ? '' : 's'} added.` : null);
    // Keep only the links that were not accepted so they can be corrected.
    setLinksText(result.rejected.map((r) => r.value).join('\n'));
  }

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length === 0) return;

    setNotice(null);
    setProblems([]);
    const issues: string[] = [];
    let uploaded = 0;

    for (const [n, file] of files.entries()) {
      if (imagesRef.current.length >= MAX_IMAGES) {
        issues.push(`${file.name}: the limit of ${MAX_IMAGES} photos was reached.`);
        continue;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        issues.push(`${file.name}: use a JPG, PNG or WebP image.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        issues.push(`${file.name}: larger than 8 MB.`);
        continue;
      }

      setProgress(`Uploading ${n + 1} of ${files.length}…`);
      try {
        const signed = await getUploadSignature();
        if (!signed.ok) {
          issues.push(signed.error);
          break;
        }
        const { cloudName, apiKey, timestamp, folder, signature } = signed.signature;

        const body = new FormData();
        body.append('file', file);
        body.append('api_key', apiKey);
        body.append('timestamp', String(timestamp));
        body.append('folder', folder);
        body.append('signature', signature);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
          method: 'POST',
          body,
        });
        const json = (await res.json()) as {
          secure_url?: string;
          public_id?: string;
          error?: { message?: string };
        };
        if (!res.ok || !json.secure_url || !json.public_id || !json.secure_url.startsWith(CLOUDINARY_PREFIX)) {
          issues.push(`${file.name}: ${json.error?.message ?? 'upload failed.'}`);
          continue;
        }
        sessionUploads.current.add(json.public_id);
        setImages(addUploaded(imagesRef.current, { url: json.secure_url, publicId: json.public_id }));
        uploaded++;
      } catch {
        issues.push(`${file.name}: upload failed. Check your connection and try again.`);
      }
    }

    setProgress(null);
    setProblems(issues);
    if (uploaded > 0) setNotice(`${uploaded} photo${uploaded === 1 ? '' : 's'} uploaded.`);
  }

  function handleRemove(index: number) {
    const target = imagesRef.current[index];
    setImages(removeImage(imagesRef.current, index));
    setNotice(null);
    // A file uploaded a moment ago and removed before saving would otherwise be orphaned.
    if (target?.publicId && sessionUploads.current.has(target.publicId)) {
      sessionUploads.current.delete(target.publicId);
      void discardUpload(target.publicId);
    }
  }

  const tab = (active: boolean) =>
    `px-4 py-2.5 min-h-[44px] text-sm font-medium border transition-colors ${
      active ? 'bg-deep text-mist border-deep' : 'bg-transparent text-midnight border-steel hover:border-midnight'
    }`;

  return (
    <div className="space-y-4" data-testid="media-gallery-input">
      <input type="hidden" name="imageUrls" value={JSON.stringify(imageUrls)} />
      <input type="hidden" name="cloudinaryPublicIds" value={JSON.stringify(cloudinaryPublicIds)} />

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-medium text-midnight">Photos</h2>
          <span className="text-xs text-steel" data-testid="photo-total">
            {images.length} of {MAX_IMAGES}
          </span>
        </div>
        <p className="mt-1 text-xs text-steel">
          The first photo is the cover: it appears on cards and in WhatsApp orders. Use the arrows to reorder.
        </p>
      </div>

      {images.length === 0 ? (
        <div className="border border-dashed border-steel p-8 text-center text-sm text-steel">
          No photos yet. Paste links or upload files below.
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((image, i) => (
            <li
              key={image.url}
              aria-label={`Photo ${i + 1} of ${images.length}${i === 0 ? ', cover' : ''}`}
              className="flex flex-col border border-silver bg-mist"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-midnight/5">
                {/* A plain <img> so previews work for any host the admin pastes. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Preview of photo ${i + 1}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {i === 0 ? (
                  <span className="absolute left-2 top-2 bg-deep px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist">
                    Cover
                  </span>
                ) : (
                  <span className="absolute left-2 top-2 bg-mist/90 px-2 py-1 text-[10px] font-semibold tracking-[0.08em] text-dusk">
                    {i + 1}
                  </span>
                )}
                {image.publicId ? (
                  <span className="absolute bottom-2 left-2 bg-midnight/80 px-1.5 py-0.5 text-[10px] font-medium text-mist">
                    Uploaded
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5 p-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setImages(moveEarlier(imagesRef.current, i))}
                    disabled={i === 0}
                    aria-label={`Move photo ${i + 1} earlier`}
                    className={tileButton}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => setImages(moveLater(imagesRef.current, i))}
                    disabled={i === images.length - 1}
                    aria-label={`Move photo ${i + 1} later`}
                    className={tileButton}
                  >
                    →
                  </button>
                </div>
                {i > 0 ? (
                  <button
                    type="button"
                    onClick={() => setImages(makeCover(imagesRef.current, i))}
                    aria-label={`Make photo ${i + 1} the cover`}
                    className={tileButton}
                  >
                    Make cover
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleRemove(i)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="inline-flex min-h-[44px] items-center justify-center border border-danger px-2 text-xs font-medium text-danger transition-colors hover:bg-danger hover:text-mist"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 border border-silver p-3 sm:p-4">
        <div role="tablist" aria-label="Add photos" className="flex flex-wrap gap-2">
          <button type="button" role="tab" aria-selected={mode === 'links'} onClick={() => setMode('links')} className={tab(mode === 'links')}>
            Paste links
          </button>
          <button type="button" role="tab" aria-selected={mode === 'upload'} onClick={() => setMode('upload')} className={tab(mode === 'upload')}>
            Upload files
          </button>
        </div>

        {mode === 'links' ? (
          <div className="space-y-2">
            <label htmlFor="photo-links" className="block text-sm font-medium text-midnight">
              Image links
            </label>
            <textarea
              id="photo-links"
              rows={3}
              value={linksText}
              onChange={(e) => setLinksText(e.target.value)}
              placeholder={'https://res.cloudinary.com/…\nhttps://example.com/photo.jpg'}
              disabled={full}
              className={inputClass}
            />
            <p className="text-xs text-steel">One direct https:// link per line, for example from Cloudinary.</p>
            <button
              type="button"
              onClick={handleAddLinks}
              disabled={full || linksText.trim() === ''}
              className="inline-flex min-h-[44px] items-center justify-center border border-midnight px-5 text-sm font-medium text-midnight transition-colors hover:bg-deep hover:text-mist disabled:cursor-not-allowed disabled:border-silver disabled:text-steel disabled:hover:bg-transparent disabled:hover:text-steel"
            >
              Add links
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <label htmlFor="photo-files" className="block text-sm font-medium text-midnight">
              Image files
            </label>
            <input
              id="photo-files"
              type="file"
              multiple
              accept={ALLOWED_TYPES.join(',')}
              onChange={handleFiles}
              disabled={full || progress !== null}
              className="block w-full text-sm file:mr-4 file:min-h-[44px] file:border file:border-midnight file:bg-transparent file:px-4 file:text-sm file:font-medium hover:file:bg-deep hover:file:text-mist"
            />
            <p className="text-xs text-steel">
              Choose one or several JPG, PNG or WebP files, up to 8 MB each. They are uploaded to Cloudinary.
            </p>
          </div>
        )}

        {full ? (
          <p className="text-xs font-medium text-midnight">
            The limit of {MAX_IMAGES} photos is reached. Remove one to add another.
          </p>
        ) : null}
        {progress ? (
          <p role="status" className="text-sm text-steel">
            {progress}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="text-sm font-medium text-midnight">
            {notice}
          </p>
        ) : null}
        {problems.length > 0 ? (
          <ul role="alert" className="list-disc space-y-0.5 pl-5 text-sm text-danger">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
