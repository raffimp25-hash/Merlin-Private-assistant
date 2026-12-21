---
title: Pengalamatan IPv4, Subnetting, dan CIDR
category: jaringan
summary: Dasar pengalamatan IPv4, notasi CIDR, cara menghitung jumlah host dan rentang alamat tiap subnet, serta contoh perancangan pembagian jaringan.
tags: [ipv4, subnetting, cidr, network]
---

# Pengalamatan IPv4, Subnetting, dan CIDR

Setiap antarmuka jaringan membutuhkan alamat unik agar dapat dijangkau. IPv4 menggunakan alamat 32 bit yang biasanya ditulis sebagai empat oktet desimal, misalnya 192.168.10.25. Alamat tersebut dipisahkan menjadi bagian network dan bagian host oleh subnet mask. Notasi Classless Inter-Domain Routing (CIDR) menyatakan banyaknya bit network dengan garis miring, misalnya 192.168.10.0/24 berarti 24 bit pertama adalah prefix network.

## Menghitung Host dalam Subnet

Jika panjang prefix adalah $p$, maka sisa bit untuk host adalah $h = 32 - p$. Jumlah alamat total dalam satu blok adalah $2^h$, tetapi dua alamat selalu dicadangkan untuk alamat network dan broadcast pada subnet standar, sehingga jumlah host yang dapat dipakai adalah

$$N_{\text{host}} = 2^{h} - 2$$

Sebagai contoh, prefix /26 memiliki $h = 6$, sehingga total alamat $2^6 = 64$ dan host usable $64 - 2 = 62$. Ukuran blok /26 adalah 64 alamat; karena itu subnet /26 selalu dimulai pada kelipatan 64.

## Contoh Perhitungan Subnetting

Sebuah kampus menerima blok 192.168.1.0/24 yang harus dibagi menjadi empat subnet sama besar untuk laboratorium. Prefix baru adalah $24 + 2 = 26$ karena $2^2 = 4$. Keempat subnetnya adalah:

- 192.168.1.0/26, host 192.168.1.1 sampai 192.168.1.62, broadcast 192.168.1.63
- 192.168.1.64/26, host 192.168.1.65 sampai 192.168.1.126, broadcast 192.168.1.127
- 192.168.1.128/26, host 192.168.1.129 sampai 192.168.1.190, broadcast 192.168.1.191
- 192.168.1.192/26, host 192.168.1.193 sampai 192.168.1.254, broadcast 192.168.1.255

Alamat 192.168.1.78 termasuk subnet kedua karena jatuh di antara 64 dan 127, sehingga alamat network-nya 192.168.1.64.

## Rentang Privat dan Penerapan

Ruang alamat privat yang ditetapkan RFC 1918 adalah 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16. Alamat ini tidak dirutekan di internet sehingga aman dipakai ulang di jaringan lokal, dan akses keluar dilakukan melalui NAT. Dalam praktik, subnetting memungkinkan pengelola memisahkan jaringan mahasiswa, dosen, dan tamu, membatasi siaran broadcast, serta menyederhanakan aturan keamanan. Teknisi biasanya memeriksa apakah dua perangkat berada pada subnet yang sama dengan membandingkan hasil operasi bitwise AND antara alamat IP dan subnet mask.
