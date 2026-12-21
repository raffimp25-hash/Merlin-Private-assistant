---
title: Pengantar Jaringan Komputer dan Topologi
category: jaringan
summary: Konsep dasar jaringan komputer, manfaat berbagi sumber daya, klasifikasi berdasarkan cakupan, serta perbandingan topologi fisik dan logis yang umum digunakan.
tags: [jaringan-komputer, topologi, lan, wan]
---

# Pengantar Jaringan Komputer dan Topologi

Jaringan komputer adalah kumpulan perangkat yang saling terhubung sehingga dapat bertukar data dan berbagi sumber daya seperti berkas, printer, atau koneksi internet. Setiap perangkat dihubungkan melalui media transmisi, baik kabel maupun nirkabel, dan berkomunikasi menggunakan aturan bersama yang disebut protokol. Tanpa kesepakatan protokol, dua perangkat dengan merek berbeda tidak akan saling memahami format data yang dikirim.

## Klasifikasi Berdasarkan Cakupan

Berdasarkan jangkauan geografis, jaringan dibagi menjadi beberapa jenis. Personal Area Network (PAN) mencakup beberapa meter di sekitar satu orang, misalnya koneksi ponsel ke earbud. Local Area Network (LAN) menghubungkan perangkat dalam satu gedung atau kampus dengan kecepatan tinggi dan latensi rendah. Metropolitan Area Network (MAN) menjangkau satu kota, sedangkan Wide Area Network (WAN) menghubungkan jaringan antarnegara melalui penyedia layanan. Internet adalah contoh WAN terbesar yang menghubungkan jutaan jaringan lain.

## Topologi Jaringan

Topologi menggambarkan susunan hubungan antarsimpul. Topologi bus menghubungkan semua perangkat ke satu kabel utama sehingga murah, tetapi satu kerusakan kabel dapat melumpuhkan seluruh segmen. Topologi star memusatkan koneksi pada switch atau hub; kegagalan satu kabel hanya memengaruhi satu host, tetapi perangkat pusat menjadi titik kritis. Topologi ring membentuk lingkaran tertutup dan topologi mesh menyediakan banyak jalur alternatif sehingga tahan gangguan, dengan konsekuensi biaya kabel yang lebih besar. Pada topologi mesh penuh dengan $n$ simpul, jumlah tautan yang dibutuhkan adalah

$$E = \frac{n(n-1)}{2}$$

## Kinerja Dasar Jaringan

Kinerja jaringan sering dinyatakan dengan bandwidth dan latensi. Jika sebuah berkas berukuran $L$ bit dikirim melalui tautan berkapasitas $R$ bit per detik, waktu transmisinya adalah $t = \frac{L}{R}$. Sebagai contoh, berkas 40 MB ($40 \times 8 = 320$ Mbit) yang dikirim melalui tautan 100 Mbit/s membutuhkan waktu transmisi ideal $t = \frac{320}{100} = 3{,}2$ detik. Waktu tempuh nyata akan lebih lama karena adanya propagasi, antrean, dan overhead protokol.

Memahami topologi dan metrik kinerja membantu teknisi memilih desain yang sesuai dengan kebutuhan organisasi. Sebuah kantor kecil dengan puluhan komputer umumnya cukup memakai topologi star bertingkat, sedangkan pusat data menuntut redundansi mesh agar ketersediaan layanan tetap terjaga.
