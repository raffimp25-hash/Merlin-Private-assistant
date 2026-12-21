---
title: Barisan dan Deret Aritmetika serta Geometri
category: matematika
summary: Membahas pola barisan aritmetika dan geometri, rumus suku ke-n, jumlah deret, serta penerapannya pada masalah pertumbuhan dan tabungan.
tags: [barisan, deret, aritmetika, geometri]
---

Barisan adalah daftar bilangan yang disusun menurut aturan tertentu, sedangkan deret adalah jumlah suku-suku barisan tersebut. Dua jenis barisan yang paling banyak digunakan adalah barisan aritmetika dan barisan geometri. Keduanya menjadi dasar bagi banyak penerapan, seperti perhitungan cicilan, pertumbuhan populasi, peluruhan zat, dan pola bilangan dalam matematika diskrit.

## Barisan dan deret aritmetika

Barisan aritmetika memiliki selisih tetap antara dua suku berurutan. Jika suku pertama $a$ dan beda $b$, maka suku ke-$n$ dirumuskan sebagai
$$U_n = a + (n-1)b.$$
Jumlah $n$ suku pertama barisan aritmetika adalah $S_n = \frac{n}{2}(2a + (n-1)b)$ atau $S_n = \frac{n}{2}(a + U_n)$. Suku tengah hanya bermakna ketika banyak sukunya ganjil, yaitu $U_t = (a + U_n)/2$. Pola aritmetika menggambarkan perubahan dengan laju konstan, sehingga grafik suku-sukunya membentuk titik-titik pada satu garis lurus. Karena itu, pertambahan nilainya selalu sama besar pada setiap langkah, tidak peduli seberapa besar suku awalnya.

## Barisan dan deret geometri

Barisan geometri memiliki rasio tetap antara dua suku berurutan, yaitu $r = U_{n+1}/U_n$. Suku ke-$n$ diberikan oleh
$$U_n = a r^{n-1},$$
dan jumlah $n$ suku pertamanya adalah $S_n = \frac{a(r^n - 1)}{r - 1}$ untuk $r \ne 1$. Jika $|r| < 1$ dan banyak sukunya tak hingga, deret geometri konvergen dengan jumlah $S_\infty = \frac{a}{1-r}$. Sebaliknya, deret divergen bila $|r| \ge 1$. Kriteria rasio ini membantu menentukan apakah suatu proses tumbuh tanpa batas atau justru mengendap menuju nilai tertentu. Dengan demikian, satu bilangan rasio sudah cukup untuk mengenali perilaku jangka panjang barisan geometri. Berbeda dengan aritmetika, barisan geometri menggambarkan perubahan dengan faktor pengali tetap sehingga pertumbuhannya makin cepat atau meluruh secara eksponensial.

## Contoh penerapan

Sebuah tabungan awal Rp1.000.000 ditambah setoran tetap Rp100.000 setiap bulan. Setelah $12$ bulan, saldo mengikuti deret aritmetika dengan $a = 1.100.000$, $b = 100.000$, dan $n = 12$, sehingga totalnya $S_{12} = \frac{12}{2}(2(1.100.000) + 11(100.000)) = 13.800.000$ rupiah. Sebagai contoh geometri, populasi bakteri yang berlipat dua setiap jam dari $100$ menjadi $100 \cdot 2^5 = 3200$ setelah lima jam. Membedakan pola jumlah tetap dan faktor pengali tetap adalah kunci memilih model yang tepat. Untuk deret geometri tak hingga dengan rasio antara $-1$ dan $1$, jumlah seluruh sukunya terbatas meskipun banyak sukunya tak terhingga. Konsep ini menjelaskan mengapa suatu proses dapat terus berlangsung tanpa jumlahnya membesar tanpa batas.
