---
title: Jaringan Nirkabel dan Standar 802.11
category: jaringan
summary: Konsep jaringan nirkabel, evolusi standar IEEE 802.11, kanal dan interferensi, serta perhitungan kapasitas kanal menggunakan teorema Shannon.
tags: [wifi, 802-11, nirkabel, kapasitas]
---

# Jaringan Nirkabel dan Standar 802.11

Jaringan nirkabel memungkinkan perangkat berkomunikasi tanpa kabel melalui gelombang radio. Standar IEEE 802.11, yang populer disebut Wi-Fi, mengatur lapisan fisik dan akses media pada pita 2,4 GHz, 5 GHz, dan 6 GHz. Keunggulan utamanya adalah mobilitas dan kemudahan pemasangan, tetapi medium radio bersifat bersama sehingga kapasitas dan keandalan dipengaruhi interferensi serta jumlah pengguna.

## Standar dan Pita Frekuensi

Generasi awal 802.11b bekerja pada 2,4 GHz dengan kecepatan 11 Mbit/s. Standar 802.11g meningkatkan pita yang sama hingga 54 Mbit/s, sedangkan 802.11n memperkenalkan MIMO dan kanal 40 MHz. Standar 802.11ac beroperasi di 5 GHz dengan kanal lebar hingga 160 MHz, lalu 802.11ax (Wi-Fi 6) meningkatkan efisiensi melalui OFDMA dan modulasi 1024-QAM. Wi-Fi 6E menambah pita 6 GHz yang relatif bersih. Pita 2,4 GHz memiliki jangkauan lebih jauh tetapi hanya menyediakan tiga kanal tidak saling tumpang tindih, yaitu kanal 1, 6, dan 11 pada lebar 20 MHz.

## Kapasitas Kanal dan Shannon

Batas teoretis kapasitas kanal dengan bandwidth $B$ dan rasio signal-to-noise $SNR$ diberikan teorema Shannon-Hartley:

$$C = B \log_2(1 + SNR)$$

Sebagai contoh, kanal 20 MHz dengan $SNR = 20$ dB. Rasio daya $20$ dB setara dengan $10^{20/10} = 100$, sehingga $C = 20 \times 10^6 \times \log_2(101) \approx 20 \times 10^6 \times 6{,}66 \approx 133$ Mbit/s. Nilai ini adalah batas atas teoretis; throughput nyata lebih rendah karena overhead bingkai, manajemen, dan berbagi medium di antara banyak klien. Di sisi lain, setiap kenaikan 3 dB pada SNR kira-kira menggandakan rasio daya, tetapi kenaikan kapasitasnya tidak linear karena sifat fungsi logaritma.

## Penerapan Singkat

Sebuah ruang kelas dengan 40 mahasiswa memakai satu access point di kanal 2,4 GHz yang sama dengan jaringan tetangga. Akibat kontensi medium, latensi naik dan throughput per pengguna turun. Teknisi dapat memindahkan access point ke pita 5 GHz, mempersempit kanal jika interferensi tinggi, atau menambah access point dengan pengaturan daya dan kanal yang direncanakan melalui survei situs. Prinsipnya, kapasitas total adalah hasil bersama dari lebar kanal, kualitas sinyal, dan jumlah perangkat yang berbagi medium.
