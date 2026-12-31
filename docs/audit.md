# Audit UI/UX: Fat_Rahz Batik

Tarikh: 31 Disember 2026. Skop: semua page awam. Admin tidak diaudit.

Fokus: pelanggan yang guna telefon dan membuat pesanan melalui WhatsApp.

Sumber: kod app, `README.md`, `.kiro/steering/`, screenshot dalam [`docs/before/`](before/), dan semakan pada app yang berjalan (skrin 390 × 844). Tiada ujian dengan pelanggan sebenar dan tiada data analitik, jadi keutamaan di bawah ialah penilaian reka bentuk, bukan ukuran jualan.

## Ringkasan

Asas app ini kukuh: aliran pesanan jelas, kod kemas, dan tiada page yang melimpah ke tepi pada saiz yang dirakam. Masalah terbesar ada tiga:

1. **Pelanggan boleh hilang troli.** Refresh page mengosongkan troli dan menukar bahasa kembali ke Inggeris.
2. **Butang pesan jauh di bawah.** Pada page detail di telefon, butang WhatsApp tidak kelihatan tanpa scroll.
3. **Produk lambat kelihatan dan ada kandungan ujian.** Skrin pertama home tiada gambar produk, dan beberapa item masih guna gambar makanan.

## Apa yang dah bagus (kekalkan)

- **Pesanan WhatsApp lengkap.** Mesej ada nama, pilihan, kuantiti, kod beg, link gambar, jumlah dan nota penghantaran.
- **Semakan stok sebelum WhatsApp dibuka.** Beg yang baru terjual dikeluarkan dari troli dan pelanggan diberitahu.
- **Galeri foto baik.** Ada swipe, thumbnail besar, kiraan foto dan sokongan keyboard.
- **Menu mobile baik.** Fokus, Escape dan kunci scroll semuanya berfungsi.
- **Badge konsisten** untuk Ready Stock dan Pre-Order pada kad, page detail dan troli.
- **Warna neutral** membuatkan corak batik menonjol.
- **Ada ujian** untuk palet, terjemahan, troli dan susun atur responsif.

## Masalah ikut keutamaan

- **P1**: boleh menyebabkan pesanan hilang atau menjejaskan kepercayaan.
- **P2**: menyusahkan pelanggan.
- **P3**: kemasan.

### P1

**1. Troli dan bahasa hilang selepas refresh**
- Bukti: troli dengan 1 item menjadi 0 selepas reload, dan BM kembali ke EN. Kedua-duanya hanya disimpan dalam memori (`context/CartContext.tsx`, `context/LanguageContext.tsx`).
- Kesan: pelanggan yang pergi ke WhatsApp dan kembali mungkin terpaksa mula semula jika browser memuat semula page.
- Cadangan: simpan troli dan bahasa dalam browser, dan semak semula harga serta stok apabila troli dipulihkan.

**2. Butang pesan tersembunyi di bawah pada page detail**
- Bukti: pada skrin setinggi 844px, butang WhatsApp bermula pada 995px (RS-0001), 1158px (Bag Uncang) dan 1472px (Apron Batik).
- Cadangan: bar melekat di bawah skrin dengan harga dan butang pesan. Naikkan harga ke bawah nama produk.

**3. Skrin pertama home tiada produk**
- Bukti: bahagian atas ialah corak hiasan, dan kod sendiri menandakannya sebagai "placeholder" (`components/Hero.tsx`). Gambar produk pertama bermula pada 877px.
- Cadangan: ganti corak dengan foto produk sebenar dan pendekkan hero. Teks pengenalan ialah teks pemilik, jadi susun semula tanpa mengubah ayatnya.

**4. Kandungan ujian kelihatan di storefront**
- Bukti: beg RS-0001 bernama "amirul" dengan deskripsi "wooooooooi". RS-0001, Kembara Weekender dan Malam Pouch memakai gambar makanan.
- Belum pasti: sama ada database dalam `.env.local` ialah staging atau production.
- Cadangan: semak site sebenar. Jika sama, betulkan melalui admin. Ini kerja kandungan, bukan kod.

**5. Nama dan harga pada slider home hampir tak boleh dibaca**
- Bukti: teks cerah di atas foto berlatar putih. Kontras anggaran 1.3:1, sedangkan teks besar perlu sekurang-kurangnya 3:1 (`components/Showcase.tsx`).
- Cadangan: letak teks pada jalur gelap atau di luar gambar.

### P2

**6. Slider tidak boleh ditekan untuk ke produk**
- Bukti: tiada link dalam slider. Harga Apron tertulis "RM 67", tetapi kad produk tertulis "From RM 67".
- Slider bertukar setiap 4 saat tanpa butang henti, dan titiknya hanya 8px.
- Cadangan: jadikan setiap slaid link ke produk, guna label harga yang sama, dan buang auto-play. Alternatif: buang slider dan terus tunjuk produk.

**7. Kad produk terlalu panjang**
- Bukti: deskripsi penuh dipaparkan pada kad, jadi harga tertolak ke bawah dan tinggi kad tidak sekata (`components/ProductCard.tsx`).
- Cadangan: hadkan deskripsi kepada 1–2 baris atau buang dari kad, dan letak harga terus di bawah nama.

