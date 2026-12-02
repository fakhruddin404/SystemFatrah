/**
 * Copy for the Our Story (/about) page, in English and Bahasa Melayu.
 *
 * Confirmed facts: making bags and crafts since 2014, working exclusively with batik and
 * kain pelikat, 100% handmade, suitable for all ages, based in Terengganu & Damansara, PJ.
 * Do not add unverified specifics (hardware, stitch types, named people) without confirming.
 */

export interface Bilingual {
  en: string;
  ms: string;
}

export interface AboutStep {
  number: string;
  title: Bilingual;
  body: Bilingual;
}

export interface AboutStat {
  value: Bilingual;
  label: Bilingual;
}

export const aboutContent = {
  eyebrow: { en: 'Our Story', ms: 'Kisah Kami' },
  headline: {
    en: 'Batik and kain pelikat, made by hand.',
    ms: 'Batik dan kain pelikat, dihasilkan dengan tangan.',
  },
  intro: {
    en: 'Fat_Rahz Batik turns batik and kain pelikat into practical, stylish bags and crafts rooted in local heritage.',
    ms: 'Fat_Rahz Batik menukar kain batik dan kain pelikat kepada beg dan kraf yang praktikal dan bergaya, berakar umbi dalam warisan tempatan.',
  },

  who: {
    title: { en: 'Who we are', ms: 'Siapa kami' },
    paragraphs: [
      {
        en: 'We have been dedicated bag and craft makers since 2014, working exclusively with batik and kain pelikat. Every piece is 100% handmade with meticulous attention to detail—from the very first cut to the final stitch and inspection.',
        ms: 'Kami ialah pembuat beg dan kraf sejak 2014, hanya menggunakan kain batik dan kain pelikat. Setiap pembuatan ini 100% hasil daripada tangan kami dengan perhatian begitu teliti pada setiap butiran, dari potongan pertama hingga pemeriksaan akhir.',
      },
    ] satisfies Bilingual[],
  },

  stats: [
    { value: { en: '2014', ms: '2014' }, label: { en: 'Making bags and crafts since', ms: 'Membuat beg dan kraf sejak' } },
    { value: { en: '100%', ms: '100%' }, label: { en: 'Handmade', ms: 'Buatan tangan' } },
    {
      value: { en: 'Batik & Kain Pelikat', ms: 'Batik dan Kain Pelikat' },
      label: { en: 'Our materials', ms: 'Bahan kami' },
    },
    {
      value: { en: 'Terengganu & Damansara, PJ', ms: 'Terengganu & Damansara, PJ' },
      label: { en: 'Where we work', ms: 'Lokasi kami' },
    },
  ] satisfies AboutStat[],

  stepsTitle: { en: 'How a bag is made', ms: 'Bagaimana beg dibuat' },
  steps: [
    {
      number: '01',
      title: { en: 'Choose the cloth', ms: 'Pilih kain' },
      body: {
        en: 'We pick batik and kain pelikat for their pattern and colour.',
        ms: 'Kami memilih kain batik dan kain pelikat kerana corak dan warnanya.',
      },
    },
    {
      number: '02',
      title: { en: 'Plan and cut', ms: 'Rancang dan potong' },
      body: {
        en: 'Each piece is planned and cut so the pattern sits well on the finished bag.',
        ms: 'Setiap kepingan dirancang dan dipotong supaya corak kelihatan cantik pada beg yang siap.',
      },
    },
    {
      number: '03',
      title: { en: 'Sew and tailor', ms: 'Jahit dan sesuaikan' },
      body: {
        en: 'Every bag is sewn and tailored by hand, with attention to detail.',
        ms: 'Setiap beg dijahit dan disesuaikan dengan tangan, dengan perhatian pada butiran.',
      },
    },
    {
      number: '04',
      title: { en: 'Finish and check', ms: 'Kemas dan semak' },
      body: {
        en: 'We finish each bag and check the details before it goes to you.',
        ms: 'Kami mengemas setiap beg dan menyemak butirannya sebelum sampai kepada anda.',
      },
    },
  ] satisfies AboutStep[],

  everyAge: {
    title: { en: 'For every age, every day', ms: 'Untuk semua peringkat umur, setiap hari' },
    body: {
      en: 'From casual, modern daily wear to elegant, classic looks, our bags are made to suit all age groups.',
      ms: 'Daripada gaya harian yang santai dan moden hingga penampilan klasik yang elegan, beg kami dibuat untuk sesuai dengan semua peringkat umur.',
    },
  },

  buy: {
    title: { en: 'Two ways to buy', ms: 'Dua cara untuk membeli' },
    ready: {
      title: { en: 'Ready Stock', ms: 'Stok Sedia Ada' },
      body: {
        en: 'One-of-a-kind bags, each with its own pattern. Pick the exact bag you love.',
        ms: 'Beg satu-satunya, setiap satu dengan corak tersendiri. Pilih beg yang betul-betul anda suka.',
      },
      cta: { en: 'Shop Ready Stock', ms: 'Beli Stok Sedia Ada' },
    },
    preorder: {
      title: { en: 'Pre-order', ms: 'Pra-tempah' },
      body: {
        en: 'Choose a design and we sew it for you, in the size you need. Allow 2–4 weeks.',
        ms: 'Pilih rekaan dan kami jahitkan untuk anda, dalam saiz yang anda perlukan. Sila beri tempoh 2–4 minggu.',
      },
      cta: { en: 'Browse Pre-order', ms: 'Lihat Pra-tempah' },
    },
  },

  find: {
    title: { en: 'Find us', ms: 'Hubungi kami' },
    body: {
      en: 'Message us on WhatsApp to order, or follow along on Instagram and Threads.',
      ms: 'Mesej kami di WhatsApp untuk membuat pesanan, atau ikuti kami di Instagram dan Threads.',
    },
  },
};
