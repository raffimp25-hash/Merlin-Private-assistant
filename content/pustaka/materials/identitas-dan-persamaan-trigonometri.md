---
title: Identitas dan Persamaan Trigonometri
category: matematika
summary: Membahas identitas trigonometri dasar, rumus sudut ganda, dan langkah menyelesaikan persamaan trigonometri pada interval tertentu.
tags: [trigonometri, identitas-trigonometri, persamaan-trigonometri, sudut-ganda]
---

Identitas trigonometri adalah kesamaan yang berlaku untuk semua nilai sudut yang memenuhi syarat domainnya. Identitas berguna untuk menyederhanakan ekspresi, membuktikan kesamaan lain, dan mengubah bentuk persamaan menjadi lebih mudah diselesaikan. Persamaan trigonometri berbeda dari identitas karena hanya benar untuk sudut-sudut tertentu, sehingga solusinya biasanya berupa himpunan sudut yang berulang secara periodik.

## Identitas dasar dan sudut ganda

Identitas Pythagoras $\sin^2 x + \cos^2 x = 1$ merupakan yang paling mendasar. Dari identitas ini diperoleh $1 + \tan^2 x = \sec^2 x$ dan $1 + \cot^2 x = \csc^2 x$ setelah membagi dengan $\cos^2 x$ atau $\sin^2 x$. Hubungan sudut ganda yang sering dipakai adalah
$$\sin 2x = 2\sin x \cos x, \qquad \cos 2x = \cos^2 x - \sin^2 x.$$
Bentuk $\cos 2x$ juga dapat ditulis sebagai $1 - 2\sin^2 x$ atau $2\cos^2 x - 1$. Dalam pembuktian identitas, biasanya kita memilih salah satu ruas yang lebih rumit lalu mengubahnya hingga sama dengan ruas yang lebih sederhana. Strategi lain adalah mengubah semua fungsi menjadi sinus dan kosinus, kemudian memakai operasi aljabar biasa. Kedua pendekatan ini menuntut ketelitian agar tidak terjadi manipulasi yang melanggar syarat domain.

## Menyelesaikan persamaan trigonometri

Langkah pertama adalah menyederhanakan persamaan hingga memuat satu fungsi trigonometri saja, misalnya $\sin x = k$. Jika nilai $k$ berada dalam rentang $[-1,1]$, solusi dasar dicari dengan tabel sudut istimewa atau kalkulator. Selanjutnya, karena fungsi trigonometri periodik, solusi umum ditambahkan kelipatan periode. Untuk $\sin x = k$ dengan solusi dasar $\alpha$, himpunan solusinya adalah $x = \alpha + 360^\circ n$ atau $x = (180^\circ - \alpha) + 360^\circ n$ untuk setiap bilangan bulat $n$. Setelah itu, saring solusi yang berada dalam interval yang diminta.

## Contoh penerapan

Selesaikan $2\sin x - 1 = 0$ untuk $0^\circ \le x < 360^\circ$. Persamaan ekuivalen dengan $\sin x = \frac{1}{2}$. Nilai sinus bernilai setengah pada kuadran pertama dan kedua, sehingga solusi dasarnya $30^\circ$ dan $180^\circ - 30^\circ = 150^\circ$. Keduanya berada dalam interval yang diminta. Pemeriksaan: $\sin 30^\circ = \sin 150^\circ = \frac{1}{2}$, sehingga $2\sin x - 1 = 0$. Jika persamaan memuat $\cos 2x$, gunakan identitas sudut ganda untuk mengubahnya menjadi bentuk kuadrat dalam $\sin x$ atau $\cos x$, lalu selesaikan seperti persamaan kuadrat biasa. Selalu tuliskan solusi umum terlebih dahulu sebelum menyaringnya ke dalam interval, karena cara ini mengurangi risiko kehilangan solusi pada kuadran lain. Pemeriksaan dengan substitusi langsung ke persamaan awal juga membantu memastikan tidak ada solusi palsu yang muncul akibat manipulasi aljabar.
