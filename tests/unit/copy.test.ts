import { describe, it, expect } from 'vitest';
import { dictionary } from '@/context/LanguageContext';
import { aboutContent } from '@/content/about';

/** Collects every string in a nested structure. */
function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings);
  return [];
}

/** Finds every { en, ms } pair in a nested structure. */
function bilingualPairs(value: unknown, path = 'root'): { path: string; en: string; ms: string }[] {
  if (Array.isArray(value)) return value.flatMap((v, i) => bilingualPairs(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.en === 'string' && typeof obj.ms === 'string') {
      return [{ path, en: obj.en, ms: obj.ms }];
    }
    return Object.entries(obj).flatMap(([k, v]) => bilingualPairs(v, `${path}.${k}`));
  }
  return [];
}

// Claims from earlier versions of the brand story that must not come back.
const RETIRED_CLAIMS =
  /hamzah|mek weh|banggol|natural dye|dye bath|\bboil|generations|artisans?\b|wax|canting|head artisan|honest about the cloth|do not make the batik fabric|tidak menghasilkan kain batik|shopee/i;

// Exact copy supplied by the owner. Do not reword.
const COPY = {
  taglineEn:
    '"Every piece of fabric tells a story, and every handcrafted creation reflects the timeless beauty of our heritage."',
  taglineMs: '"Setiap helaian kain membawa cerita, dan setiap hasil kraf mencerminkan keindahan warisan kita."',
  introEn:
    'Established in 2014, Fat_Rahz Batik specializes in crafting bags and creative lifestyle goods made from authentic batik and kain pelikat. Each piece blends traditional motifs with artistic flair and modern functionality—resulting in practical, stylish designs rooted in local cultural heritage.',
  introMs:
    'Kami merupakan sebuah perniagaan yang bermula pada tahun 2014 dan memfokuskan kepada penghasilan beg dan pelbagai barangan kraf kreatif berasaskan kain batik dan kain pelikat. Setiap produk dihasilkan dengan menggabungkan keunikan corak tradisional, sentuhan seni dan kreativiti moden bagi menghasilkan produk yang menarik, praktikal serta mempunyai identiti warisan budaya tempatan.',
  whoEn:
    'We have been dedicated bag and craft makers since 2014, working exclusively with batik and kain pelikat. Every piece is 100% handmade with meticulous attention to detail—from the very first cut to the final stitch and inspection.',
  whoMs:
    'Kami ialah pembuat beg dan kraf sejak 2014, hanya menggunakan kain batik dan kain pelikat. Setiap pembuatan ini 100% hasil daripada tangan kami dengan perhatian begitu teliti pada setiap butiran, dari potongan pertama hingga pemeriksaan akhir.',
};

describe('dictionary', () => {
  const entries = Object.entries(dictionary);

  it('has both languages for every key', () => {
    expect(entries.length).toBeGreaterThan(10);
    for (const [key, pair] of entries) {
      expect(pair.en.trim(), `${key} (en)`).not.toBe('');
      expect(pair.ms.trim(), `${key} (ms)`).not.toBe('');
    }
  });

  it('translates every sentence-length string (en differs from ms)', () => {
    for (const [key, pair] of entries) {
      if (pair.en.length > 12) expect(pair.ms, key).not.toBe(pair.en);
    }
  });

  it('uses the exact brand name and none of the retired claims', () => {
    const text = allStrings(dictionary).join('\n');
    expect(text).toContain('Fat_Rahz Batik');
    expect(text).not.toMatch(/fatrah/i);
    expect(text).not.toMatch(RETIRED_CLAIMS);
  });

  it('replaces the old banner quote with the new tagline, in both languages', () => {
    expect(dictionary.bannerQuote.en).toBe(COPY.taglineEn);
    expect(dictionary.bannerQuote.ms).toBe(COPY.taglineMs);
    expect(allStrings(dictionary).join('\n')).not.toContain('layak dibawa setiap hari');
  });

  it('uses the Home Introduction verbatim under the hero headline', () => {
    expect(dictionary.heroSubhead.en).toBe(COPY.introEn);
    expect(dictionary.heroSubhead.ms).toBe(COPY.introMs);
  });

  it('describes the materials as batik and kain pelikat', () => {
    expect(dictionary.heroEyebrow.en).toBe('BATIK & KAIN PELIKAT, HANDCRAFTED');
    expect(dictionary.heroEyebrow.ms).toBe('BATIK & KAIN PELIKAT, BUATAN TANGAN');
  });

  it('shows Terengganu & Damansara, PJ as the location in the footer and banner', () => {
    for (const key of ['footerCopyright', 'bannerAttribution'] as const) {
      expect(dictionary[key].en, key).toContain('Terengganu & Damansara, PJ');
      expect(dictionary[key].ms, key).toContain('Terengganu & Damansara, PJ');
    }
  });

  it('restricts the lead time to pre-order wording', () => {
    expect(dictionary.footerLeadTime.en).toMatch(/pre-order/i);
    expect(dictionary.footerLeadTime.ms).toMatch(/pra-tempah/i);
  });

  it('tells customers delivery is confirmed on WhatsApp', () => {
    expect(dictionary.footerDelivery.en).toMatch(/WhatsApp/);
    expect(dictionary.footerDelivery.ms).toMatch(/WhatsApp/);
  });
});

