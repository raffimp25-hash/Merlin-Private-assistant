---
title: Ethernet, Switching, dan VLAN
category: jaringan
summary: Prinsip kerja Ethernet dan switch serta cara VLAN membagi satu infrastruktur fisik menjadi beberapa domain broadcast yang terpisah.
tags: [ethernet, switch, vlan, trunking]
---

# Ethernet, Switching, dan VLAN

Ethernet adalah standar dominan untuk jaringan lokal berkabel. Perangkat Ethernet mengirim data dalam bingkai (frame) yang memuat MAC address sumber dan tujuan, tipe EtherType, payload, serta frame check sequence. Switch mempelajari MAC address dari setiap bingkai yang masuk dan mencatatnya pada tabel forwarding, sehingga bingkai hanya diteruskan ke port tujuan. Perilaku ini membedakan switch dari hub yang menyiarkan setiap bingkai ke semua port.

## Switching dan Domain Broadcast

Ketika alamat tujuan belum ada di tabel, switch akan membanjiri bingkai ke semua port lain dalam domain broadcast yang sama. ARP request dan siaran lain mengalami perlakuan tersebut. Jika seluruh gedung berada dalam satu VLAN, setiap siaran mencapai semua perangkat dan dapat menurunkan kinerja saat jumlah host besar. Switch juga mencegah loop dengan Spanning Tree Protocol atau mekanisme serupa, karena loop bingkai dapat membanjiri jaringan.

## VLAN dan Trunking

Virtual LAN memungkinkan administrator membagi satu switch fisik menjadi beberapa jaringan logis terpisah. Port dapat ditetapkan ke VLAN 10 untuk dosen dan VLAN 20 untuk mahasiswa, sehingga siaran satu VLAN tidak bocor ke VLAN lain. Ketika beberapa switch dihubungkan, tautan trunk membawa bingkai dari banyak VLAN dengan menambahkan tag IEEE 802.1Q berukuran 4 byte pada bingkai. Tag ini berisi VLAN identifier 12 bit sehingga mendukung hingga $2^{12} = 4096$ nilai VLAN, dengan sebagian nilai dicadangkan.

## Perhitungan Utilisasi Tautan

Misalkan 24 port akses masing-masing rata-rata mengirim 80 Mbit/s dan dihubungkan ke satu tautan uplink 1 Gbit/s. Total beban adalah $24 \times 80 = 1920$ Mbit/s, sehingga rasio utilisasi uplink

$$U = \frac{1920}{1000} \times 100\% = 192\%$$

Angka di atas 100 persen menandakan uplink akan menjadi leher botol dan antrean meningkat. Solusinya adalah uplink 10 Gbit/s atau penggabungan beberapa tautan (link aggregation). Perhitungan serupa berguna saat memilih switch untuk lab komputer.

## Penerapan Singkat

Pada gedung kampus, satu switch akses melayani ruang dosen dan ruang mahasiswa. VLAN 10 diberi subnet 192.168.10.0/24 dan VLAN 20 diberi 192.168.20.0/24, dengan gateway pada router yang sama. Selain memisahkan broadcast, pemisahan ini memudahkan aturan firewall: hanya VLAN dosen yang boleh mengakses server nilai, sementara VLAN tamu hanya diizinkan ke internet. Konfigurasi trunk antar-switch pun cukup membawa dua VLAN tersebut dalam satu kabel.
