---
title: Arsitektur Komputer Dasar dan CPU
category: komputer
summary: Mengulas model von Neumann, siklus instruksi CPU, pipeline, hierarki memori, serta contoh menghitung waktu eksekusi program dari jumlah instruksi dan CPI.
tags: [arsitektur-komputer, cpu, pipeline, hierarki-memori]
---

Arsitektur komputer mempelajari bagaimana komponen perangkat keras disusun dan bagaimana instruksi dijalankan. Model yang paling banyak dipakai adalah arsitektur von Neumann, yang memisahkan memori, unit kendali, unit aritmetika logika, serta unit masukan dan keluaran, semuanya terhubung melalui bus.

## Siklus Instruksi CPU

Central processing unit (CPU) menjalankan program melalui siklus ambil, dekode, dan eksekusi. Program counter menunjukkan alamat instruksi berikutnya, lalu instruksi diambil dari memori ke register instruksi. Unit kendali menafsirkan opcode dan memberi sinyal ke unit aritmetika logika atau register. Setiap siklus clock menggerakkan satu tahap. Waktu eksekusi program secara kasar adalah:

$$T \approx \frac{N_{instruksi} \times CPI}{f_{clock}}$$

dengan $CPI$ jumlah rata-rata siklus per instruksi. Register menyimpan operand sementara, dan unit aritmetika logika menjalankan operasi seperti penjumlahan, perbandingan, serta operasi logika bitwise. Instruksi lompatan mengubah program counter sehingga alur program dapat bercabang atau berulang. Pipeline memecah instruksi menjadi beberapa tahap yang bekerja paralel sehingga banyak instruksi bisa selesai bersamaan, sementara bahaya pipeline seperti ketergantungan data ditangani dengan forwarding atau penundaan siklus.

## Hierarki Memori dan Periferal

Karena memori cepat mahal, komputer memakai hierarki: register, cache L1 hingga L3, memori utama RAM, dan penyimpanan permanen. Prinsip lokalitas membuat sebagian besar akses dilayani cache. CPU berkomunikasi dengan periferal melalui bus dan pengendali interrupt. Arsitektur RISC dan CISC membedakan cara menyusun instruksi; RISC memakai instruksi sederhana berjumlah banyak, sedangkan CISC memakai instruksi kompleks.

## Contoh Perhitungan

Sebuah program berisi $10^6$ instruksi dijalankan pada CPU $2\ \text{GHz}$ dengan CPI rata-rata 2. Waktu eksekusinya sekitar $(10^6 \times 2)/(2 \times 10^9) = 10^{-3}\ \text{s}$ atau 1 milidetik. Jika kompiler dan desain mikroarsitektur menurunkan CPI menjadi 1,5, waktu eksekusi turun menjadi $0{,}75\ \text{ms}$. Jika frekuensi dinaikkan menjadi $3\ \text{GHz}$ dengan CPI tetap 1,5, waktunya menjadi sekitar $0{,}5\ \text{ms}$. Peningkatan frekuensi clock juga mempercepat eksekusi, tetapi dibatasi konsumsi daya dan panas.
