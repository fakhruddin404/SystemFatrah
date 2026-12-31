// Membina prototaip A, B dan C. Jalankan: node docs/prototypes/bina-prototaip.cjs
// Setiap fail HTML lengkap sendiri, kecuali fon Google dan foto produk dari Cloudinary.
const fs = require('fs'), path = require('path');
const at = (...x) => path.join(__dirname, ...x);
const products = JSON.parse(fs.readFileSync(at('data-contoh.json'), 'utf8'));
const cloth = 'data:image/svg+xml;base64,' + fs.readFileSync(at('motif', 'kain-animasi.svg')).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const img = (u, w) => u.replace(/\/upload\/(f_auto\/q_auto\/)?/, `/upload/w_${w},c_limit,f_auto,q_auto/`);
const rm = (n) => 'RM ' + (Number.isInteger(n) ? n : n.toFixed(2));
const T = (en, ms, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-en="${esc(en)}" data-ms="${esc(ms)}">${esc(en)}</${tag}>`;

const HEAD = ['Heritage batik, sewn for today', 'Batik warisan, dijahit untuk hari ini'];
const INTRO = ['Established in 2014, Fat_Rahz Batik specializes in crafting bags and creative lifestyle goods made from authentic batik and kain pelikat. Each piece blends traditional motifs with artistic flair and modern functionality—resulting in practical, stylish designs rooted in local cultural heritage.', 'Kami merupakan sebuah perniagaan yang bermula pada tahun 2014 dan memfokuskan kepada penghasilan beg dan pelbagai barangan kraf kreatif berasaskan kain batik dan kain pelikat. Setiap produk dihasilkan dengan menggabungkan keunikan corak tradisional, sentuhan seni dan kreativiti moden bagi menghasilkan produk yang menarik, praktikal serta mempunyai identiti warisan budaya tempatan.'];
const QUOTE = ['"Every piece of fabric tells a story, and every handcrafted creation reflects the timeless beauty of our heritage."', '"Setiap helaian kain membawa cerita, dan setiap hasil kraf mencerminkan keindahan warisan kita."'];
const ready = { id: 'RS-0001', name: 'Sample Tote', price: 180, image: 'https://res.cloudinary.com/mvnsfvvi/image/upload/v1793350613/cld-sample-4.jpg' };

const price = (p) => {
  const all = p.product_options.map((o) => o.price_override_myr ?? p.price_myr);
  const min = all.length ? Math.min(...all) : p.price_myr;
  return new Set(all).size > 1 ? T('From ' + rm(min), 'Dari ' + rm(min), 'b', 'harga') : `<b class="harga">${rm(min)}</b>`;
};
const lead = T('Ready in 2–4 weeks', 'Siap 2–4 minggu', 'span', 'tempoh');
const addBtn = (p, k) => p.product_options.length
  ? `<a class="btn kecil" href="${k}-detail.html">${T('Choose option', 'Buat pilihan')}</a>`
  : `<button class="btn kecil" data-add='${esc(JSON.stringify({ id: p.id, name: p.name, price: p.price_myr, img: img(p.image_urls[0], 200) }))}'>${T('Add to Cart', 'Tambah ke Troli')}</button>`;
const readyBtn = `<button class="btn kecil" data-one data-add='${esc(JSON.stringify({ id: ready.id, name: ready.name, price: ready.price, img: img(ready.image, 200), one: true }))}'>${T('Add to Cart', 'Tambah ke Troli')}</button>`;
const piece = (i, cols, rows) => `<span class="cebis" aria-hidden="true" data-slot="${i}" style="--c:${i % cols};--r:${Math.floor(i / cols)}"></span>`;
const slots = (cols, rows) => `<div class="kain" aria-hidden="true" style="--cols:${cols};--rows:${rows}">${Array.from({ length: cols * rows }, (_, i) => `<i style="--c:${i % cols};--r:${Math.floor(i / cols)}"></i>`).join('')}</div>`;
const photo = (p, w = 600) => `<img src="${img(p.image_urls[0], w)}" alt="${esc(p.name)}" loading="lazy">`;
const cta = (k) => `<div class="cta"><a class="btn" href="#pre-order">${T('Browse Pre-order', 'Lihat Pra-tempah')}</a><a class="btn garis" href="#ready-stock">${T('Shop Ready Stock', 'Beli Stok Sedia Ada')}</a></div>`;
const eyebrow = T('Batik & kain pelikat, handcrafted', 'Batik & kain pelikat, buatan tangan', 'p', 'mata');
const cara = `<div class="cara"><div><b>${T('Pre-order', 'Pra-tempah')}</b>${T('Choose a design. We sew it for you in 2–4 weeks.', 'Pilih rekaan. Kami jahit untuk anda dalam 2–4 minggu.')}</div><div><b>${T('Ready Stock', 'Stok Sedia Ada')}</b>${T('One of each pattern, ready now.', 'Satu sahaja setiap corak, sedia sekarang.')}</div></div>`;
const tentang = `<section class="bahagian dua">${T(...INTRO, 'p', 'intro')}${cara}</section>`;
const title = (id, en, ms, sen, sms) => `<div class="tajuk"><div>${T(en, ms, 'h2')}${T(sen, sms, 'p')}</div></div>`;
const PO = title('pre-order', 'Pre-order Collection', 'Koleksi Pra-tempah', 'Designs we sew to order.', 'Rekaan yang kami jahit mengikut tempahan.');
const RS = title('ready-stock', 'Ready now', 'Sedia sekarang', 'One-of-a-kind bags, each with its own batik pattern.', 'Beg satu-satunya, setiap satu dengan corak batik tersendiri.');
const info = (p, k) => `<h3><a href="${k}-detail.html">${esc(p.name)}</a></h3>${price(p)}${lead}`;
const infoReady = `<h3>${ready.name}</h3><b class="harga">${rm(ready.price)}</b>${T('Only one', 'Satu sahaja', 'span', 'tempoh')}`;

// Langsir B: dua belah, setiap satu 8 lipatan. --k dikira dari tepi luar ke tengah.
const langsir = `<div class="langsir" aria-hidden="true">${['kiri', 'kanan'].map((b) => `<div class="${b}">${Array.from({ length: 8 }, (_, k) => `<i class="${k % 2 ? 'ganjil' : 'genap'}" style="--k:${k}"></i>`).join('')}</div>`).join('')}<b class="rel"></b></div>`;
const homes = {
  a: () => `<section class="hero"><div class="teks">${eyebrow}${T(...HEAD, 'h1')}${cta('a')}</div>${slots(3, 2)}</section>
<section id="pre-order" class="bahagian">${PO}<div class="grid">${products.map((p, i) => `<article class="kad"><a class="foto" tabindex="-1" aria-hidden="true" href="a-detail.html">${piece([1, 0, 2, 4, 3][i], 3, 2)}${photo(p)}</a><div class="info">${info(p, 'a')}${T(p.description_en, p.description_ms, 'p', 'desk')}</div>${addBtn(p, 'a')}</article>`).join('')}</div></section>
${tentang}
<section id="ready-stock" class="bahagian">${RS}<div class="grid"><article class="kad"><div class="foto">${piece(5, 3, 2)}<img src="${img(ready.image, 600)}" alt="${ready.name}" loading="lazy"></div><div class="info">${infoReady}</div>${readyBtn}</article></div></section>`,
  b: () => `<section class="babak"><div class="pentas"><div class="dedah" id="pre-order">${PO}<div class="lorong">${products.map((p) => `<article class="kad"><a class="foto" tabindex="-1" aria-hidden="true" href="b-detail.html">${photo(p)}</a>${info(p, 'b')}${addBtn(p, 'b')}</article>`).join('')}</div></div>
${slots(3, 2)}${langsir}<div class="panel">${eyebrow}${T(...HEAD, 'h1')}${cta('b')}</div></div></section>
<section class="bahagian dua">${T(...INTRO, 'p', 'intro')}${cara}</section>
<section id="ready-stock" class="bahagian">${RS}<div class="grid"><article class="kad mendatar"><div class="foto"><img src="${img(ready.image, 600)}" alt="${ready.name}" loading="lazy"></div><div>${infoReady}${readyBtn}</div></article></div></section>`,
  c: () => {
    const cell = (inner, foto, i, id) => `<article class="petak${i % 2 ? ' balik' : ''}"${id ? ` id="${id}"` : ''}><div class="foto">${foto}</div><div class="maklumat">${inner}</div><div class="p1">${piece([1, 9, 2, 8, 0, 4][i], 4, 3)}</div><div class="p2">${piece([5, 10, 6, 11, 3, 7][i], 4, 3)}</div></article>`;
    return `<section class="hero"><div class="teks">${eyebrow}${T(...HEAD, 'h1')}${cta('c')}</div>${slots(4, 3)}</section>
<section id="pre-order" class="bahagian">${PO}<div class="mozek">${products.map((p, i) => cell(info(p, 'c') + addBtn(p, 'c'), photo(p), i)).join('')}${cell(infoReady + readyBtn, `<img src="${img(ready.image, 600)}" alt="${ready.name}" loading="lazy">`, 5, 'ready-stock')}</div></section>
${tentang}`;
  },
};

const detail = (k) => {
  const p = products.find((x) => x.id === 'p3');
  const opts = [...p.product_options].sort((a, b) => a.sort_order - b.sort_order);
  const ms = ['Dengan lapisan kalis air', 'Tanpa lapisan kalis air'];
  return `<nav class="serbuk"><a href="${k}-home.html">${T('Home', 'Utama')}</a> › <a href="${k}-home.html#pre-order">${T('Pre-order', 'Pra-tempah')}</a> › <span>${p.name}</span></nav>
<section class="butiran" data-produk='${esc(JSON.stringify({ id: p.id, name: p.name, price: p.price_myr, img: img(p.image_urls[0], 200) }))}'>
<div class="galeri"><div class="bingkai"><img id="utama" src="${img(p.image_urls[0], 1000)}" alt="${p.name}"></div><div class="kecilan">${p.image_urls.map((u, i) => `<button data-foto="${img(u, 1000)}" aria-label="Photo ${i + 1}"${i ? '' : ' aria-current="true"'}><img src="${img(u, 160)}" alt=""></button>`).join('')}</div></div>
<div class="beli"><span class="lencana">${T('Pre-order', 'Pra-tempah')}</span><h1>${p.name}</h1><div class="hargabesar" data-harga></div>${lead}
<fieldset id="pilihan"><legend>${T('Option', 'Pilihan')}</legend>${opts.map((o, i) => `<label><input type="radio" name="o" value="${i}" data-p="${o.price_override_myr ?? p.price_myr}"><span>${T(o.label, ms[i])}<small>${rm(o.price_override_myr ?? p.price_myr)}</small></span></label>`).join('')}<p class="ralat" role="alert" hidden>${T('Please choose an option first.', 'Sila buat pilihan dahulu.')}</p></fieldset>
<div class="kuantiti"><span>${T('Quantity', 'Kuantiti')}</span><div class="kira"><button data-q="-1" aria-label="Decrease quantity">−</button><output>1</output><button data-q="1" aria-label="Increase quantity">+</button></div></div>
<div class="tindakan"><button class="btn" data-beli>${T('Add to Cart', 'Tambah ke Troli')}</button><button class="btn garis" data-wa-terus>${T('Order via WhatsApp', 'Pesan via WhatsApp')}</button></div>
${T(p.description_en, p.description_ms, 'p', 'penuh')}${T('Delivery fee is confirmed with you on WhatsApp.', 'Kos penghantaran disahkan melalui WhatsApp.', 'p', 'nota')}</div></section>
<div class="bar"><div><b data-harga></b>${lead}</div><button class="btn" data-beli>${T('Add to Cart', 'Tambah ke Troli')}</button></div>`;
};

const base = `
:root{--midnight:#06141B;--deep:#11212D;--dusk:#253745;--steel:#4A5C6A;--silver:#9BA8AB;--mist:#CCD0CF;--merah:#C8323C;--emas:#EBB03C;
--bg:var(--mist);--fg:var(--midnight);--sub:var(--dusk);--garis:var(--silver);--utama:var(--deep);--utama-t:var(--mist);--kain:url("${cloth}")}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:80px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 "Work Sans",sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Fraunces,serif;font-weight:500;line-height:1.1;margin:0}h1{font-size:clamp(34px,5vw,64px);letter-spacing:-.01em;text-wrap:balance}h2{font-size:clamp(28px,3.2vw,40px)}h3{font-size:19px;line-height:1.25}
p{margin:0}a{color:inherit}img{display:block;max-width:100%}button{font:inherit;color:inherit}
:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.kepala{position:sticky;top:0;z-index:50;height:64px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 max(16px,calc(50vw - 600px));background:var(--bg);border-bottom:1px solid var(--garis)}
.jenama{font:500 20px Fraunces,serif;text-decoration:none;white-space:nowrap}.kepala nav{display:none;gap:32px}.kepala nav a{text-decoration:none;font-size:14px;font-weight:500;padding:12px 0}
.alat{display:flex;gap:4px}.alat button{min-width:44px;height:44px;border:0;background:none;font-size:13px;font-weight:600;cursor:pointer}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 24px;border:1px solid var(--utama);background:var(--utama);color:var(--utama-t);font-size:15px;font-weight:600;text-decoration:none;text-align:center;cursor:pointer}
.btn.garis{background:transparent;color:var(--fg);border-color:var(--fg)}.btn.kecil{min-height:44px;padding:8px 14px;font-size:14px;width:100%;margin-top:10px}.btn:disabled{opacity:.6;cursor:default}
.mata{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;margin-bottom:12px}
.cta{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}.intro{color:var(--sub);max-width:62ch}
.bahagian{max-width:1240px;margin:0 auto;padding:48px 20px}.tajuk{margin-bottom:24px}.tajuk p{color:var(--sub);margin-top:6px}
.kad{display:flex;flex-direction:column;min-width:0}.kad h3 a,.petak h3 a{text-decoration:none}.kad .btn.kecil{margin-top:auto}
.harga{font-size:16px;font-weight:600;margin-top:4px}.tempoh{display:block;font-size:13px;color:var(--sub);margin:2px 0 8px}
.desk{font-size:14px;color:var(--sub);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:12px}
.foto{position:relative;display:block}.foto img{width:100%;height:100%;object-fit:cover}
.kain{position:relative;display:grid;grid-template-columns:repeat(var(--cols),1fr);background:var(--deep)}
.kain i,.cebis{display:block;background-image:var(--kain);background-size:calc(var(--cols)*100%) calc(var(--rows)*100%);background-position:calc(var(--c)/(var(--cols) - 1)*100%) calc(var(--r)/(var(--rows) - 1)*100%)}
.cebis{position:absolute;inset:0;pointer-events:none}
.cara{max-width:1240px;margin:0 auto;padding:0 20px;display:grid;gap:12px}.cara>div{border-top:2px solid var(--merah);padding-top:10px}.cara>div+div{border-color:var(--emas)}.cara b{display:block;font-size:17px;font-family:Fraunces,serif;font-weight:500}.cara div>span{color:var(--sub);font-size:15px}
.bahagian.dua{display:grid;gap:32px}.dua .cara{padding:0;margin:0}.petikan{background:var(--midnight);color:var(--mist);text-align:center;padding:64px 24px}.petikan p{font:italic 400 clamp(22px,3vw,34px)/1.4 Fraunces,serif;max-width:24em;margin:0 auto}
footer{background:var(--midnight);color:var(--mist);padding:32px 24px 48px;font-size:14px;border-top:1px solid var(--dusk);text-align:center}
.serbuk{max-width:1240px;margin:0 auto;padding:16px 20px;font-size:14px;color:var(--sub)}.serbuk a{display:inline-block;padding:8px 0}
.butiran{max-width:1240px;margin:0 auto;padding:0 20px 64px;display:grid;gap:28px}.bingkai{aspect-ratio:4/5}.bingkai img{width:100%;height:100%;object-fit:cover}
.kecilan{display:flex;gap:8px;margin-top:10px}.kecilan button{width:64px;height:80px;padding:0;border:2px solid transparent;background:none;cursor:pointer}.kecilan [aria-current]{border-color:var(--fg)}.kecilan img{width:100%;height:100%;object-fit:cover}
.beli h1{font-size:clamp(32px,4vw,50px);margin:10px 0 8px}.hargabesar{font:500 28px Fraunces,serif}.lencana{display:inline-block;font-size:12px;font-weight:600;border:1px solid var(--fg);padding:4px 10px}
fieldset{border:0;padding:0;margin:20px 0;scroll-margin-top:90px}legend{font-weight:600;padding:0;margin-bottom:8px}fieldset label{display:block;margin-bottom:8px;position:relative}fieldset input{position:absolute;opacity:0}
fieldset label>span{display:flex;justify-content:space-between;gap:12px;align-items:center;min-height:52px;padding:10px 16px;border:1px solid var(--steel);cursor:pointer}fieldset small{font-size:15px;font-weight:600;white-space:nowrap}
input:checked+span{border-color:var(--fg);box-shadow:inset 0 0 0 2px var(--fg);font-weight:600}input:focus-visible+span{outline:2px solid;outline-offset:3px}
.ralat{font-weight:600;border-left:4px solid var(--merah);padding:8px 12px;margin-top:8px}.perlu label>span{border-color:var(--merah);box-shadow:inset 0 0 0 1px var(--merah)}
.kuantiti{display:flex;align-items:center;gap:20px;margin-bottom:20px}.kira{display:flex;align-items:center;border:1px solid var(--steel)}.kira button{width:44px;height:44px;border:0;background:none;font-size:20px;cursor:pointer}.kira output{min-width:28px;text-align:center;font-weight:600}
.tindakan{display:grid;gap:10px}.penuh{margin-top:24px;color:var(--sub);max-width:60ch}.nota{margin-top:12px;font-size:14px;color:var(--sub)}
.bar{position:fixed;inset:auto 0 0;z-index:40;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--garis)}.bar b{font:500 20px Fraunces,serif}.bar .tempoh{margin:0}.bar .btn{flex:1;max-width:220px}
.detail footer{padding-bottom:120px}
dialog{margin:0 0 0 auto;width:min(420px,100%);height:100dvh;max-height:none;max-width:none;border:0;padding:0;background:var(--bg);color:var(--fg)}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:rgb(6 20 27/.6)}
.dk{display:flex;justify-content:space-between;align-items:center;padding:10px 20px;border-bottom:1px solid var(--garis)}.dk button{width:44px;height:44px;border:0;background:none;font-size:20px;cursor:pointer}
.senarai{flex:1;overflow:auto;padding:4px 20px}.baris{display:grid;grid-template-columns:72px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--garis)}.baris img{width:72px;height:90px;object-fit:cover}.baris p{font-size:14px;color:var(--sub)}.baris .bawah{display:flex;justify-content:space-between;align-items:center;margin-top:8px}.buang{border:0;background:none;min-height:44px;padding:0 6px;text-decoration:underline;font-size:14px;cursor:pointer}
.df{padding:16px 20px 24px;border-top:1px solid var(--garis);display:grid;gap:10px}.df>div{display:flex;justify-content:space-between;font-weight:600}.df p{font-size:14px;color:var(--sub)}.kosong{padding:48px 0;display:grid;gap:12px;text-align:center}
#makluman{position:fixed;left:50%;bottom:96px;translate:-50% 0;z-index:60;background:var(--midnight);color:var(--mist);border:1px solid var(--silver);padding:12px 18px;font-size:14px;width:max-content;max-width:90vw}
[hidden]{display:none!important}
@media(min-width:768px){.kepala nav{display:flex}.jenama{font-size:24px}.cara{grid-template-columns:1fr 1fr;gap:32px}.butiran{grid-template-columns:1fr 1fr;gap:64px;align-items:start;padding-top:12px}.tindakan{grid-template-columns:1fr 1fr}.bar{display:none}.detail footer{padding-bottom:48px}}
@media(min-width:768px){.bahagian.dua{grid-template-columns:1fr 1fr;gap:64px}.dua .cara{grid-template-columns:1fr;gap:20px}}
@media(max-width:380px){.cta .btn{flex:1 1 100%}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
/* Cebisan terbang dari kain ke tempatnya (A dan C). Tanpa sokongan, kain dan bingkai kekal statik. */
@keyframes mendarat{0%{transform:translate(var(--dx),var(--dy)) scale(var(--s))}45%{transform:translate(calc(var(--dx)*.62 + var(--jx)),calc(var(--dy)*.6)) scale(var(--m)) rotate(var(--rot))}100%{transform:none}}
@keyframes pudar{to{opacity:0}}
@keyframes alun{0%,100%{translate:0 0}30%{translate:0 -7px}65%{translate:0 5px}}
@supports(animation-timeline:scroll()){@media(prefers-reduced-motion:no-preference){
.anim .cebis{transform-origin:0 0;will-change:transform;z-index:5;animation:mendarat linear both,alun 3.6s ease-in-out calc(var(--c)*.14s) 1;animation-timeline:scroll(root),auto;animation-range:0px var(--tamat),normal}
.anim .cebis::after{content:"";position:absolute;inset:0;background:inherit;filter:grayscale(1) brightness(.8);opacity:.5;animation:pudar linear both;animation-timeline:scroll(root);animation-range:0px 140px}
.anim .kain{background:none}.anim .kain i{visibility:hidden}.anim .foto img,.anim .tajuk>div,.anim .kad>:not(.foto),.anim .maklumat,.anim .dua>*,.anim .hero .teks>*{position:relative;z-index:6}.anim .tajuk>div{width:fit-content;padding:8px 12px;margin:-8px -12px}.anim .kad .info{flex:1;margin-top:-12px;padding-top:12px}.anim .tajuk>div,.anim .kad>:not(.foto):not(.btn),.anim .maklumat,.anim .dua>*{background-color:var(--bg)}
}}`;

const themes = {
  a: `
.hero{max-width:1240px;margin:0 auto;padding:24px 0 40px;display:grid;gap:24px}.hero .teks,.hero .intro{padding:0 20px}.hero .kain i{aspect-ratio:4/5}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:28px 14px}.kad .foto{aspect-ratio:4/5;margin-bottom:12px;--cols:3;--rows:2}.kad .foto{padding:7%}
.bingkai{position:relative;padding:5%;background:var(--kain) 50% 0/300% 200%}
@media(min-width:768px){.hero{grid-template-columns:5fr 6fr;grid-template-rows:1fr auto;gap:20px 56px;padding:56px 20px 64px}.hero .teks,.hero .intro{padding:0}.hero .teks{align-self:end}.hero .kain{grid-column:2;grid-row:1/3}.grid{grid-template-columns:repeat(3,1fr);gap:48px 28px}}`,
  b: `
