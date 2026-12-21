---
title: Pemrograman Dasar Variabel Kontrol dan Fungsi
category: komputer
summary: Mengulas konsep variabel dan tipe data, struktur kendali percabangan dan perulangan, serta cara memecah program menjadi fungsi yang dapat dipakai berulang.
tags: [pemrograman-dasar, variabel, struktur-kendali, fungsi]
---

Pemrograman adalah kegiatan menuangkan langkah penyelesaian masalah ke dalam bahasa yang dipahami komputer. Sebelum masuk ke konsep lanjutan, setiap pemula perlu menguasai variabel, struktur kendali, dan fungsi. Ketiga konsep ini tersedia hampir di semua bahasa modern meskipun sintaksnya berbeda.

## Variabel dan Tipe Data

Variabel adalah nama yang merujuk ke lokasi memori tempat nilai disimpan. Setiap variabel memiliki tipe data seperti bilangan bulat, bilangan pecahan, karakter, boolean, atau teks. Aturan penamaan yang baik memakai nama deskriptif dan konsisten. Operator aritmetika, perbandingan, dan logika dipakai untuk membentuk ekspresi. Konversi tipe perlu dilakukan hati-hati agar tidak terjadi kehilangan presisi, dan pemahaman tentang nilai serta referensi penting ketika bekerja dengan objek yang dapat berubah.

## Struktur Kendali

Struktur kendali mengatur urutan eksekusi. Percabangan if-else memilih jalur berdasarkan kondisi, sedangkan switch atau match memilih berdasarkan banyak nilai. Perulangan for dipakai bila jumlah iterasi diketahui, while dan do-while untuk kondisi yang belum pasti. Kata kunci break dan continue mengubah alur perulangan. Penulisan kondisi yang salah sering menjadi sumber kesalahan logika, misalnya memakai tanda sama dengan untuk perbandingan. Gaya penulisan yang rapi seperti indentasi konsisten, penamaan yang jelas, dan komentar seperlunya sangat membantu proses pemeriksaan kesalahan. Penanganan kesalahan melalui nilai kembali atau pengecualian membuat program tidak berhenti mendadak saat masukan tidak terduga.

## Fungsi dan Contoh

Fungsi mengelompokkan kode yang dapat dipanggil berulang, menerima parameter, dan dapat mengembalikan nilai. Fungsi juga dapat memanggil dirinya sendiri sebagai rekursi, dengan syarat memiliki kondisi dasar agar tidak berulang tanpa henti. Pemisahan logika ke dalam fungsi membuat kode lebih mudah diuji dan dibaca. Misalnya fungsi untuk menghitung rata-rata:

$$rata = \frac{\sum_{i=1}^{n} x_i}{n}$$

Dalam kode, fungsi menerima larik $x$ berisi nilai dan mengembalikan hasil bagi jumlah dengan panjangnya. Untuk nilai $70$, $80$, dan $90$, fungsinya menghasilkan $(70+80+90)/3 = 80$. Program utama cukup memanggil fungsi tersebut kapan pun diperlukan tanpa menulis ulang perulangannya.
