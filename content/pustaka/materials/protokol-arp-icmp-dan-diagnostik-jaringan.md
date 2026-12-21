---
title: Protokol ARP, ICMP, dan Diagnostik Jaringan
category: jaringan
summary: Cara ARP menghubungkan alamat IP dengan MAC address, peran ICMP dalam pelaporan galat, dan langkah diagnostik memakai ping, traceroute, serta perhitungan packet loss.
tags: [arp, icmp, diagnostik, ping]
---

# Protokol ARP, ICMP, dan Diagnostik Jaringan

Ketika sebuah paket IP harus dikirim melalui jaringan lokal, perangkat pengirim perlu mengetahui MAC address tujuan agar bingkai Ethernet dapat dialamatkan. Address Resolution Protocol (ARP) menjawab kebutuhan tersebut. Setelah MAC tujuan diketahui, penerima dapat membalas dengan Internet Control Message Protocol (ICMP), protokol pendamping IP yang melaporkan galat dan mendukung pengujian konektivitas.

## ARP dan Tabel Neighbor

ARP bekerja dengan menyiarkan permintaan ("siapa yang memiliki alamat IP ini, kirimkan MAC Anda") ke seluruh segmen broadcast, lalu pemilik alamat menjawab secara unicast. Hasilnya disimpan di tabel ARP sementara agar tidak perlu bertanya ulang untuk setiap paket. Pada IPv6, fungsinya digantikan Neighbor Discovery Protocol. Tabel ARP yang dipenuhi entri tidak sah dapat dieksploitasi melalui ARP spoofing, karena itu banyak switch modern menerapkan DHCP snooping dan dynamic ARP inspection.

## ICMP dan Alat Diagnostik

ICMP mengirim pesan seperti destination unreachable, time exceeded, dan echo request/reply. Perintah ping memanfaatkan echo request dan echo reply untuk mengukur round-trip time (RTT), sedangkan traceroute memanfaatkan time exceeded dengan menaikkan nilai time-to-live paket sehingga jalur hop demi hop terlihat. Sistem operasi tertentu juga memakai ICMP untuk path MTU discovery agar paket tidak terfragmentasi. Banyak firewall membatasi sebagian pesan ICMP, sehingga hasil pengujian perlu ditafsirkan dengan hati-hati.

## Menghitung Packet Loss

Dari sekian paket uji, packet loss dihitung sebagai persentase paket yang tidak dijawab:

$$P_{\text{loss}} = \frac{N_{\text{hilang}}}{N_{\text{dikirim}}} \times 100\%$$

Misalkan ping mengirim 20 paket dan 19 mendapat balasan. Maka $P_{\text{loss}} = \frac{1}{20} \times 100\% = 5\%$. Jika rata-rata RTT sampel yang berhasil adalah 18 ms, nilai itu menunjukkan latensi lokal yang wajar, tetapi packet loss 5 persen tetap mengganggu aplikasi real-time seperti panggilan video. Loss yang muncul sejak hop pertama biasanya menandakan masalah kabel atau Wi-Fi, sedangkan loss yang baru muncul di hop tertentu mengarah ke tautan bermasalah di jalur tersebut.

## Penerapan Singkat

Seorang teknisi menerima laporan bahwa komputer lab tidak dapat mengakses server. Ia memeriksa tabel ARP untuk memastikan gateway terdeteksi, melakukan ping ke gateway, lalu traceroute ke server. Hasilnya, paket mencapai hop pertama tanpa loss tetapi hilang setelah router kedua. Laporan pun difokuskan ke pengelola tautan tersebut, bukan ke komputer pengguna, sehingga perbaikan menjadi lebih cepat dan terarah.
