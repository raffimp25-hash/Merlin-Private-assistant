---
title: Vektor dan Operasinya
category: matematika
summary: Menjelaskan vektor sebagai besaran berarah, operasi penjumlahan dan perkalian skalar, besar vektor, serta hasil kali titik dan silang dalam bidang maupun ruang.
tags: [vektor, aljabar-linear, hasil-kali-titik, geometri]
---

Vektor adalah objek matematika yang memiliki besar sekaligus arah. Berbeda dengan skalar yang hanya berupa bilangan, vektor cocok untuk menggambarkan perpindahan, kecepatan, gaya, dan medan. Dalam bidang dua dimensi, vektor ditulis sebagai pasangan terurut $\vec{a} = (a_1,a_2)$, sedangkan dalam ruang tiga dimensi bentuknya $(a_1,a_2,a_3)$. Panjang panah mewakili besar vektor dan ujung panah menunjukkan arahnya.

## Operasi dasar pada vektor

Penjumlahan dua vektor dilakukan dengan menjumlahkan komponen yang sepadan, yaitu $\vec{a} + \vec{b} = (a_1+b_1, a_2+b_2)$ atau $(a_1+b_1, a_2+b_2, a_3+b_3)$. Secara geometris, hasilnya adalah diagonal jajargenjang yang dibentuk kedua vektor. Penjumlahan juga dapat divisualisasikan dengan aturan segitiga, yaitu menempelkan pangkal vektor kedua pada ujung vektor pertama, lalu menarik vektor dari pangkal pertama ke ujung kedua. Hasil penjumlahan vektor tidak bergantung pada urutan kedua vektor tersebut. Perkalian vektor dengan skalar $k$ menghasilkan $k\vec{a} = (ka_1, ka_2, ka_3)$; bila $k$ negatif, arah vektor berbalik. Vektor satuan yang searah dengan $\vec{a}$ adalah $\hat{a} = \vec{a}/|\vec{a}|$.

## Besar vektor dan hasil kali

Besar atau panjang vektor dihitung dengan teorema Pythagoras:
$$|\vec{a}| = \sqrt{a_1^2 + a_2^2 + a_3^2}.$$
Hasil kali titik dua vektor menghasilkan skalar dan mengukur seberapa sejajar keduanya:
$$\vec{a} \cdot \vec{b} = a_1b_1 + a_2b_2 + a_3b_3 = |\vec{a}||\vec{b}|\cos\theta.$$
Dua vektor saling tegak lurus jika dan hanya jika hasil kali titiknya nol. Adapun hasil kali silang hanya terdefinisi di ruang tiga dimensi dan menghasilkan vektor yang tegak lurus terhadap kedua vektor awal. Besarnya $|\vec{a} \times \vec{b}| = |\vec{a}||\vec{b}|\sin\theta$ sama dengan luas jajargenjang yang dibentuk kedua vektor. Sifat ini banyak dimanfaatkan untuk menghitung torsi dan medan magnet. Hasil kali titik juga dapat ditafsirkan sebagai proyeksi: $\vec{a}\cdot\vec{b}/|\vec{b}|$ menyatakan panjang proyeksi vektor $\vec{a}$ pada arah $\vec{b}$. Dengan demikian, perkalian titik membantu memecah suatu gaya atau kecepatan menjadi komponen yang sejajar dan tegak lurus terhadap arah tertentu. Dalam komputasi grafis dan pembelajaran mesin, perhitungan semacam ini dipakai untuk mengukur kemiripan arah dua vektor.

## Contoh penerapan

Diberikan $\vec{a} = (3,4,0)$ dan $\vec{b} = (1,2,2)$. Panjang keduanya adalah $|\vec{a}| = \sqrt{9+16} = 5$ dan $|\vec{b}| = \sqrt{1+4+4} = 3$. Hasil kali titiknya $\vec{a}\cdot\vec{b} = 3(1) + 4(2) + 0(2) = 11$. Karena $11 = 5 \cdot 3 \cos\theta$, diperoleh $\cos\theta = 11/15$, sehingga sudut antara kedua vektor sekitar $42{,}8^\circ$. Hasil ini menunjukkan kedua vektor membentuk sudut lancip karena hasil kali titiknya positif.
