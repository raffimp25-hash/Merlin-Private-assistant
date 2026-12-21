---
title: Sistem Tertanam Embedded dan IoT Dasar
category: komputer
summary: Menjelaskan karakteristik sistem tertanam yang hemat daya dan terikat waktu nyata, arsitektur berlapis IoT, tantangan keamanan, serta contoh perhitungan anggaran energi node sensor.
tags: [sistem-tertanam, embedded, iot, hemat-energi]
---

Sistem tertanam adalah sistem komputer yang dirancang khusus untuk menjalankan fungsi tertentu di dalam perangkat yang lebih besar. Sistem ini tertanam pada peralatan rumah tangga, kendaraan, peralatan medis, hingga mesin industri. Ketika sistem tertanam dilengkapi konektivitas jaringan dan kemampuan bertukar data, lahirlah konsep Internet of Things atau IoT.

## Karakteristik Sistem Tertanam

Berbeda dengan komputer serbaguna, sistem tertanam biasanya memiliki sumber daya terbatas, tuntutan waktu nyata, dan masa operasi panjang. Arsitekturnya dibangun di atas mikrokontroler atau mikroprosesor dengan memori terbatas, tanpa sistem operasi atau dengan sistem operasi waktu nyata ringan. Firmware disimpan di memori flash dan dirancang hemat energi agar perangkat bertenaga baterai dapat berjalan berbulan-bulan. Keselamatan dan keandalan menjadi pertimbangan utama, terutama pada perangkat medis dan otomotif. Perancang juga harus memikirkan pembaruan firmware, pengujian waktu tanggap interupsi, dan pemantauan kesehatan perangkat, karena kesalahan kecil pada firmware dapat berdampak besar di lokasi yang sulit dijangkau.

## Arsitektur IoT

Arsitektur IoT lazimnya dibagi menjadi lapisan perangkat, lapisan jaringan, dan lapisan aplikasi. Perangkat ujung membaca sensor lalu mengirim data melalui protokol ringan seperti MQTT atau HTTP menuju gateway dan peladen; pilihan seperti Zigbee, LoRaWAN, atau Bluetooth Low Energy disesuaikan dengan jangkauan dan konsumsi daya. Data disimpan dan dianalisis untuk memicu tindakan otomatis atau ditampilkan pada dasbor. Tantangan utamanya meliputi keamanan komunikasi, privasi data, konsumsi daya, dan pembaruan perangkat lunak jarak jauh.

## Contoh Perhitungan

Sebuah node sensor mengirim 100 bita data setiap 10 menit. Dalam sehari terdapat $24 \times 6 = 144$ pengiriman, sehingga total datanya sekitar $144 \times 100 = 14{,}4\ \text{KB}$. Jika setiap pengiriman memerlukan waktu 1 detik dengan arus 20 mA, konsumsi hariannya sekitar $144 \times (1/3600) \times 20 \approx 0{,}8\ \text{mAh}$. Dengan baterai 2000 mAh, pengiriman data secara teoretis mampu berlangsung sekitar 2500 hari, sehingga sisa anggaran energi ditujukan untuk sensor dan mode tidur.
