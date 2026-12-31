# Requirements: penambahbaikan UI/UX

Tarikh: 31 Disember 2026. Berdasarkan [`audit.md`](audit.md), [`research-batik.md`](research-batik.md) dan jawapan pemilik. Nombor "Audit" merujuk nombor masalah dalam audit.

## Keputusan pemilik

| Perkara | Keputusan |
| --- | --- |
| Keutamaan jualan | **Pre-order** dahulu, Ready Stock kedua |
| Butang utama | **Add to Cart** |
| Bahasa asal | **Inggeris**, dengan pilihan BM |
| Gambar | Guna gambar contoh dahulu kerana database ialah **staging** |
| Warna | Kekalkan warna sedia ada, tambah jika perlu |
| Animasi kain | **Dibatalkan** (31 Disember 2026). Diganti gambar kain batik yang tidak bergerak sebagai latar pengenalan home |
| Gaya | Sinematik, macam foto kempen e-commerce. Jangan nampak seperti rekaan AI |
| 3D | Tiada buat masa ini |
| Prototaip | **B, Tirai Malam** (latar gelap, butang emas) |
| Cara kain terbuka (tidak lagi digunakan) | **Seperti langsir**: terbelah di tengah, berlipat ke kiri dan kanan, produk ada di belakangnya. Keputusan ini menggantikan peringkat 3 dan 4 dalam jadual R1 |
| Kain dalam animasi | **Batik sahaja**, warna A (merah `#C8323C` dan emas `#EBB03C`). Tiada petak pelikat kerana syarikat lebih fokus kepada batik |

Catatan:
- Pemilik menyebut lima warna, tetapi projek ada **enam**: midnight, deep, dusk, steel, silver dan mist. Dokumen ini menganggap keenam-enamnya kekal.
- Audit 4 (kandungan ujian) bukan lagi masalah segera kerana database ialah staging. Kandungan sebenar mesti dimasukkan sebelum pelancaran.

## R1. Animasi kain batik di home (DIBATALKAN)

> Dibatalkan oleh pemilik. Bahagian ini disimpan sebagai rekod sahaja.

**Matlamat:** pelanggan nampak batik sebaik sahaja web dibuka, kemudian scroll membawa mereka terus ke produk.

**Jalan cerita**

| Peringkat | Apa yang pelanggan nampak |
| --- | --- |
| 1. Buka web | Kain batik memenuhi ruang visual hero. Tajuk dan butang sudah boleh dilihat dan ditekan. Kain beralun sedikit |
| 2. Mula scroll | Warna motif menjadi lebih kaya, lapisan demi lapisan |
| 3. Kain pecah | Kain berpisah ikut bahagian sebenar: kepala, badan, sempadan dan tepi |
| 4. Masuk ke home | Cebisan bergerak ke bawah dan menjadi bingkai kad Pre-order. |

**Syarat**
- R1.1 Animasi ikut scroll pelanggan, ke depan dan ke belakang. Ia tidak merampas scroll atau memaksa pelanggan menunggu.
- R1.2 Panjang animasi tidak melebihi satu skrin scroll tambahan di telefon.
- R1.3 Tajuk, teks pengenalan dan butang "Browse Pre-order" boleh digunakan sejak awal. Ayat pemilik tidak diubah.
- R1.4 Motif ikut kajian: pucuk rebung di kepala, bunga menjalar di tepi, bunga kecil di badan. Motif dilukis sendiri. Tiada petak kain pelikat.
- R1.5 Tiada teks atau gambar yang mendakwa kedai melilin, mencelup atau merebus kain.
- R1.6 Pelanggan yang memilih "reduce motion" nampak kain statik dan terus ke produk.
- R1.7 Browser lama yang tidak menyokong animasi nampak versi statik yang lengkap.
- R1.8 Animasi hanya di home, dan hiasan disembunyikan daripada pembaca skrin.

**Prestasi**
- Hanya gerakkan `transform` dan `opacity`.
- Kain ialah gambar 2D atau SVG yang dipotong, tanpa 3D, video atau library animasi baharu.
- Sasaran: aset animasi bawah 200 KB di telefon, dan LCP 2.5 saat atau kurang.
- Gambar kain utama tidak bermula dengan `opacity: 0`, supaya paparan pertama tidak lambat.

