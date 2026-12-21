---
title: Keamanan Jaringan, Firewall, dan VPN
category: jaringan
summary: Prinsip keamanan jaringan, cara firewall menyaring lalu lintas, fungsi VPN melindungi data di jaringan publik, serta perhitungan entropi kata sandi.
tags: [keamanan-jaringan, firewall, vpn, kriptografi]
---

# Keamanan Jaringan, Firewall, dan VPN

Keamanan jaringan bertujuan menjaga kerahasiaan, integritas, dan ketersediaan data serta layanan. Tiga gagasan dasar yang perlu dipahami adalah autentikasi, otorisasi, dan pencatatan aktivitas. Untuk mewujudkannya, organisasi menggabungkan kontrol berlapis, mulai dari konfigurasi perangkat, pembagian jaringan, hingga penyaringan lalu lintas dan enkripsi.

## Firewall dan Kebijakan Akses

Firewall menyaring paket berdasarkan aturan yang mempertimbangkan alamat sumber dan tujuan, protokol, serta port. Model tradisional memakai daftar aturan berurutan dengan aksi izinkan atau tolak, dan aturan pertama yang cocok yang menentukan keputusan. Firewall stateful melacak koneksi aktif sehingga balasan dari koneksi yang diizinkan dapat diterima tanpa aturan tambahan. Prinsipnya adalah menolak secara bawaan dan hanya membuka port yang benar-benar dibutuhkan. Misalnya, server web cukup membuka port 443 dan 22 dari alamat administrator, sementara port lain ditutup.

## VPN dan Terowongan Terenkripsi

Virtual Private Network membangun terowongan terenkripsi antara klien dan gerbang VPN atau antara dua jaringan. Data yang melewati internet publik dibungkus sehingga penyadap tidak dapat membaca isinya dan tidak dapat mengubahnya tanpa terdeteksi. VPN akses jarak jauh memungkinkan dosen mengakses sistem internal kampus dari rumah, sedangkan VPN situs ke situs menghubungkan jaringan dua kampus. Protokol modern seperti WireGuard dan IPsec menyediakan enkripsi kuat dengan overhead yang relatif kecil. Perlu dicatat, VPN melindungi data selama transit, bukan isi perangkat jika perangkat tersebut terinfeksi.

## Kekuatan Kata Sandi dan Kunci

Keamanan akses sangat bergantung pada kekuatan rahasia. Jika kata sandi sepanjang $L$ karakter dipilih dari alfabet berukuran $N$, entropinya adalah $H = L \log_2 N$. Contohnya, kata sandi 12 karakter dari 62 kemungkinan karakter memiliki $H = 12 \times \log_2 62 \approx 71{,}4$ bit. Untuk kunci AES-256, ruang kunci adalah $2^{256}$, jauh melampaui kemampuan pencarian brute force saat ini. Namun, lemahnya pengelolaan kunci dan kata sandi yang dipakai ulang tetap menjadi jalur serangan yang umum.

## Penerapan Singkat

Sebuah instansi menerapkan firewall di tepi jaringan dengan kebijakan hanya mengizinkan HTTPS keluar dan surel, memisahkan server publik pada zona demiliterisasi, serta mewajibkan autentikasi multifaktor. Karyawan yang bekerja dari luar memakai klien VPN dengan verifikasi sertifikat. Setelah perubahan aturan, tim memantau log penolakan untuk memastikan layanan sah tidak ikut terblokir.
