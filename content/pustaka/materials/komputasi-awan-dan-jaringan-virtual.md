---
title: Komputasi Awan dan Jaringan Virtual
category: jaringan
summary: Konsep komputasi awan dan model layanannya, peran virtualisasi jaringan dan SDN, serta perhitungan downtime berdasarkan service level agreement.
tags: [cloud, virtualisasi, sdn, jaringan]
---

# Komputasi Awan dan Jaringan Virtual

Komputasi awan menyediakan sumber daya komputasi, penyimpanan, dan jaringan sebagai layanan yang dapat dipesan sesuai kebutuhan. Penyedia awan mengelola pusat data besar yang terdiri atas ribuan server, sedangkan pelanggan mengaksesnya melalui internet. Di balik layanan tersebut terdapat virtualisasi dan jaringan virtual yang memungkinkan banyak pelanggan berbagi infrastruktur fisik secara terisolasi.

## Model Layanan dan Tanggung Jawab

Infrastructure as a Service (IaaS) menyediakan mesin virtual, jaringan, dan penyimpanan yang dikelola pelanggan mulai dari sistem operasi ke atas. Platform as a Service (PaaS) menambahkan runtime dan layanan pengembangan sehingga pengembang cukup fokus pada aplikasi. Software as a Service (SaaS) menyerahkan aplikasi siap pakai kepada pengguna akhir. Model penerapan meliputi public cloud, private cloud, dan hybrid cloud yang menggabungkan keduanya. Pembagian tanggung jawab keamanan bersifat berlapis: penyedia mengamankan fisik dan hipervisor, sedangkan pelanggan mengamankan data, identitas, dan konfigurasi.

## Virtualisasi Jaringan dan SDN

Pada jaringan virtual, switch perangkat lunak meneruskan lalu lintas antarmesin virtual dalam satu host atau antarsegmen melalui terowongan seperti VXLAN. Software-Defined Networking (SDN) memisahkan bidang kontrol dari bidang data sehingga kebijakan jaringan dapat diatur terpusat melalui pengontrol. Segmen jaringan virtual dapat diisolasi dan dihubungkan sesuai kebijakan tanpa mengubah kabel fisik. Overlay network ini memungkinkan beban kerja dipindahkan antarsegmen dengan cepat.

## SLA dan Perhitungan Downtime

Penyedia awan menjanjikan service level agreement (SLA), misalnya ketersediaan 99,9 persen per bulan. Waktu henti yang diizinkan dalam satu bulan 30 hari adalah

$$t_{\text{down}} = (1 - 0{,}999) \times 30 \times 24 \times 60 = 43{,}2 \text{ menit}$$

Jika ketersediaan 99,99 persen, nilai tersebut turun menjadi $4{,}32$ menit per bulan. Perhitungan ini membantu arsitek memilih tingkat layanan dan merancang redundansi. Selain ketersediaan, faktor yang memengaruhi biaya adalah egress data, kapasitas penyimpanan, dan jumlah instans yang berjalan.

## Penerapan Singkat

Sebuah tim pengembang kampus menjalankan aplikasi berbasis kontainer di cloud. Aplikasi ditempatkan di belakang load balancer pada dua zona ketersediaan, dan basis data dikelola sebagai layanan terpisah. Ketika trafik ujian naik tajam, autoscaling menambah instans, sementara jaringan virtual mengisolasi layanan publik dari basis data internal. Desain ini memanfaatkan elastisitas cloud sekaligus menjaga batas keamanan jaringan.
