---
title: Mikrokontroler dan Pemrograman Embedded Dasar
category: elektronika
summary: Mengenal arsitektur mikrokontroler, siklus eksekusi instruksi, pemrograman firmware tingkat rendah dengan C, serta penggunaan interupsi dan timer.
tags: [mikrokontroler, embedded, firmware, pemrograman-c]
---

Mikrokontroler adalah komputer kecil dalam satu chip yang berisi prosesor, memori program, memori data, dan peripheralnya. Berbeda dengan mikroprosesor pada komputer pribadi, mikrokontroler dirancang untuk menjalankan satu tugas khusus secara berulang, misalnya mengatur motor, membaca tombol, atau mengirim data sensor.

## Arsitektur dan Siklus Eksekusi

Mikrokontroler umumnya memiliki arsitektur Harvard dengan memori program dan data terpisah, serta register tujuan umum. Program disimpan dalam memori flash dan dieksekusi langkah demi langkah berdasarkan clock. Setiap instruksi sederhana membutuhkan beberapa siklus clock, sehingga waktu eksekusi dapat dihitung dari frekuensi kerja $f_{clk}$:

$$T_{inst} = \frac{N_{siklus}}{f_{clk}}$$

Selain inti prosesor, tersedia GPIO, timer, ADC, UART, dan antarmuka lain yang dikendalikan melalui register, serta pada sebagian keluarga tersedia EEPROM untuk menyimpan data kalibrasi.

## Pemrograman Tingkat Rendah dan C

Pengembangan firmware lazimnya memakai bahasa C dengan akses langsung ke register, pustaka HAL, atau bahasa assembly untuk bagian yang kritis terhadap waktu. Struktur program biasanya terdiri dari inisialisasi lalu loop utama tanpa akhir. Interupsi dipakai untuk menangani peristiwa mendadak seperti timer habis atau data masuk sehingga prosesor tidak perlu terus-menerus memeriksa status. Penggunaan variabel volatil dan penanganan debounce tombol adalah hal praktis yang sering ditemui. Perancangan firmware yang baik memisahkan inisialisasi, logika aplikasi, dan penanganan interupsi, serta menghindari penundaan panjang di dalam rutin interupsi. Variabel yang diubah oleh interupsi ditandai volatil agar kompiler tidak salah mengoptimalkannya. Untuk sistem yang lebih rumit, penjadwal sederhana atau sistem operasi waktu nyata membantu mengatur banyak tugas.

## Contoh Perhitungan

Sebuah mikrokontroler berjalan pada $16\ \text{MHz}$ dan instruksi loop membutuhkan empat siklus. Waktu satu iterasi kira-kira $4 / (16 \times 10^6) = 0{,}25\ \mu\text{s}$. Loop yang diulang 1000 kali memerlukan sekitar $250\ \mu\text{s}$. Jika dibutuhkan jeda $1\ \text{ms}$, program dapat memakai timer perangkat keras agar waktu tetap akurat meskipun ada interupsi lain yang berjalan. Dengan cara ini, penundaan singkat tidak membebani prosesor dan tidak bergantung pada ketepatan loop perangkat lunak.
