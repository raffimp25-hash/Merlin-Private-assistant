---
title: Termodinamika dan Gas Ideal
category: fisika
summary: Membahas persamaan keadaan gas ideal, proses termodinamika dasar, hukum pertama termodinamika, serta hubungan kalor, usaha, dan perubahan energi dalam.
tags: [termodinamika, gas-ideal, kalor, usaha]
---

Termodinamika mempelajari hubungan antara energi dalam bentuk kalor dan usaha. Dalam sistem gas, energi internal berkaitan dengan gerak acak partikel-partikel penyusunnya. Hukum pertama termodinamika merupakan penerapan kekekalan energi pada sistem yang mengalami pertukaran kalor dan usaha dengan lingkungannya. Dengan memahami proses-proses dasar, kita dapat menganalisis mesin kalor, lemari pendingin, dan berbagai fenomena atmosfer.

## Gas ideal dan proses termodinamika

Gas ideal dimodelkan sebagai kumpulan partikel yang bergerak acak, tidak memiliki volume sendiri, dan tidak berinteraksi kecuali saat bertumbukan. Persamaan keadaannya adalah
$$PV = nRT,$$
dengan $P$ tekanan, $V$ volume, $n$ jumlah mol, $R = 8{,}314\ \text{J/(mol}\cdot\text{K)}$, dan $T$ suhu mutlak dalam kelvin. Suhu dalam persamaan gas ideal selalu dinyatakan dalam kelvin, bukan derajat Celsius, agar perbandingan besaran tetap konsisten. Kesalahan satuan suhu merupakan sumber kekeliruan yang umum. Proses isotermal berlangsung pada suhu tetap sehingga $PV$ konstan. Proses isokhorik berlangsung pada volume tetap sehingga tidak ada usaha, sedangkan proses isobarik berlangsung pada tekanan tetap dengan usaha $W = P\Delta V = nR\Delta T$. Proses adiabatik terjadi tanpa pertukaran kalor, misalnya ketika gas dimampatkan atau diekspansi dengan sangat cepat.

## Hukum pertama termodinamika

Hukum pertama termodinamika ditulis
$$\Delta U = Q - W,$$
dengan $\Delta U$ perubahan energi dalam, $Q$ kalor yang masuk ke sistem, dan $W$ usaha yang dilakukan sistem terhadap lingkungan. Jika sistem menerima kalor, $Q$ positif; jika sistem melakukan usaha, $W$ positif. Untuk gas monoatomik ideal, energi dalamnya $U = \frac{3}{2}nRT$. Pada proses isotermal gas ideal, $\Delta U = 0$ sehingga $Q = W$. Pada proses adiabatik, $Q = 0$ sehingga $\Delta U = -W$: gas yang diekspansi secara adiabatik akan mendingin. Siklus termodinamika mengembalikan sistem ke keadaan awal sehingga $\Delta U = 0$ dan usaha neto sama dengan kalor neto. Efisiensi mesin kalor didefinisikan sebagai perbandingan usaha neto terhadap kalor yang diserap dari reservoir bersuhu tinggi.

## Contoh penerapan

Dua mol gas monoatomik ideal dipanaskan pada tekanan tetap sehingga suhunya naik $50\ \text{K}$. Usaha yang dilakukan gas adalah
$$W = nR\Delta T = 2(8{,}314)(50) \approx 831\ \text{J}.$$
Perubahan energi dalamnya $\Delta U = \frac{3}{2}nR\Delta T = \frac{3}{2}(831) \approx 1247\ \text{J}$. Kalor yang diperlukan $Q = \Delta U + W \approx 2078\ \text{J}$. Hasil ini menunjukkan bahwa pada tekanan tetap, kalor yang masuk digunakan untuk menaikkan energi dalam sekaligus melakukan usaha ekspansi.