**Pendekatan teknikal dicadangkan:** CSS scroll-driven animation dengan `@supports`. Ia disokong Chrome 115+, Safari dan iOS 26+, dan Firefox 159+ ([caniuse](https://caniuse.com/mdn-css_properties_animation-timeline_scroll)). iPhone dengan iOS lebih lama akan nampak versi statik. Jika itu tidak memadai, skrip kecil boleh ditambah selepas prototaip diuji.

## R2. Home mengutamakan Pre-order (Audit 3, 5, 6, 9, 17)

- R2.1 Susunan baru: hero kain batik, Pre-order, Ready Stock, petikan, footer.
- R2.2 Slider lama dibuang. Animasi kain dan kad Pre-order mengambil tempatnya.
- R2.3 Beza dua cara beli diterangkan ringkas: Pre-order siap 2–4 minggu, Ready Stock satu sahaja setiap corak.

## R3. Kad produk (Audit 7, 9)

- R3.1 Harga terus di bawah nama. Deskripsi paling banyak dua baris.
- R3.2 Kad pre-order memaparkan "2–4 weeks" / "2–4 minggu".
- R3.3 Tinggi kad dalam satu baris sekata.

## R4. Page detail (Audit 2, 10, 11, 13)

- R4.1 **Add to Cart** ialah butang penuh. **Order via WhatsApp** ialah butang bergaris.
- R4.2 Di telefon, bar bawah yang melekat memaparkan harga dan Add to Cart.
- R4.3 Jika pilihan belum dibuat, menekan butang membawa pelanggan ke bahagian pilihan dan menyerlahkannya.
- R4.4 Semua kawasan sentuh sekurang-kurangnya 44px.

## R5. Troli (Audit 1, 12, 13, 14, 15, 16)

- R5.1 Troli kekal selepas refresh. Harga dan stok disemak semula apabila dipulihkan.
- R5.2 Setiap baris menunjukkan harga seunit dan jumlah, dalam troli dan mesej WhatsApp.
- R5.3 Troli tertutup dengan Escape, menerima fokus apabila dibuka dan mengunci page di belakang.
- R5.4 Troli kosong ada butang ke Pre-order dan Ready Stock.
- R5.5 Pesanan akhir tetap melalui WhatsApp.

## R6. Bahasa (Audit 1, 8)

- R6.1 Lawatan pertama dalam Inggeris. Pilihan BM diingati selepas refresh.
- R6.2 Tiada teks Inggeris tertinggal dalam mod BM, termasuk breadcrumb, nota tempoh dan page beg terjual.
- R6.3 `<html lang>` ikut bahasa semasa.

## R7. Warna (Audit 21)

- R7.1 Enam warna sedia ada kekal untuk teks, butang dan latar.
- R7.2 Paling banyak **dua warna aksen** boleh ditambah, diinspirasikan batik Terengganu yang terang. Setiap prototaip mencadangkan pilihannya, dan pemilik memilih.
- R7.3 Aksen untuk motif dan serlahan kecil sahaja. Semua teks mesti lulus kontras 4.5:1.
- R7.4 Jika aksen dipilih, ujian palet dan dokumen warna dikemas kini sekali.

## R8. Kemasan (Audit 18, 19, 20)

- R8.1 Link yang dikongsi memaparkan gambar dan nama produk.
- R8.2 Tajuk dan metadata menyebut "batik and kain pelikat".
- R8.3 Page About boleh menerima foto sebenar kemudian.

## Yang tidak boleh berubah

- Pesanan melalui WhatsApp sahaja, tanpa payment gateway.
- Semua teks ada EN dan BM.
- Tagline, pengenalan home dan teks "Who We Are".
- Tiada scroll ke tepi dari 320px hingga 1440px.
- Admin dan database di luar skop kerja ini.

## Susunan kerja

1. **Prototaip:** tiga gaya untuk home (termasuk R1) dan page detail, sebagai HTML dalam `docs/prototypes/`.
2. **Pemilik pilih** satu gaya dan warna aksen.
3. **Bina asas dahulu:** R4, R5, R6.
4. **Bina rupa:** R2, R3, R7.
5. **Bina animasi:** R1, kemudian uji pada telefon sebenar.
6. **Kemasan:** R8.

Asas dibina sebelum animasi supaya pelanggan tetap boleh membeli jika animasi perlu diubah.
