---
title: Routing Statis dan Dinamis dengan OSPF
category: jaringan
summary: Perbedaan routing statis dan dinamis, prinsip longest prefix match, cara OSPF menghitung metrik biaya berdasarkan bandwidth tautan, serta contoh pemilihan jalur.
tags: [routing, ospf, routing-statis, jaringan]
---

# Routing Statis dan Dinamis dengan OSPF

Router memilih jalur terbaik untuk meneruskan paket berdasarkan tabel routing. Entri dapat diisi secara manual sebagai rute statis atau dipelajari otomatis melalui protokol routing dinamis. Routing statis sederhana dan cocok untuk jaringan kecil yang stabil, sedangkan routing dinamis diperlukan ketika topologi berubah atau terdapat banyak jalur alternatif.

## Routing Statis dan Longest Prefix Match

Rute statis ditulis administrator dalam bentuk tujuan, mask, dan next hop atau antarmuka keluar. Perangkat tidak akan menyesuaikan diri bila tautan putus, sehingga biasanya dipakai bersama floating static route sebagai cadangan. Saat beberapa rute cocok dengan alamat tujuan, router menerapkan longest prefix match: prefix paling spesifik yang dipilih. Misalnya, rute ke 172.16.0.0/16 dan 172.16.5.0/24 sama-sama cocok untuk 172.16.5.10, tetapi rute /24 yang dipakai.

## OSPF dan Perhitungan Cost

Open Shortest Path First (OSPF) adalah protokol link-state. Router saling bertukar Link State Advertisement, membangun peta topologi yang sama, lalu menghitung jalur terpendek dengan algoritma Dijkstra. Metrik OSPF disebut cost dan secara baku dihitung dari bandwidth referensi:

$$\text{cost} = \frac{B_{\text{ref}}}{B_{\text{tautan}}}$$

Dengan $B_{\text{ref}} = 100$ Mbit/s, tautan Fast Ethernet 100 Mbit/s memiliki cost 1, sedangkan tautan 10 Mbit/s memiliki cost 10. Pada jaringan gigabit, nilai referensi perlu dinaikkan, misalnya menjadi 10.000 Mbit/s, agar perbedaan tautan 1 Gbit/s dan 10 Gbit/s masih terlihat.

## Contoh Pemilihan Jalur

Sebuah router memiliki dua jalur menuju jaringan 10.1.0.0/16. Jalur pertama melewati dua tautan 1 Gbit/s, masing-masing dengan cost 1 jika referensi 1 Gbit/s, total cost 2. Jalur kedua melewati tautan 10 Mbit/s dengan referensi yang sama, cost 100. Router memilih jalur pertama karena total cost lebih kecil. Jika tautan tersebut putus, router mengonvergensi dan memakai jalur kedua tanpa campur tangan manual.

## Penerapan Singkat

Jaringan kantor dengan satu router cukup memakai rute statis default ke penyedia layanan. Sebaliknya, kampus dengan gedung terhubung dalam cincin memanfaatkan OSPF sehingga kegagalan satu tautan langsung dialihkan ke jalur searah. Administrator juga membagikan rute melalui area OSPF yang berbeda untuk membatasi ukuran tabel dan waktu konvergensi.
