---
title: IPv6 Dasar
category: jaringan
summary: Alasan peralihan dari IPv4 ke IPv6, struktur alamat 128 bit, notasi penulisan ringkas, jenis prefix, serta perhitungan kapasitas ruang alamat.
tags: [ipv6, pengalamatan, jaringan]
---

# IPv6 Dasar

Keterbatasan IPv4 mendorong dirancangnya IPv6, versi protokol internet dengan alamat 128 bit. Perbedaan tidak hanya pada ukuran alamat, tetapi juga pada cara pengalamatan, penemuan tetangga, dan konfigurasi otomatis. Standar IPv6 ditetapkan dalam RFC 8200, dan adopsi global terus bertambah seiring menipisnya pasokan alamat IPv4 publik.

## Struktur dan Notasi Alamat

Alamat IPv6 ditulis sebagai delapan kelompok angka heksadesimal yang dipisahkan titik dua, misalnya 2001:0db8:0000:0000:0000:0000:0000:0001. Dua nol di depan dalam tiap kelompok boleh dihilangkan, dan satu rangkaian kelompok bernilai nol yang berurutan dapat dipadatkan menjadi simbol dua titik dua (::). Alamat di atas menjadi 2001:db8::1. Pemadatan hanya boleh dilakukan sekali agar alamat tidak ambigu.

Panjang prefix alamat ditulis seperti CIDR, misalnya 2001:db8:abcd::/48. Karena panjang alamat 128 bit, sebuah prefix /64 menyisakan $h = 128 - 64 = 64$ bit untuk host. Jumlah alamat dalam satu subnet /64 adalah

$$N = 2^{64} \approx 1{,}84 \times 10^{19}$$

Angka itu jauh melampaui kebutuhan koneksi perangkat dalam jaringan mana pun saat ini. Tingginya kapasitas inilah yang membuat IPv6 praktis menghapus ketergantungan pada NAT.

## Jenis Alamat dan Mekanisme Kunci

Ada tiga jenis alamat: unicast untuk satu antarmuka, multicast untuk kelompok penerima, dan anycast untuk satu anggota terdekat dari sekelompok server. Broadcast tidak lagi digunakan; fungsinya digantikan multicast terbatas. Loopback ditulis ::1 dan alamat tak tentu ditulis ::. Setiap antarmuka unicast juga memiliki link-local address berawalan fe80::/10 untuk komunikasi dalam tautan lokal.

## SLAAC dan Penerapan

IPv6 mendukung konfigurasi otomatis tanpa server DHCP melalui Stateless Address Autoconfiguration (SLAAC). Perangkat membentuk alamat dari prefix yang diiklankan router dengan Router Advertisement dan pengenal antarmuka, lalu memeriksa keunikan alamat tersebut melalui Neighbor Discovery Protocol. Sebagai contoh, pada jaringan laboratorium dengan prefix 2001:db8:10::/64, router mengirim advertisement sehingga komputer pengguna otomatis mendapat alamat 2001:db8:10::1a2b dan gateway link-local router. Administrator tetap disarankan merencanakan penomoran dan keamanan router advertisement, termasuk mematikan advertisement yang tidak diinginkan.
