---
title: Komputasi Awan dan API
category: komputer
summary: Mengenal model layanan IaaS, PaaS, dan SaaS, karakteristik elastisitas awan, gaya arsitektur REST pada API, serta penggunaan hukum Little untuk antrean permintaan.
tags: [komputasi-awan, api, rest, skalabilitas]
---

Komputasi awan adalah penyediaan sumber daya komputasi seperti server, penyimpanan, basis data, dan perangkat lunak melalui internet dengan model bayar sesuai pemakaian. Pengguna tidak perlu membeli dan mengelola perangkat keras sendiri, sehingga dapat berfokus pada pengembangan aplikasi dan layanan.

## Model Layanan dan Penerapan

Model layanan awan umumnya dibagi menjadi tiga. Infrastructure as a Service menyediakan mesin virtual dan jaringan, Platform as a Service menyediakan lingkungan pengembangan terkelola, dan Software as a Service menyediakan aplikasi siap pakai. Dari sisi penerapan dikenal awan publik, privat, dan hibrida. Karakteristik penting awan meliputi elastisitas, yaitu kemampuan menambah atau mengurangi kapasitas mengikuti beban, serta akuntansi biaya yang transparan.

## API dan Arsitektur Terdistribusi

API atau antarmuka pemrograman aplikasi adalah kontrak yang memungkinkan dua perangkat lunak berkomunikasi. Layanan web modern umumnya memakai gaya arsitektur REST dengan format pertukaran JSON dan metode HTTP seperti GET, POST, PUT, dan DELETE. Karena setiap permintaan melintasi jaringan, perancang perlu memikirkan latensi, batas laju, autentikasi, dan penanganan kegagalan sementara. Autentikasi umumnya memakai kunci API atau token OAuth, dan setiap endpoint sebaiknya membatasi laju permintaan per klien. Sifat idempoten pada pengiriman ulang membantu agar transaksi tidak tercatat ganda.

Keterbatasan ini dijelaskan oleh hukum Little untuk antrean:

$$L = \lambda \cdot W$$

dengan $L$ jumlah rata-rata permintaan dalam sistem, $\lambda$ laju kedatangan, dan $W$ waktu tinggal rata-rata. Jika laju kedatangan naik sementara waktu layanan tidak turun, antrean akan memanjang, sehingga autoscaling atau caching diperlukan.

## Contoh Perhitungan

Sebuah API menerima 50 permintaan per detik dan setiap permintaan rata-rata dilayani 0,2 detik. Menurut hukum Little, jumlah permintaan yang berada dalam sistem rata-rata $L = 50 \times 0{,}2 = 10$. Bila puncak beban menaikkan laju menjadi 120 permintaan per detik tanpa peningkatan kapasitas, waktu tunggu akan membesar dan risiko timeout meningkat. Karena itu pemantauan beban, batas laju, dan penambahan instans otomatis menjadi praktik penting pada layanan awan.
