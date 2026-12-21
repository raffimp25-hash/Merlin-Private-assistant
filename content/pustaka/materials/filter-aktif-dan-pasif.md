---
title: Filter Aktif dan Pasif
category: elektronika
summary: Membandingkan filter pasif RC dan filter aktif berbasis op-amp, memahami fungsi alih, frekuensi potong, kemiringan redaman, dan contoh menghitung responsnya.
tags: [filter, filter-aktif, filter-pasif, frekuensi-potong]
---

Filter adalah rangkaian yang melewatkan pita frekuensi tertentu dan melemahkan frekuensi lain. Berdasarkan komponennya, filter dibedakan menjadi pasif yang hanya memakai resistor, kapasitor, dan induktor, serta aktif yang menyertakan penguat seperti op-amp. Keduanya dipakai mulai dari pemrosesan audio hingga pembersih derau sensor.

## Filter Pasif RC

Filter lolos-bawah RC sederhana tersusun dari resistor seri dan kapasitor paralel. Keluarannya diambil pada kapasitor sehingga frekuensi tinggi teredam. Fungsi alihnya:

$$H(f) = \frac{1}{1 + j 2\pi f R C}$$

Frekuensi potong saat magnitudo turun $3\ \text{dB}$ adalah $f_c = \frac{1}{2\pi R C}$. Di atas $f_c$, magnitudo turun sekitar $20\ \text{dB}$ per dekade. Filter lolos-tinggi diperoleh dengan menukar posisi resistor dan kapasitor. Merangkai beberapa tahap RC berurutan tanpa penyangga memang menambah kecuraman, tetapi tahap berikutnya ikut membebani tahap sebelumnya sehingga frekuensi potong bergeser. Karena itu impedansi tiap tahap perlu jauh lebih tinggi daripada tahap di depannya, atau tahap dipisahkan dengan buffer.

## Filter Aktif

Filter aktif menggunakan op-amp untuk memberi penguatan, penyangga impedansi, dan respons yang lebih curam tanpa induktor besar. Topologi Sallen-Key orde dua termasuk yang populer. Dengan dua atau lebih tahap, kemiringan redaman dapat dinaikkan, misalnya $40\ \text{dB}$ per dekade untuk orde empat. Jenis respons yang umum meliputi Butterworth yang datar, Chebyshev yang lebih tajam dengan riak, dan Bessel yang fasa linier. Untuk orde $n$, kemiringan redaman di luar pita mencapai sekitar $20n\ \text{dB}$ per dekade. Filter aktif membutuhkan catu daya, sehingga kurang cocok untuk sinyal berdaya besar.

## Contoh Perhitungan

Misalkan filter lolos-bawah pasif dengan $R = 10\ \text{k}\Omega$ dan $C = 10\ \text{nF}$. Maka $f_c = \frac{1}{2\pi \times 10^4 \times 10^{-8}} \approx 1592\ \text{Hz}$. Sinyal $3{,}2\ \text{kHz}$ berada satu oktaf di atas titik potong, sehingga magnitudonya turun sekitar $7\ \text{dB}$, yaitu keluarannya sekitar $0{,}45$ kali masukan. Filter ini cocok untuk meredam komponen frekuensi tinggi dari sinyal audio percakapan, misalnya sebelum sinyal dibaca pengubah analog ke digital.
