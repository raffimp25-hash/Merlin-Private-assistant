---
title: Fluida Statis dan Dinamis
category: fisika
summary: Menjelaskan tekanan hidrostatis, hukum Pascal, gaya apung Archimedes, persamaan kontinuitas, dan asas Bernoulli untuk fluida ideal yang mengalir.
tags: [fluida, tekanan, archimedes, bernoulli]
---

Fluida adalah zat yang dapat mengalir dan menyesuaikan bentuk dengan wadahnya, mencakup zat cair dan gas. Cabang fisika yang mempelajari fluida dalam keadaan diam disebut fluida statis, sedangkan fluida dinamis membahas fluida yang bergerak. Prinsip-prinsip dalam kedua topik ini digunakan untuk merancang kapal, bendungan, pipa air, pesawat terbang, hingga alat kesehatan yang memanfaatkan tekanan cairan.

## Tekanan dan fluida statis

Tekanan didefinisikan sebagai gaya tegak lurus per satuan luas, $P = F/A$, dengan satuan pascal. Pada fluida diam, tekanan bertambah seiring kedalaman menurut
$$P = P_0 + \rho g h,$$
dengan $P_0$ tekanan di permukaan, $\rho$ massa jenis fluida, dan $h$ kedalaman. Pandangan ini dikenal sebagai tekanan hidrostatis. Hukum Pascal menyatakan bahwa tekanan yang diberikan pada fluida tertutup diteruskan sama besar ke segala arah, sehingga menjadi dasar kerja dongkrak hidrolik. Hukum Archimedes menyatakan bahwa benda yang dicelupkan ke dalam fluida mengalami gaya apung sebesar berat fluida yang dipindahkan, $F_a = \rho_f g V_{\text{tercelup}}$. Benda mengapung jika gaya apung mampu mengimbangi beratnya, melayang jika massa jenisnya sama dengan fluida, dan tenggelam jika lebih besar. Benda yang massa jenisnya lebih kecil daripada fluida akan terapung sebagian dengan volume tercelup tertentu hingga gaya apung sama dengan beratnya.

## Fluida dinamis dan asas Bernoulli

Untuk fluida ideal yang tidak termampatkan dan mengalir tanpa gesekan, debit aliran bernilai tetap. Persamaan kontinuitas menyatakan
$$A_1v_1 = A_2v_2,$$
sehingga fluida bergerak lebih cepat ketika melewati penampang yang lebih sempit. Asas Bernoulli menghubungkan tekanan, kecepatan, dan ketinggian pada aliran tunak:
$$P + \frac{1}{2}\rho v^2 + \rho gh = \text{konstan}.$$
Menurut persamaan ini, pada ketinggian yang sama, bagian aliran yang lebih cepat memiliki tekanan yang lebih rendah. Prinsip tersebut menjelaskan cara kerja venturimeter, semprotan pengharum ruangan, dan gaya angkat pada sayap pesawat.

## Contoh penerapan

Air mengalir melalui pipa mendatar dengan penampang pertama $A_1 = 4\ \text{cm}^2$ dan kecepatan $v_1 = 2\ \text{m/s}$. Pipa menyempit menjadi $A_2 = 2\ \text{cm}^2$. Menurut kontinuitas, $v_2 = A_1v_1/A_2 = 4(2)/2 = 4\ \text{m/s}$. Dengan massa jenis air $1000\ \text{kg/m}^3$, selisih tekanan antara kedua bagian adalah $\Delta P = \frac{1}{2}\rho(v_2^2 - v_1^2) = \frac{1}{2}(1000)(16-4) = 6000\ \text{Pa}$. Tekanan di bagian sempit lebih rendah $6000\ \text{Pa}$ daripada di bagian lebar.
