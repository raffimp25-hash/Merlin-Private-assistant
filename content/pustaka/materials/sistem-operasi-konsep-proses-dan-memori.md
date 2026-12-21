---
title: Sistem Operasi Konsep Proses dan Memori
category: komputer
summary: Menjelaskan peran sistem operasi dalam mengelola proses, penjadwalan, memori virtual, page fault, dan algoritma penggantian halaman melalui contoh sederhana.
tags: [sistem-operasi, manajemen-proses, memori-virtual, penjadwalan]
---

Sistem operasi adalah perangkat lunak sistem yang mengelola perangkat keras komputer dan menyediakan layanan bagi program aplikasi. Tugas utamanya mencakup penjadwalan proses, pengelolaan memori, sistem berkas, dan pengendalian perangkat masukan-keluaran. Tanpa sistem operasi, setiap program harus berurusan langsung dengan perangkat keras.

## Manajemen Proses

Proses adalah program yang sedang dieksekusi beserta keadaan sumber dayanya. Setiap proses memiliki ruang alamat sendiri, minimal terdiri atas kode, data, heap, dan stack. Sistem operasi menyimpan informasi proses pada process control block. Perpindahan konteks terjadi saat penjadwal beralih dari satu proses ke proses lain. Algoritma penjadwal populer antara lain round robin, prioritas, dan antrean multi-tingkat. Proses juga dapat berkomunikasi melalui pipe, shared memory, atau pesan, dan dapat melahirkan proses anak. Bila beberapa proses mengakses data bersama, diperlukan sinkronisasi dengan semafor atau mutex agar tidak terjadi kondisi balapan. Sistem berkas juga menjadi tanggung jawab sistem operasi, mencakup penamaan, direktori, hak akses, dan konsistensi data di penyimpanan.

## Manajemen Memori

Memori virtual memberi setiap proses ilusi ruang alamat yang besar dan terisolasi. Halaman memori dipetakan ke bingkai fisik melalui tabel halaman. Bila halaman yang dibutuhkan tidak ada di memori, terjadi page fault dan sistem memuatnya dari penyimpanan. Algoritma penggantian halaman menentukan halaman mana yang dikeluarkan; pilihan yang umum adalah FIFO, LRU, dan clock. Thrashing terjadi ketika proses terlalu sering mengalami page fault karena memori fisik kurang. Pengacakan tata letak ruang alamat membantu keamanan dengan mempersulit penyerang menebak lokasi kode dan stack.

## Contoh Perhitungan

Misalkan memori fisik menyediakan empat bingkai dan proses mengakses urutan halaman 1, 2, 3, 4, 1, 2, 5. Dengan algoritma FIFO, empat akses pertama adalah page fault. Akses halaman 1 dan 2 berikutnya merupakan hit, lalu akses halaman 5 memicu page fault yang menggantikan halaman tertua. Totalnya ada lima page fault dari tujuh akses, atau tingkat kegagalan sekitar $71\%$. Urutan akses yang lebih ramah lokalitas akan menurunkan angka ini.
