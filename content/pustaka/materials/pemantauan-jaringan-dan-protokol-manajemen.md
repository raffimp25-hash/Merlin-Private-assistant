---
title: Pemantauan Jaringan dan Protokol Manajemen
category: jaringan
summary: Tujuan pemantauan jaringan, peran SNMP, syslog, dan NetFlow, metrik ketersediaan layanan, serta contoh perhitungan availability dan interval polling.
tags: [snmp, pemantauan, jaringan, manajemen]
---

# Pemantauan Jaringan dan Protokol Manajemen

Jaringan yang sudah berjalan tetap perlu dipantau agar gangguan terdeteksi sebelum pengguna melaporkannya. Pemantauan mencakup pengumpulan metrik perangkat, penerimaan log, analisis aliran lalu lintas, dan pengujian layanan dari sisi pengguna. Dengan data yang baik, teknisi dapat membedakan antara gangguan sesaat dan tren yang mengarah pada kegagalan.

## SNMP dan Protokol Pendukung

Simple Network Management Protocol (SNMP) memungkinkan stasiun manajemen membaca atau mengubah objek di perangkat melalui Management Information Base (MIB). Agen di perangkat menyimpan penghitung seperti jumlah antarmuka, pemakaian CPU, dan lalu lintas per port. SNMPv3 menambahkan autentikasi dan enkripsi, berbeda dari versi sebelumnya yang mengirim community string dalam bentuk teks biasa. Mekanisme trap memungkinkan perangkat mengirim pemberitahuan segera ketika suatu peristiwa terjadi, sedangkan polling mengambil data secara berkala. Protokol lain yang melengkapi adalah syslog untuk pengiriman log dan NetFlow atau IPFIX untuk meringkas informasi aliran paket.

## Interval Polling dan Beban

Semakin sering polling dilakukan, semakin cepat anomali terlihat, tetapi semakin besar beban yang ditimbulkan. Jika satu kueri mengambil $k$ objek dan dilakukan setiap interval $T$ detik, laju permintaan per perangkat adalah $k/T$ objek per detik. Untuk 200 perangkat, 40 objek per polling, dan interval 60 detik, total objek yang diproses adalah $200 \times 40 / 60 \approx 133$ objek per detik. Interval 30 detik menggandakan angka tersebut, sehingga kapasitas server pemantau perlu direncanakan.

## Availability dan Indikator Layanan

Ketersediaan layanan biasanya dihitung dari waktu operasional dibandingkan total waktu pengamatan, atau dari hubungan antara mean time between failures (MTBF) dan mean time to repair (MTTR):

$$A = \frac{MTBF}{MTBF + MTTR} \times 100\%$$

Jika sebuah router rata-rata bekerja 990 jam sebelum gangguan 10 jam, maka $A = \frac{990}{1000} \times 100\% = 99\%$. Angka ini setara dengan sekitar 7,3 jam gangguan per bulan bila dihitung dari total 730 jam. Indikator lain yang penting adalah utilisasi tautan, packet loss, latensi, dan jumlah galat antarmuka.

## Penerapan Singkat

Tim jaringan kampus memasang server pemantau yang melakukan polling SNMP setiap menit ke switch inti, menerima trap untuk perubahan status port, dan menyimpan log syslog selama 30 hari. Grafik utilisasi uplink menunjukkan kenaikan bertahap setiap sore. Dari data itu, tim merencanakan penambahan kapasitas sebelum utilisasi mencapai ambang kritis, alih-alih menunggu keluhan pengguna muncul.
