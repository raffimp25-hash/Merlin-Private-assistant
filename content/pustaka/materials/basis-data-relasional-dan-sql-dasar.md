---
title: Basis Data Relasional dan SQL Dasar
category: komputer
summary: Memahami tabel, kunci, normalisasi, perintah SQL untuk definisi dan manipulasi data, penggabungan tabel, serta contoh agregasi dan relasi antartabel.
tags: [basis-data, sql, relasional, normalisasi]
---

Basis data adalah kumpulan data terorganisasi yang disimpan dan dikelola untuk memenuhi kebutuhan informasi suatu organisasi. Model relasional menyimpan data dalam tabel yang saling berhubungan. SQL menjadi bahasa standar untuk mendefinisikan, memanipulasi, dan mengambil kembali data pada basis data relasional.

## Tabel, Kunci, dan Normalisasi

Tabel terdiri atas baris atau tuple dan kolom atau atribut. Setiap tabel idealnya memiliki kunci utama yang unik mengidentifikasi setiap baris. Kunci asing menghubungkan baris antar tabel dan menjaga integritas referensial. Normalisasi memecah data menjadi tabel-tabel yang lebih kecil untuk mengurangi kemubazangan dan anomali pembaruan. Bentuk normal pertama mensyaratkan nilai atomik, bentuk kedua memisahkan ketergantungan parsial, dan bentuk ketiga menghilangkan ketergantungan transitif.

## Perintah SQL dan Relasi

DDL seperti CREATE dan ALTER mengelola struktur, sedangkan DML seperti INSERT, UPDATE, dan DELETE mengelola isi. SELECT mengambil data dengan klausa FROM, WHERE, GROUP BY, dan ORDER BY. Operasi JOIN menggabungkan dua tabel berdasarkan kunci yang cocok. Konsep aljabar relasional mendasari eksekusi kueri, termasuk proyeksi, seleksi, dan penggabungan. Indeks, misalnya pohon B pada kolom yang sering dicari, mempercepat pencarian tetapi menambah biaya tulis. Integritas data dijaga dengan batasan seperti NOT NULL, UNIQUE, dan CHECK, serta transaksi yang memenuhi sifat atomicity, consistency, isolation, dan durability. Transaksi membuat beberapa perubahan diperlakukan sebagai satu kesatuan, dengan COMMIT untuk menyimpannya dan ROLLBACK untuk membatalkannya bila terjadi kegagalan.

## Contoh Penerapan

Misalkan tabel mahasiswa memiliki kolom nim, nama, dan prodi. Kueri untuk menghitung jumlah mahasiswa per prodi adalah SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi. Jumlah baris hasil agregasi memenuhi $N = \sum_{i=1}^{k} n_i$, dengan $n_i$ jumlah anggota tiap kelompok. Hasilnya dapat menampilkan Teknik Elektro 120 dan Teknik Sipil 90. Dua tabel mahasiswa dan nilai dapat digabungkan dengan JOIN ON mahasiswa.nim = nilai.nim. Relasi yang terjaga membuat data tetap konsisten meskipun diubah dari banyak aplikasi.
