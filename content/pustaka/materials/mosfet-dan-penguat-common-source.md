---
title: MOSFET dan Penguat Common-Source
category: elektronika
summary: Membahas MOSFET sebagai transistor efek medan, daerah operasi dan transkonduktansi, serta perhitungan titik kerja dan penguatan penguat common-source.
tags: [mosfet, penguat, common-source, transistor-efek-medan]
---

MOSFET adalah transistor efek medan yang dikendalikan oleh tegangan gerbang, bukan oleh arus. Karena gerbangnya terisolasi lapisan oksida, arus masukan pada kondisi tunak sangat kecil. MOSFET jenis enhancement merupakan yang paling umum, tersedia dalam kanal n dan kanal p, dan dipakai luas pada penguat serta sakelar daya.

## Karakteristik dan Daerah Operasi

MOSFET kanal-n enhancement mulai menghantar ketika tegangan gerbang-sumber melebihi tegangan ambang $V_{TH}$. Di daerah saturasi, hubungan arus saluran dengan tegangan gerbang kira-kira:

$$I_D \approx \frac{1}{2} k_n (V_{GS} - V_{TH})^2$$

dengan $k_n$ parameter transkonduktansi perangkat. Di daerah ohmik, MOSFET berperilaku seperti resistor terkendali dengan $R_{DS(on)}$ kecil. Transkonduktansinya $g_m = \frac{\partial I_D}{\partial V_{GS}}$ menentukan penguatan. Selain kanal-n dan kanal-p mode enhancement, dikenal pula mode deplesi yang sudah menghantar pada tegangan gerbang nol. Karena gerbang terisolasi oleh oksida tipis, impedansi masukannya sangat tinggi tetapi mudah rusak oleh tegangan berlebih atau muatan statis sehingga proteksi gerbang perlu diperhatikan. MOSFET daya juga memiliki kapasitansi parasitik yang membatasi kecepatan pensakelaran.

## Penguat Common-Source

Konfigurasi common-source serupa dengan common-emitter pada BJT. Sinyal gerbang dimodulasi terhadap titik kerja, lalu perubahan arus saluran mengembangkan tegangan pada resistor beban $R_D$. Penguatan tegangan pada pendekatan sinyal kecil adalah:

$$A_v \approx -g_m R_D$$

Bila beban berupa sumber arus aktif, penguatan dapat mendekati $g_m r_o$. Resistor pembagi tegangan pada gerbang dan resistor sumber dipakai untuk menetapkan titik kerja yang stabil.

## Contoh Perhitungan

Misalkan MOSFET memiliki $k_n = 2\ \text{mA/V}^2$, $V_{TH} = 2\ \text{V}$, dan diberi $V_{GS} = 4\ \text{V}$. Maka $I_D = 0{,}5 \times 2 \times (4-2)^2 = 4\ \text{mA}$. Dengan $g_m = k_n (V_{GS} - V_{TH}) = 4\ \text{mA/V}$ dan $R_D = 1\ \text{k}\Omega$, penguatan sekitar $-4$ kali. Arus saluran $4\ \text{mA}$ ini juga menentukan konsumsi daya dari catu. Pemilihan $R_D$ yang terlalu besar dapat mendorong MOSFET keluar dari saturasi, dan menaikkan rasio lebar terhadap panjang kanal akan memperbesar $k_n$ serta arusnya.
