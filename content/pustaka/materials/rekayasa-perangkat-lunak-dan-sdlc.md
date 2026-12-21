---
title: Rekayasa Perangkat Lunak dan SDLC
category: komputer
summary: Memahami tahapan siklus hidup pengembangan perangkat lunak, model waterfall dan agile, pentingnya pengujian, serta contoh estimasi usaha dengan model COCOMO.
tags: [rekayasa-perangkat-lunak, sdlc, agile, pengujian]
---

Rekayasa perangkat lunak adalah disiplin yang menerapkan pendekatan sistematis, terukur, dan terkendali dalam mengembangkan, mengoperasikan, dan memelihara perangkat lunak. Fokusnya bukan sekadar menulis kode, melainkan memastikan perangkat lunak memenuhi kebutuhan pengguna dengan biaya dan waktu yang wajar.

## Tahapan Siklus Hidup

Siklus hidup pengembangan perangkat lunak atau SDLC umumnya mencakup analisis kebutuhan, perancangan, implementasi, pengujian, penerapan, dan pemeliharaan. Setiap tahap menghasilkan artefak yang menjadi masukan bagi tahap berikutnya. Kebutuhan fungsional menjelaskan layanan yang harus dilakukan sistem, sedangkan kebutuhan nonfungsional mengatur kualitas seperti kinerja, keamanan, dan ketersediaan. Pernyataan kebutuhan sebaiknya dapat diuji, misalnya sistem harus merespons dalam waktu kurang dari satu detik pada beban seratus pengguna. Model waterfall menjalankan tahap secara berurutan dan cocok untuk kebutuhan yang stabil. Model iteratif dan agile mengembangkan perangkat lunak dalam siklus pendek sehingga umpan balik pengguna cepat ditanggapi. Scrum dan Kanban adalah kerangka kerja agile yang populer.

## Kualitas dan Pengujian

Kualitas perangkat lunak mencakup kebenaran, keandalan, kemudahan pemeliharaan, dan keamanan. Pengujian unit memeriksa fungsi kecil secara terisolasi, pengujian integrasi memeriksa interaksi antarmodul, sedangkan pengujian sistem memeriksa perilaku keseluruhan. Metrik umum meliputi kepadatan cacat dan cakupan pengujian. Kontrol versi, tinjauan kode, dan integrasi berkelanjutan membantu menjaga kualitas selama perubahan. Manajemen konfigurasi dan pelacakan kebutuhan menjaga keterkaitan antara kode, uji, dan permintaan perubahan.

## Estimasi dan Pemeliharaan

Perencanaan proyek membutuhkan estimasi ukuran dan usaha. Model COCOMO menyatakan usaha sebanding dengan ukuran kode berpangkat tertentu:

$$E = a \cdot (KLOC)^b$$

dengan $KLOC$ ribuan baris kode dan $a$, $b$ konstanta yang bergantung pada model. Misalnya untuk model dasar dengan $a = 2{,}4$ dan $b = 1{,}05$, proyek berukuran 10 ribu baris membutuhkan usaha sekitar $2{,}4 \times 10^{1{,}05} \approx 27$ person-month. Angka ini hanya perkiraan kasar dan varian COCOMO yang lebih lengkap memperhitungkan faktor pengali seperti kompleksitas, keahlian tim, dan jadwal. Pemeliharaan sering menyerap porsi biaya terbesar sepanjang umur perangkat lunak.
