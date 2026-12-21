---
title: Komponen Pasif dan Hukum Ohm
category: elektronika
summary: Mengenal resistor, kapasitor, dan induktor sebagai komponen pasif, lalu menerapkan hukum Ohm untuk menghitung tegangan, arus, dan daya pada rangkaian sederhana.
tags: [hukum-ohm, resistor, komponen-pasif, daya-listrik, rangkaian-dasar]
---

Komponen pasif adalah komponen yang tidak dapat menyuplai energi atau menguatkan sinyal, melainkan hanya menghambat, menyimpan, atau melepaskan energi. Kelompok utama yang dibahas di sini adalah resistor, kapasitor, dan induktor. Memahami perilaku ketiganya menjadi fondasi sebelum membahas rangkaian yang lebih rumit.

## Resistor dan Hukum Ohm

Resistor menghambat aliran arus listrik dengan nilai resistansi $R$ dalam ohm ($\Omega$). Hubungan antara tegangan $V$, arus $I$, dan resistansi dirumuskan oleh hukum Ohm:

$$V = I \cdot R$$

Artinya, untuk resistansi tetap, arus berbanding lurus dengan tegangan. Resistor nyata memiliki toleransi, misalnya $\pm 5\%$ untuk seri empat gelang, serta rating daya yang tidak boleh dilampaui agar tidak terlalu panas.

Dalam praktik, resistor juga memiliki batas tegangan kerja dan koefisien suhu. Nilai standar tersedia dalam deret E12, E24, dan seterusnya, sehingga hasil perhitungan jarang tepat sama dengan nilai yang dijual. Karena itu, perancang memilih nilai terdekat lalu memeriksa ulang arus dan dayanya agar tetap dalam batas aman.

## Kapasitor dan Induktor

Kapasitor menyimpan energi dalam medan listrik dengan besar muatan $Q = C \cdot V$, di mana $C$ adalah kapasitansi dalam farad. Berbeda dengan resistor, arus yang melewati kapasitor sebanding dengan laju perubahan tegangannya, $i = C\,\frac{dv}{dt}$. Induktor menyimpan energi dalam medan magnet dan menolak perubahan arus, dengan $v = L\,\frac{di}{dt}$. Pada arus searah yang stabil, kapasitor berperan sebagai rangkaian terbuka dan induktor sebagai kawat penghubung.

## Daya dan Contoh Perhitungan

Daya listrik yang diserap resistor adalah hasil kali tegangan dan arus:

$$P = V \cdot I = I^2 R = \frac{V^2}{R}$$

Misalkan sebuah lampu LED kecil diberi catu $5\ \text{V}$ melalui resistor seri dan ditarik arus $20\ \text{mA}$. Resistansi yang dibutuhkan kira-kira $R = V/I = 5 / 0{,}02 = 250\ \Omega$, sehingga nilai standar terdekat adalah $270\ \Omega$. Daya pada resistor sekitar $P = (0{,}02)^2 \times 270 = 0{,}108\ \text{W}$, jadi resistor berukuran $1/4\ \text{W}$ sudah cukup aman. Perhitungan sederhana ini menunjukkan bagaimana hukum Ohm dipakai setiap hari saat merancang rangkaian.
