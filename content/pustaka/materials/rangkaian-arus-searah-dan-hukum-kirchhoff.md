---
title: Rangkaian Arus Searah dan Hukum Kirchhoff
category: fisika
summary: Menjelaskan hukum Ohm, susunan hambatan seri dan paralel, hukum I dan II Kirchhoff, serta cara menganalisis rangkaian arus searah sederhana.
tags: [rangkaian-dc, hukum-ohm, kirchhoff, hambatan]
---

Rangkaian arus searah adalah rangkaian listrik yang dialiri arus dengan arah tetap, umumnya bersumber dari baterai atau catu daya. Analisis rangkaian bertujuan menentukan arus pada setiap cabang dan beda potensial pada setiap komponen. Dua alat utama untuk keperluan ini adalah hukum Ohm, yang menghubungkan tegangan, arus, dan hambatan, serta hukum Kirchhoff, yang menjamin kekekalan muatan dan energi dalam rangkaian.

## Hukum Ohm dan susunan hambatan

Hukum Ohm menyatakan bahwa beda potensial $V$ pada sebuah penghambat sebanding dengan kuat arus $I$ yang melaluinya:
$$V = IR,$$
dengan $R$ hambatan dalam ohm. Untuk hambatan yang disusun seri, arus yang melalui setiap hambatan sama dan hambatan penggantinya $R_s = R_1 + R_2 + \cdots$. Tegangan sumber terbagi sebanding dengan besar masing-masing hambatan. Sebaliknya, pada susunan paralel, beda potensial setiap cabang sama dan kebalikan hambatan penggantinya memenuhi
$$\frac{1}{R_p} = \frac{1}{R_1} + \frac{1}{R_2} + \cdots.$$
Hambatan pengganti paralel selalu lebih kecil daripada hambatan cabang terkecil karena arus memiliki lebih banyak jalur untuk mengalir.

## Hukum I dan II Kirchhoff

Hukum I Kirchhoff menyatakan bahwa jumlah kuat arus yang masuk ke suatu titik cabang sama dengan jumlah kuat arus yang keluar:
$$\sum I_{\text{masuk}} = \sum I_{\text{keluar}}.$$
Hukum ini merupakan pernyataan kekekalan muatan listrik. Hukum II Kirchhoff menyatakan bahwa dalam satu loop tertutup, jumlah aljabar beda potensial sama dengan nol:
$$\sum \varepsilon + \sum IR = 0.$$
Dalam penerapannya, kita memilih arah arus sembarang untuk setiap cabang. Jika hasil perhitungan bernilai negatif, arah arus sebenarnya berlawanan dengan arah yang dipilih. Saat menelusuri loop, penurunan tegangan pada hambatan diberi tanda sesuai arah arus, sedangkan sumber tegangan diberi tanda sesuai orientasi kutub yang dilewati.

## Contoh penerapan

Sebuah baterai $12\ \text{V}$ tanpa hambatan dalam dihubungkan seri dengan hambatan $2\ \Omega$ dan $4\ \Omega$. Hambatan totalnya $6\ \Omega$, sehingga arus rangkaian $I = V/R = 12/6 = 2\ \text{A}$. Tegangan pada hambatan $2\ \Omega$ adalah $4\ \text{V}$ dan pada hambatan $4\ \Omega$ adalah $8\ \text{V}$. Jumlah keduanya $12\ \text{V}$, sama dengan tegangan sumber. Hasil ini sesuai dengan hukum II Kirchhoff dan menunjukkan bahwa energi listrik per satuan muatan terbagi habis pada kedua hambatan.