:root{--bg:var(--midnight);--fg:var(--mist);--sub:var(--silver);--garis:var(--dusk);--utama:var(--emas);--utama-t:var(--midnight)}
.kain i{aspect-ratio:4/5}.pentas{display:flex;flex-direction:column}.panel{order:-2}.pentas .kain{order:-1}.panel{background:var(--midnight);padding:24px 20px}.dedah{padding:28px 0}.dedah .tajuk{padding:0 20px;margin-bottom:16px}.dedah .tajuk p{display:none}
.lorong{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 20px 12px;scroll-padding:20px}.lorong .kad{flex:0 0 min(62vw,250px);scroll-snap-align:start}.lorong .foto{aspect-ratio:4/5;margin-bottom:10px}
.grid{display:grid}.mendatar{display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:640px;align-items:center}.mendatar .foto{aspect-ratio:4/5}
.petikan{background:var(--deep)}
.bingkai{border-top:44px solid;border-bottom:44px solid;border-image:none;border-color:transparent;background:var(--kain) 0 0/260% auto border-box;padding:0}
@media(min-width:768px){.lorong{padding-inline:max(20px,calc(50vw - 600px));scroll-padding:max(20px,calc(50vw - 600px))}.dedah .tajuk{padding-inline:max(20px,calc(50vw - 600px))}}
/* Kain terbuka seperti langsir: terbelah di tengah, berlipat ke kiri dan kanan. Tambahan 75% skrin scroll. */
.langsir{display:none}
@keyframes lipat{from{transform:translate(0,0) scaleX(1) skewY(0deg)}to{transform:translate(var(--tx),var(--ty)) scaleX(var(--s)) skewY(var(--a))}}
@keyframes bayang{from{opacity:.4}to{opacity:1}}@keyframes panelhilang{to{transform:translateY(-60px);opacity:0;visibility:hidden}}
@supports(animation-timeline:view()){@media(prefers-reduced-motion:no-preference) and (min-height:620px){
.babak{--s:.09;--h:calc(100svh - 64px);--tepi:calc(50vw*var(--s) + 10px);height:calc(175svh - 64px);view-timeline:--babak block}.pentas{display:block;position:sticky;top:64px;height:var(--h);overflow:clip}
.dedah{position:absolute;inset:26px 0;display:flex;flex-direction:column;justify-content:center;padding:0}.dedah .tajuk{padding-inline:max(var(--tepi),calc(50vw - 600px))}
.lorong{padding-inline:max(var(--tepi),calc(50vw - 600px));scroll-padding:max(var(--tepi),calc(50vw - 600px))}.lorong .foto{height:min(44svh,330px);aspect-ratio:auto}
.pentas .kain{display:none}
.langsir{--w:max(100vw,calc(var(--h)*1.2));--l:calc(50vw/8);--t:18px;display:block;position:absolute;inset:0;z-index:2;pointer-events:none}
.langsir i{position:absolute;top:calc(var(--t)*-1);bottom:22px;width:calc(var(--l) + 2px);background:var(--kain) calc(var(--x)*-1) 100%/var(--w) auto;will-change:transform;animation:lipat ease-in-out both;animation-timeline:--babak;animation-range:contain 14% contain 94%}
.langsir i::after{content:"";position:absolute;inset:0;animation:bayang linear both;animation-timeline:--babak;animation-range:contain 0% contain 60%}
.langsir .kiri i{left:calc(var(--k)*var(--l));--x:calc((var(--w) - 100vw)/2 + var(--k)*var(--l));transform-origin:0 0;--tx:calc(var(--k)*(var(--s) - 1)*var(--l))}
.langsir .kanan i{right:calc(var(--k)*var(--l));--x:calc((var(--w) - 100vw)/2 + 100vw - (var(--k) + 1)*var(--l) - 2px);transform-origin:100% 0;--tx:calc(var(--k)*(1 - var(--s))*var(--l))}
.langsir .genap{--ty:0px}.langsir .ganjil{--ty:calc(var(--l)*.158)}
.kiri .genap,.kanan .ganjil{--a:9deg}.kiri .ganjil,.kanan .genap{--a:-9deg}
.kiri .genap::after,.kanan .ganjil::after{background:linear-gradient(90deg,rgb(6 20 27/.8),transparent 65%)}
.kiri .ganjil::after,.kanan .genap::after{background:linear-gradient(270deg,rgb(6 20 27/.8),transparent 65%)}
.rel{position:absolute;inset:0 0 auto;height:8px;background:linear-gradient(var(--emas),#8a6420)}
.panel{position:absolute;z-index:3;left:20px;right:20px;bottom:9svh;max-width:560px;margin:auto;border:1px solid var(--emas);animation:panelhilang linear both;animation-timeline:--babak;animation-range:contain 2% contain 18%}
.pentas:has(.dedah :focus-visible) :is(.langsir i,.panel){visibility:hidden}
@media(min-width:768px){.babak{--s:.15}.panel{left:max(40px,calc(50vw - 600px));right:auto;margin:0;width:520px;padding:36px;bottom:12svh}}}}`,
  c: `
:root{--bg:var(--mist)}
.hero{max-width:1240px;margin:0 auto;padding:24px 0 40px;display:grid;gap:24px}.hero .teks,.hero .intro{padding:0 20px}.hero .kain i{aspect-ratio:9/10}
.btn:not(.garis){border-bottom:3px solid var(--emas)}
.mozek{display:grid;gap:0;border:1px solid var(--steel)}.petak{display:grid;background:var(--mist);outline:2px dashed var(--steel);outline-offset:-1px}
.petak{grid-template:"f f m m" 1fr "f f p q" auto/minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}.petak .foto{grid-area:f;min-height:270px}.petak .foto img{position:absolute!important;inset:0}.maklumat{grid-area:m;padding:16px 14px;display:flex;flex-direction:column;align-items:flex-start}.maklumat .btn{margin-top:auto}
.p1,.p2{position:relative;align-self:end;aspect-ratio:9/10;--cols:4;--rows:3}.p1{grid-area:p}.p2{grid-area:q}.p1::after,.p2::after{content:"";position:absolute;inset:4px;border:1.5px dashed var(--mist);z-index:6;pointer-events:none}
.petak.balik{grid-template-areas:"m m f f" "p q f f"}
.bingkai{position:relative}.galeri::after{content:"";display:block;height:72px;margin-top:12px;background:var(--kain) 0 0/720px auto;outline:1.5px dashed var(--mist);outline-offset:-6px}
@media(min-width:768px){.hero{grid-template-columns:5fr 6fr;grid-template-rows:1fr auto;gap:20px 56px;padding:56px 20px 64px}.hero .teks,.hero .intro{padding:0}.hero .teks{align-self:end}.hero .kain{grid-column:2;grid-row:1/3;align-self:center}.mozek{grid-template-columns:1fr 1fr}.petak .foto{min-height:380px}.maklumat{padding:28px 24px}}`,
};
const names = { a: 'A · Bingkai Kain', b: 'B · Tirai Malam', c: 'C · Kain Perca' };

const js = `
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let lang=store.get('proto-lang','en'),cart=store.get('proto-cart',[]);const L=(en,ms)=>lang==='en'?en:ms,rm=n=>'RM '+(Number.isInteger(n)?n:n.toFixed(2));
const kain=document.body.dataset.gaya;
// Animasi: ukur jarak setiap cebisan dari kain ke tempat mendarat
function ukur(){const p=$$('.cebis');if(!p.length||!CSS.supports('animation-timeline: scroll()')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 root.classList.remove('anim');const slot=$$('.hero .kain i').map(e=>e.getBoundingClientRect());
 const d=p.map(e=>[e,e.getBoundingClientRect(),slot[+e.dataset.slot]]);
 d.forEach(([e,h,s],i)=>{const k=s.width/h.width*1.008,top=h.top+scrollY,v={dx:s.left-h.left+'px',dy:s.top-h.top+'px',s:k,m:(k+1)/2,jx:(i%2?-1:1)*Math.min(innerWidth*.05,50)+'px',rot:(i%2?-1:1)*(6+i%3*3)+'deg',tamat:Math.max(220,top-innerHeight*.45)+'px'};for(const n in v)e.style.setProperty('--'+n,v[n]);});
 root.classList.add('anim');}
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;ukur()}});addEventListener('load',ukur);document.fonts?.ready.then(ukur);
function bahasa(){root.lang=lang;$$('[data-en]').forEach(e=>e.textContent=e.dataset[lang]);$('#bahasa').textContent=lang==='en'?'BM':'EN';$('#bahasa').setAttribute('aria-label',L('Tukar ke Bahasa Melayu','Switch to English'));harga();troli();ukur();}
$('#bahasa').onclick=()=>{lang=lang==='en'?'ms':'en';store.set('proto-lang',lang);bahasa()};
let t;function maklum(s){const m=$('#makluman');($('dialog[open]')||document.body).append(m);m.textContent=s;m.hidden=false;clearTimeout(t);t=setTimeout(()=>m.hidden=true,3500)}
const wa=()=>maklum(L('Prototype: WhatsApp would open here.','Prototaip: WhatsApp akan dibuka di sini.'));
function tambah(x,q=1){const k=x.id+(x.opt?.[0]??''),l=cart.find(c=>c.k===k);if(l){if(!l.one)l.q+=q}else cart.push({...x,k,q});simpan();if(!$('dialog').open)$('dialog').showModal()}
function simpan(){store.set('proto-cart',cart);troli()}
function troli(){const n=cart.reduce((a,c)=>a+c.q,0);$('#troli').textContent=L('Cart','Troli')+' ('+n+')';$('#dt').textContent=L('Your Cart','Troli Anda');
 const s=$('.senarai');s.replaceChildren();$('.df').hidden=!cart.length;
 if(!cart.length){const d=document.createElement('div');d.className='kosong';d.innerHTML='<h3></h3><a class="btn"></a><a class="btn garis"></a>';d.children[0].textContent=L('Your cart is empty','Troli anda kosong');d.children[1].textContent=L('Browse Pre-order','Lihat Pra-tempah');d.children[1].href=kain+'-home.html#pre-order';d.children[2].textContent=L('Shop Ready Stock','Beli Stok Sedia Ada');d.children[2].href=kain+'-home.html#ready-stock';d.onclick=e=>{if(e.target.matches('a'))$('dialog').close()};s.append(d);return}
 for(const c of cart){const b=document.createElement('div');b.className='baris';b.innerHTML='<img alt=""><div><h3></h3><p></p><p></p><div class="bawah"><div class="kira"><button aria-label="-">−</button><output></output><button aria-label="+">+</button></div><button class="buang"></button></div></div>';
  $('img',b).src=c.img;$('h3',b).textContent=c.name;const [o,h]=$$('p',b);o.textContent=c.opt?L(...c.opt):c.one?L('Only one','Satu sahaja'):'';h.textContent=c.q>1?c.q+' × '+rm(c.price)+' = '+rm(+(c.q*c.price).toFixed(2)):rm(c.price);
  $('output',b).textContent=c.q;const [m,p]=$$('.kira button',b);m.onclick=()=>{c.q>1?c.q--:cart=cart.filter(x=>x!==c);simpan()};p.onclick=()=>{c.q++;simpan()};if(c.one)$('.kira',b).style.visibility='hidden';
  $('.buang',b).textContent=L('Remove','Buang');$('.buang',b).onclick=()=>{cart=cart.filter(x=>x!==c);simpan()};s.append(b)}
 $('#jumlah').textContent='RM '+cart.reduce((a,c)=>a+c.q*c.price,0).toFixed(2)}
