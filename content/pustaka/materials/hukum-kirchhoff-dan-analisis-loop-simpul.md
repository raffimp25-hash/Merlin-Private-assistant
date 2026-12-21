---
title: Hukum Kirchhoff dan Analisis Loop Simpul
category: elektronika
summary: Menerapkan hukum arus dan hukum tegangan Kirchhoff untuk menganalisis rangkaian bercabang dengan metode analisis loop dan analisis simpul.
tags: [hukum-kirchhoff, analisis-loop, analisis-simpul, rangkaian-listrik]
---

Hukum Kirchhoff melengkapi hukum Ohm saat rangkaian memiliki lebih dari satu sumber atau beberapa lintasan arus. Ada dua hukum yang saling terkait, yaitu hukum arus (KCL) dan hukum tegangan (KVL), yang menjadi dasar metode analisis loop dan simpul.

## Hukum Arus dan Hukum Tegangan Kirchhoff

Hukum arus Kirchhoff menyatakan bahwa jumlah arus yang masuk ke sebuah simpul sama dengan jumlah arus yang keluar:

$$\sum I_{\text{masuk}} = \sum I_{\text{keluar}}$$

Prinsip ini merupakan pernyataan kekekalan muatan. Hukum tegangan Kirchhoff menyatakan bahwa penjumlahan aljabar beda potensial di sepanjang lintasan tertutup sama dengan nol, $\sum V = 0$, sebagai konsekuensi kekekalan energi. Tanda positif dan negatif ditentukan oleh arah penelusuran loop.

## Analisis Loop

Metode loop mengandalkan KVL. Setiap loop bebas ditandai dengan arus loop, lalu penurunan tegangan pada resistor ditulis sebagai $I R$. Untuk rangkaian dua mesh dengan resistor bersama, arus bersama merupakan selisih kedua arus loop. Sistem persamaan linear yang terbentuk kemudian diselesaikan dengan substitusi atau eliminasi.

## Analisis Simpul

Metode simpul memakai KCL dengan memilih satu simpul sebagai acuan bertegangan nol. Tegangan simpul lainnya diukur terhadap acuan tersebut. Arus pada cabang resistor dihitung sebagai $(V_a - V_b)/R$. Jumlah persamaan yang dibutuhkan lebih sedikit bila jumlah simpul utama lebih kecil daripada jumlah loop.

Metode simpul sering lebih praktis bila rangkaian memiliki banyak cabang paralel dan sedikit simpul utama. Metode ini juga dapat diperluas dengan analisis simpul terubah bila ada sumber tegangan yang tidak terhubung langsung ke simpul acuan. Pemeriksaan tanda dan satuan pada setiap persamaan membantu menghindari kesalahan yang sering muncul saat menyusun matriks.

## Contoh Singkat

Perhatikan satu loop berisi sumber $12\ \text{V}$ dengan dua resistor seri $4\ \Omega$ dan $8\ \Omega$. Dari KVL diperoleh $12 - 4I - 8I = 0$, sehingga $I = 1\ \text{A}$. Tegangan pada resistor $8\ \Omega$ adalah $8\ \text{V}$ dan pada resistor $4\ \Omega$ adalah $4\ \text{V}$. Kedua tegangan menjumlah kembali menjadi $12\ \text{V}$, sesuai dengan hukum tegangan Kirchhoff.
