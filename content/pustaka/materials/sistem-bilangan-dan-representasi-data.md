---
title: Sistem Bilangan dan Representasi Data
category: komputer
summary: Memahami sistem bilangan posisional, konversi biner, oktal, dan heksadesimal, komplemen dua untuk bilangan bertanda, serta representasi teks dan gambar di komputer.
tags: [sistem-bilangan, biner, heksadesimal, representasi-data]
---

Komputer menyimpan dan mengolah semua data dalam bentuk bilangan biner karena rangkaian elektroniknya paling andal bekerja dengan dua keadaan, yaitu ada tegangan dan tidak ada tegangan. Pemahaman sistem bilangan dan representasi data menjadi dasar penting untuk mempelajari arsitektur komputer, jaringan, dan pemrograman.

## Sistem Bilangan Posisional

Pada sistem bilangan berbasis $b$, sebuah bilangan dengan digit $d_i$ memiliki nilai:

$$N = \sum_{i=0}^{n-1} d_i \cdot b^i$$

Bilangan desimal memakai basis 10, biner basis 2, oktal basis 8, dan heksadesimal basis 16. Konversi desimal ke biner dilakukan dengan membagi berulang oleh dua dan mencatat sisanya. Satu digit heksadesimal setara empat bit, sehingga bilangan biner panjang lebih mudah dibaca dalam heksadesimal. Pecahan dinyatakan dengan pangkat negatif, misalnya $0{,}101_2 = 0{,}5 + 0{,}125 = 0{,}625$. Tidak semua pecahan desimal dapat dinyatakan tepat dalam biner, sehingga galat pembulatan muncul pada operasi titik mengambang.

## Representasi Data di Memori

Bilangan bulat dapat disimpan dalam format tak bertanda atau bertanda. Pada komplemen dua, bilangan negatif diperoleh dengan membalik semua bit lalu menambah satu, sehingga operasi penjumlahan tetap sama untuk bilangan positif dan negatif. Untuk delapan bit, rentangnya $-128$ hingga $127$. Format tanda-dan-magnitudo serta komplemen satu juga ada, tetapi komplemen dua paling umum karena penjumlahan dan pengurangan dapat memakai rangkaian yang sama. Bilangan pecahan memakai format titik mengambang IEEE 754 yang terdiri atas bit tanda, eksponen, dan mantisa. Selain angka, komputer merepresentasikan teks dengan tabel kode seperti ASCII dan Unicode, serta gambar dengan deretan nilai piksel. Kode abu-abu dan BCD juga dipakai pada enkoder posisi dan tampilan tujuh segmen.

## Contoh Perhitungan

Ubah bilangan biner $1101_2$ ke desimal. Nilainya $1 \times 2^3 + 1 \times 2^2 + 0 \times 2^1 + 1 \times 2^0 = 8 + 4 + 0 + 1 = 13$. Dalam heksadesimal, 13 ditulis sebagai D, sehingga $1101_2$ setara dengan D dalam basis 16. Sebagai contoh komplemen dua, bilangan $-5$ dalam delapan bit adalah pembalikan $00000101$ menjadi $11111010$ lalu ditambah satu menjadi $11111011$.