$('#troli').onclick=()=>$('dialog').showModal();$('#tutup').onclick=()=>$('dialog').close();$('dialog').onclick=e=>{if(e.target===e.currentTarget)e.currentTarget.close()};$('#wa').onclick=wa;
$('dialog').addEventListener('toggle',()=>document.body.style.overflow=$('dialog').open?'hidden':'');$('dialog').addEventListener('close',()=>document.body.style.overflow='');
$$('[data-add]').forEach(b=>b.onclick=()=>tambah(JSON.parse(b.dataset.add)));
// Page detail
const pd=$('.butiran');let q=1;const pilih=()=>$('input[name=o]:checked');
function harga(){if(!pd)return;const all=$$('input[name=o]').map(i=>+i.dataset.p),c=pilih();$$('[data-harga]').forEach(e=>e.textContent=c?rm(+c.dataset.p):L('From ','Dari ')+rm(Math.min(...all)))}
function sah(){if(pilih())return true;const f=$('#pilihan');f.classList.add('perlu');$('.ralat').hidden=false;f.scrollIntoView({block:'center'});$('input[name=o]').focus({preventScroll:true});return false}
if(pd){$$('input[name=o]').forEach(i=>i.onchange=()=>{$('#pilihan').classList.remove('perlu');$('.ralat').hidden=true;harga()});
 $$('[data-q]').forEach(b=>b.onclick=()=>{q=Math.max(1,q+ +b.dataset.q);$('.kuantiti output').textContent=q});
 $$('[data-beli]').forEach(b=>b.onclick=()=>{if(!sah())return;const c=pilih(),s=$('[data-en]',c.parentElement);tambah({...JSON.parse(pd.dataset.produk),price:+c.dataset.p,opt:[s.dataset.en,s.dataset.ms]},q)});
 $('[data-wa-terus]').onclick=()=>{if(sah())wa()};
 $$('[data-foto]').forEach(b=>b.onclick=()=>{$('#utama').src=b.dataset.foto;$$('[data-foto]').forEach(x=>x.removeAttribute('aria-current'));b.setAttribute('aria-current','true')})}