describe('about content', () => {
  const pairs = bilingualPairs(aboutContent);

  it('has both languages everywhere', () => {
    expect(pairs.length).toBeGreaterThan(15);
    for (const p of pairs) {
      expect(p.en.trim(), `${p.path} (en)`).not.toBe('');
      expect(p.ms.trim(), `${p.path} (ms)`).not.toBe('');
    }
  });

  it('uses the Who We Are text verbatim', () => {
    expect(aboutContent.who.paragraphs).toHaveLength(1);
    expect(aboutContent.who.paragraphs[0].en).toBe(COPY.whoEn);
    expect(aboutContent.who.paragraphs[0].ms).toBe(COPY.whoMs);
  });

  it('highlights the materials as Batik & Kain Pelikat', () => {
    const materials = aboutContent.stats.find((s) => s.label.en === 'Our materials');
    expect(materials?.value.en).toBe('Batik & Kain Pelikat');
    expect(materials?.value.ms).toBe('Batik dan Kain Pelikat');
  });

  it('shows the locations as Terengganu & Damansara, PJ', () => {
    const where = aboutContent.stats.find((s) => s.label.en === 'Where we work');
    expect(where?.value.en).toBe('Terengganu & Damansara, PJ');
    expect(where?.value.ms).toBe('Terengganu & Damansara, PJ');
  });

  it('states the confirmed facts', () => {
    const en = pairs.map((p) => p.en).join(' ');
    const ms = pairs.map((p) => p.ms).join(' ');
    expect(en).toMatch(/2014/);
    expect(en).toMatch(/kain pelikat/i);
    expect(en).toMatch(/100% handmade/i);
    expect(en).toMatch(/all age/i);
    expect(ms).toMatch(/2014/);
    expect(ms).toMatch(/kain pelikat/i);
    expect(ms).toMatch(/100%/);
  });

  it('no longer has the "Honest about the cloth" section', () => {
    expect(aboutContent).not.toHaveProperty('sourcing');
    const text = allStrings(aboutContent).join('\n');
    expect(text).not.toMatch(/honest about the cloth|jujur tentang kainnya/i);
    expect(text).not.toMatch(/do not make the batik fabric|tidak menghasilkan kain batik/i);
    expect(text).not.toMatch(/choose authentic terengganu batik/i);
  });

  it('describes four process steps without unverified specifics', () => {
    expect(aboutContent.steps).toHaveLength(4);
    const text = allStrings(aboutContent.steps).join(' ');
    expect(text).not.toMatch(/brass|zip|reinforced|hardware|lining|leather/i);
  });

  it('contains none of the retired claims', () => {
    expect(allStrings(aboutContent).join('\n')).not.toMatch(RETIRED_CLAIMS);
  });
});