**8. Versi BM masih bercampur Inggeris**
- Bukti: dalam mod BM, teks ini kekal Inggeris:
  - breadcrumb, nota tempoh siap, "You may also like" dan "From RM 67" pada page produk
  - nota pengesahan pada page beg
  - keseluruhan page "beg tidak lagi tersedia"
- Label page beg ditulis dwibahasa sekali gus ("Size / Saiz"), dan `<html lang>` sentiasa `en`.
- Cadangan: pindahkan semua teks ke kamus bahasa dan kemas kini `lang`.

**9. Beza Ready Stock dan Pre-order hanya jelas selepas membaca**
- Bukti: kad hanya ada badge kecil (teks 10px). Tempoh 2–4 minggu tidak ada pada kad pre-order.
- Cadangan: terangkan dua cara beli di awal home, dan letak "Siap 2–4 minggu" atau "Satu sahaja" pada kad.

**10. Butang mati tanpa panduan yang cukup dekat**
- Bukti: untuk produk yang ada pilihan, kedua-dua butang pesan mati sehingga pilihan dibuat. Mesejnya ada, tetapi butang tidak membawa pelanggan ke pilihan.
- Cadangan: biarkan butang aktif. Jika ditekan tanpa pilihan, scroll ke bahagian pilihan dan serlahkannya.

**11. Dua butang utama kelihatan sama penting**
- Bukti: "Add to Cart" dan "Order via WhatsApp" mempunyai warna dan saiz yang sama.
- Cadangan: satu butang utama dan satu butang bergaris. Pemilik perlu pilih yang mana utama.

**12. Troli belum mesra keyboard dan pembaca skrin**
- Bukti: Escape tidak menutup troli, fokus tidak masuk ke troli, page di belakang tidak dikunci, dan butang dalam troli tertutup masih boleh menerima fokus (`components/CartDrawer.tsx`).
- Cadangan: guna corak yang sama seperti menu mobile dalam `components/Header.tsx`.

**13. Sasaran sentuh kecil**
- Bukti: butang kuantiti 40px pada page produk dan 32px dalam troli, butang tutup troli 32px, link footer 32px. Peraturan projek ialah 44px.
- Cadangan: besarkan kawasan sentuh kepada 44px.

**14. Harga baris tidak ikut kuantiti**
- Bukti: 2 Bag Uncang ditulis "x2 — RM 1.80" dalam mesej WhatsApp, dan troli juga menunjukkan harga seunit. Subtotal betul (RM 3.60), tetapi baris itu mengelirukan.
- Cadangan: "x2 @ RM 1.80 = RM 3.60".

### P3

**15. Troli memaparkan deskripsi penuh** untuk item tanpa pilihan. Cukup nama dan pilihan.

**16. Troli kosong tiada jalan keluar.** Tambah butang ke Ready Stock dan Pre-order.

**17. Page nampak kosong bila stok sedikit.** Satu beg dalam grid empat lajur meninggalkan ruang besar. Tambah produk pre-order di bawahnya.

**18. Page About tiada gambar.** Tambah foto kerja sebenar jika ada.

**19. Preview link kurang menarik.** Tiada gambar Open Graph, jadi link yang dikongsi di WhatsApp tiada gambar produk yang ditetapkan. Ini mungkin patut naik ke P2 jika pelanggan selalu berkongsi link.

**20. Tajuk dan metadata tidak ikut peraturan jenama.** Masih tertulis "Terengganu Batik Bags", sedangkan panduan produk meminta "batik and kain pelikat".

**21. Teks kecil kelabu hampir gagal kontras.** `steel` atas `mist` ialah 4.45:1 (perlu 4.5:1), tetapi dipakai pada teks 12–14px. Guna `dusk` untuk teks kecil, seperti peraturan sedia ada.

## Cadangan urutan kerja

1. **Asas pesanan:** 1, 2, 10, 11, 14
2. **Home dan kad produk:** 3, 5, 6, 7, 9
3. **Bahasa dan kebolehcapaian:** 8, 12, 13, 21
4. **Kemasan:** 15–20

Nombor 4 boleh dibuat oleh pemilik bila-bila masa melalui admin.

## Had yang perlu dihormati

- Pesanan hanya melalui WhatsApp, tanpa payment gateway.
- Semua teks mesti ada EN dan BM.
- Tagline, pengenalan home dan teks "Who We Are" ialah teks pemilik. Jangan tulis semula.
- Storefront hanya guna enam warna jenama, dan ada ujian yang menguatkuasakannya. Pertukaran warna perlu keputusan pemilik.
- Tiada 3D buat masa ini.

## Soalan untuk langkah 3 (requirements)

1. Mana lebih penting untuk jualan sekarang: Ready Stock atau Pre-order?
2. Butang utama patut "Order via WhatsApp" atau "Add to Cart"?
3. Bahasa asal patut BM atau Inggeris?
4. Ada foto sebenar untuk hero, page About dan produk yang masih guna gambar contoh?
5. Kekal enam warna sekarang, atau mahu tambah satu warna aksen?
6. Berapa banyak produk dijangka dalam setahun? Jika banyak, carian atau kategori mungkin perlu.
