---
title: Dioda Sambungan p-n dan Penyearah
category: elektronika
summary: Menjelaskan prinsip sambungan p-n, karakteristik arus-tegangan dioda, rangkaian penyearah setengah dan gelombang penuh, serta perhitungan riak keluaran.
tags: [dioda, sambungan-pn, penyearah, semikonduktor]
---

Dioda adalah komponen semikonduktor yang mengalirkan arus dominan hanya dalam satu arah. Sifat ini berasal dari sambungan p-n, yaitu pertemuan semikonduktor tipe p yang kaya hole dan tipe n yang kaya elektron. Dioda menjadi dasar bagi penyearah, pelindung tegangan, dan banyak rangkaian lain.

## Sambungan p-n dan Karakteristik Dioda

Di sekitar pertemuan p-n terbentuk daerah deplesi tanpa pembawa bebas yang menimbulkan potensial penghalang. Saat diberi bias maju, penghalang mengecil sehingga arus mengalir; saat bias mundur, arus bocor sangat kecil sampai batas tegangan tembus. Hubungan arus dan tegangan dimodelkan dengan persamaan Shockley:

$$I = I_S\left(e^{V/(n V_T)} - 1\right)$$

dengan $I_S$ arus jenuh balik, $n$ faktor idealitas, dan $V_T \approx 26\ \text{mV}$ pada suhu ruang. Untuk perhitungan cepat, dioda silikon dimodelkan dengan jatuh tegangan maju sekitar $0{,}7\ \text{V}$. Daerah deplesi melebar saat bias mundur dan menyempit saat bias maju. Dioda penyearah biasa memiliki tegangan tembus balik jauh di atas tegangan kerja rangkaian, sedangkan dioda zener sengaja dirancang bekerja di daerah tembus sebagai referensi tegangan. Dioda juga memiliki kapasitansi sambungan yang memengaruhi kecepatan pemulihan pada frekuensi tinggi.

## Penyearah Setengah Gelombang dan Gelombang Penuh

Penyearah setengah gelombang memakai satu dioda untuk melewatkan separuh siklus positif. Penyearah gelombang penuh jembatan menggunakan empat dioda sehingga kedua siklus diluruskan. Keluaran masih berdenyut dan lazim dihaluskan dengan kapasitor filter. Tegangan puncak keluaran kira-kira $V_p - 2V_D$ untuk jembatan, dengan $V_D$ tegangan maju tiap dioda.

## Contoh Perhitungan

Sumber AC dengan tegangan puncak $12\ \text{V}$ disearahkan oleh jembatan dioda silikon. Tegangan puncak keluaran sekitar $12 - 1{,}4 = 10{,}6\ \text{V}$. Bila beban menarik arus $0{,}5\ \text{A}$ dan kapasitor filter $1000\ \mu\text{F}$ dipakai, penurunan tegangan riak pada gelombang penuh dari jala-jala $50\ \text{Hz}$ kira-kira $\Delta V \approx \frac{I}{2 f C} = \frac{0{,}5}{2 \times 50 \times 1000 \times 10^{-6}} = 5\ \text{V}$. Riak sebesar itu terlalu besar, sehingga diperlukan kapasitor yang lebih besar atau regulator tegangan untuk memperoleh keluaran yang stabil.
