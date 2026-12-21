---
title: Model OSI dan TCP/IP
category: jaringan
summary: Perbandingan model referensi OSI tujuh lapisan dengan model TCP/IP empat lapisan, fungsi tiap lapisan, serta perhitungan efisiensi enkapsulasi data.
tags: [osi, tcp-ip, protokol, enkapsulasi]
---

# Model OSI dan TCP/IP

Komunikasi jaringan yang andal membutuhkan cara berpikir berlapis. Setiap lapisan menangani satu tanggung jawab khusus dan melayani lapisan di atasnya tanpa harus mengetahui detail lapisan di bawahnya. Model Open Systems Interconnection (OSI) yang dirumuskan ISO membagi proses komunikasi menjadi tujuh lapisan, sedangkan model TCP/IP yang menjadi dasar internet meringkasnya menjadi empat lapisan. Keduanya bersifat konseptual dan membantu teknisi melokalisasi gangguan.

## Tujuh Lapisan OSI

Dari bawah ke atas, lapisan tersebut adalah physical, data link, network, transport, session, presentation, dan application. Lapisan physical mengurus sinyal, voltase, dan bentuk konektor. Data link mengatur pengalamatan fisik seperti MAC address dan deteksi kesalahan per bingkai. Network menangani pengalamatan logis dan pemilihan jalur, misalnya oleh IP. Transport menyediakan pengiriman ujung ke ujung, misalnya TCP yang andal atau UDP yang ringan. Session, presentation, dan application menangani dialog, format data, serta antarmuka langsung ke pengguna.

## Pemetaan ke Model TCP/IP

Model TCP/IP menggabungkan session, presentation, dan application menjadi satu lapisan application; lapisan transport dan internet berdiri sendiri; sedangkan physical dan data link disatukan menjadi lapisan network access. Perbedaan ini penting: protokol nyata seperti HTTP, TLS, TCP, IP, dan Ethernet dipetakan ke lapisan, bukan ke lapisan OSI secara harfiah. Ketika paket dikirim, data turun melewati lapisan dan setiap lapisan menambahkan kepala (header) sendiri, proses yang disebut enkapsulasi.

## Perhitungan Overhead Enkapsulasi

Misalkan payload aplikasi berukuran $L = 1200$ byte. Header TCP 20 byte, header IP 20 byte, dan header Ethernet 14 byte ditambah trailer 4 byte. Total overhead menjadi $H = 20 + 20 + 14 + 4 = 58$ byte. Efisiensi pengiriman payload adalah

$$\eta = \frac{L}{L + H} \times 100\% = \frac{1200}{1258} \times 100\% \approx 95{,}4\%$$

Nilai ini menunjukkan bahwa sekitar 4,6 persen kapasitas terpakai untuk kontrol. Semakin kecil payload, semakin besar proporsi overhead karena header berukuran tetap.

## Penerapan Singkat

Saat mahasiswa membuka situs kampus, browser menjalankan HTTP di lapisan application, TLS mengenkripsi data, TCP memecahnya menjadi segmen dan mengatur retransmisi, IP membungkusnya menjadi paket, lalu Ethernet mengirimkannya sebagai bingkai ke gateway. Jika halaman gagal dimuat, teknisi dapat memeriksa berurutan: kabel atau Wi-Fi, alamat IP, koneksi TCP, lalu layanan aplikasi. Pendekatan berlapis inilah yang membuat diagnosis jaringan sistematis.
