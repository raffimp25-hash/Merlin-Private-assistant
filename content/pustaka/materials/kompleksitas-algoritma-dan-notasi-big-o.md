---
title: Kompleksitas Algoritma dan Notasi Big-O
category: komputer
summary: Menjelaskan definisi formal notasi Big-O, kelas kompleksitas yang umum, cara menganalisis loop dan rekursi, serta contoh perbandingan waktu eksekusi.
tags: [kompleksitas-algoritma, big-o, analisis-algoritma]
---

Kompleksitas algoritma menggambarkan bagaimana kebutuhan waktu dan memori tumbuh seiring membesarnya ukuran masukan. Alat ukurnya adalah notasi Big-O yang mengabaikan konstanta dan suku berpangkat rendah karena keduanya tidak berpengaruh pada perilaku asimtotik.

## Definisi Formal dan Kelas Umum

Fungsi $f(n)$ dikatakan berada dalam $O(g(n))$ bila terdapat konstanta positif $c$ dan $n_0$ sehingga:

$$0 \le f(n) \le c \cdot g(n) \quad \text{untuk semua } n \ge n_0$$

Kelas yang sering dijumpai berurutan dari paling efisien adalah $O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$, $O(2^n)$, dan $O(n!)$. Algoritma dengan kompleksitas eksponensial hanya praktis untuk masukan kecil. Selain batas atas Big-O, dikenal pula Big-Omega untuk batas bawah dan Big-Theta untuk batas ketat.

## Analisis dan Trade-off

Analisis dilakukan dengan menghitung operasi dominan pada loop dan rekursi. Relasi rekurensi seperti $T(n) = 2T(n/2) + O(n)$ dapat diselesaikan dengan teorema master untuk mendapat hasil $O(n \log n)$. Dalam praktik, kompleksitas waktu sering ditukar dengan kebutuhan memori, misalnya memakai tabel hash agar pencarian $O(1)$ dengan konsumsi ruang lebih besar. Analisis amortisasi dipakai untuk struktur data dinamis, misalnya array dinamis yang sesekali diperbesar tetapi rata-rata penyisipannya $O(1)$. Kompleksitas ruang diperlakukan sama seperti waktu, dan batas bawah $\Omega$ menunjukkan biaya minimum yang tidak dapat dihindari algoritma mana pun untuk masalah tersebut. Kompleksitas kasus terburuk, rata-rata, dan terbaik juga perlu dibedakan.

## Contoh Perhitungan

Algoritma dengan $T(n) = 3n^2 + 5n + 100$ termuat dalam $O(n^2)$ karena untuk $n \ge 100$ suku kuadrat mendominasi. Jika pada komputer tertentu satu operasi memerlukan $1\ \text{ns}$, maka untuk $n = 1000$ algoritma $O(n^2)$ memerlukan sekitar $3 \times 10^6\ \text{ns}$ atau 3 milidetik, sedangkan algoritma $O(n \log n)$ dengan konstanta serupa hanya sekitar $10\ \mu\text{s}$. Perbedaan ini makin melebar ketika ukuran data bertambah. Karena itu, memilih algoritma yang tepat berdampak jauh lebih besar daripada sekadar mempercepat kode dengan konstanta kecil.
