---
title: DNS dan DHCP dalam Praktik
category: jaringan
summary: Cara kerja DNS menerjemahkan nama domain menjadi alamat IP, cara DHCP meminjamkan konfigurasi jaringan secara otomatis, dan contoh perencanaan pool alamat.
tags: [dns, dhcp, layanan-jaringan, ip]
---

# DNS dan DHCP dalam Praktik

Dua layanan inti yang membuat jaringan nyaman dipakai adalah DNS dan DHCP. Domain Name System memungkinkan pengguna memakai nama seperti kampus.ac.id alih-alih menghafal alamat IP. Dynamic Host Configuration Protocol menugaskan alamat IP, gateway, dan server DNS kepada perangkat secara otomatis saat perangkat bergabung ke jaringan.

## Resolusi Nama pada DNS

DNS bersifat hierarkis dan terdistribusi. Resolver biasanya bertanya ke server rekursif, yang kemudian menelusuri root server, server top-level domain seperti .id, hingga server otoritatif untuk nama tujuan. Jawaban disimpan sementara sesuai time-to-live (TTL) sehingga kueri berikutnya lebih cepat. Jenis catatan umum meliputi A untuk IPv4, AAAA untuk IPv6, CNAME untuk alias, MX untuk surel, dan TXT untuk verifikasi atau kebijakan. Jika TTL suatu catatan 300 detik, perubahan alamat baru terlihat merata setelah maksimal sekitar lima menit pada resolver yang menghormati TTL tersebut.

## DHCP dan Ruang Alamat

DHCP bekerja melalui empat pesan pokok: discover, offer, request, dan acknowledge. Server menyewakan alamat untuk jangka waktu tertentu, dan klien memperbarui sewa sebelum kedaluwarsa. Sebagian alamat sebaiknya dikecualikan untuk perangkat dengan alamat tetap seperti router, switch, dan server cetak. Untuk subnet dengan bagian host $h$, jumlah alamat host yang tersedia adalah $N = 2^{h} - 2$, lalu pool dinamis dikurangi alamat yang dipesan.

## Contoh Perencanaan Pool

Sebuah laboratorium memakai subnet 192.168.20.0/24. Bagian host memiliki $h = 8$, sehingga tersedia $2^8 - 2 = 254$ alamat host. Router memakai 192.168.20.1, server DNS di 192.168.20.2, dan sepuluh perangkat lain memakai alamat tetap. Jika seluruh alamat tetap tersebut berada dalam subnet yang sama, pool DHCP yang dapat disewakan adalah $254 - 12 = 242$ alamat, misalnya rentang 192.168.20.20 sampai 192.168.20.254 ditambah beberapa alamat awal yang tidak dipakai. Rentang pool ditulis eksplisit di konfigurasi agar tidak bertabrakan dengan alamat statis.

## Penerapan Singkat

Ketika mahasiswa menghubungkan laptop ke jaringan lab, klien mengirim DHCP discover. Server membalas dengan alamat dari pool, gateway, dan DNS. Kemudian saat browser membuka lab.kampus.ac.id, resolver menanyakan catatan A, mendapat alamat 10.20.1.5, dan koneksi TCP dimulai ke alamat tersebut. Bila situs tidak terbuka, memeriksa konfigurasi IP dari DHCP dan menguji resolusi nama dengan alat seperti nslookup atau dig membantu memisahkan masalah alamat dari masalah DNS.