// B: pautan Pre-order menuju ke hujung babak, selepas tirai terbuka
const babak=$('.babak');if(babak){const ke=b=>{const s=babak.offsetHeight-$('.pentas').offsetHeight;scrollTo({top:s>50?s:$('#pre-order').offsetTop-64,behavior:b})};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href$="#pre-order"]');if(a){e.preventDefault();ke('smooth')}});if(location.hash==='#pre-order')addEventListener('load',()=>ke('instant'))}
bahasa()})();`;

for (const k of ['a', 'b', 'c']) for (const page of ['home', 'detail']) {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Prototaip ${names[k]} · ${page}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;1,400&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>${base}${themes[k]}</style></head>
<body class="${page}" data-gaya="${k}">
<header class="kepala"><a class="jenama" href="${k}-home.html">Fat_Rahz Batik</a><nav><a href="${k}-home.html#pre-order">${T('Pre-order', 'Pra-tempah')}</a><a href="${k}-home.html#ready-stock">${T('Ready Stock', 'Stok Sedia Ada')}</a></nav><div class="alat"><button id="bahasa">BM</button><button id="troli">Cart (0)</button></div></header>
<main>${page === 'home' ? homes[k]() : detail(k)}</main>
${page === 'home' ? `<section class="petikan">${T(...QUOTE, 'p')}</section>` : ''}
<footer>Fat_Rahz Batik · Terengganu &amp; Damansara, PJ</footer>
<dialog aria-labelledby="dt"><div class="dk"><h2 id="dt" style="font-size:22px">Your Cart</h2><button id="tutup" aria-label="Close">✕</button></div><div class="senarai"></div><div class="df"><div>${T('Subtotal', 'Jumlah kecil')}<span id="jumlah"></span></div>${T('Delivery fee will be confirmed with you on WhatsApp.', 'Kos penghantaran akan disahkan dengan anda melalui WhatsApp.', 'p')}<button class="btn" id="wa">${T('Order via WhatsApp', 'Pesan via WhatsApp')}</button></div></dialog>
<div id="makluman" role="status" hidden></div>
<script>${js}</script></body></html>`;
  fs.writeFileSync(at(`${k}-${page}.html`), html);
  console.log(`${k}-${page}.html`, (html.length / 1024).toFixed(0) + 'KB');
}
