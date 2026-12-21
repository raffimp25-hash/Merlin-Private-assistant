---
title: Algoritma Pengurutan dan Pencarian
category: komputer
summary: Membandingkan algoritma pengurutan seperti bubble, insertion, merge, quick, dan heap sort serta pencarian linear dan biner beserta kompleksitas dan contoh perhitungannya.
tags: [algoritma, pengurutan, pencarian-biner, kompleksitas]
---

Pengurutan dan pencarian termasuk operasi paling dasar dalam ilmu komputer. Keduanya sering menjadi contoh untuk membandingkan pendekatan algoritmik dari sisi kejelasan, kecepatan, dan kebutuhan memori. Pemahaman sifat masing-masing algoritma membantu memilih metode yang sesuai dengan ukuran dan kondisi data.

## Algoritma Pengurutan

Bubble sort dan insertion sort sederhana serta mudah dipahami, tetapi waktu rata-ratanya $O(n^2)$. Untuk data yang hampir terurut, insertion sort justru sangat cepat. Merge sort membagi data menjadi dua bagian, mengurutkan masing-masing, lalu menggabungkannya. Kompleksitas waktunya selalu $O(n \log n)$ dan bersifat stabil, dengan kebutuhan memori tambahan $O(n)$. Quick sort memilih pivot, mempartisi data, lalu mengulang pada kedua sisi. Rata-ratanya $O(n \log n)$, namun kasus terburuknya $O(n^2)$ bila pivot selalu buruk. Heap sort juga $O(n \log n)$ dan dapat dikerjakan di tempat. Stabilitas berarti elemen dengan kunci sama mempertahankan urutan relatifnya, yang penting ketika data diurutkan berdasarkan beberapa kriteria. Counting sort dan radix sort dapat mencapai waktu linear untuk kunci bilangan bulat dalam rentang terbatas, tetapi membutuhkan memori tambahan sebanding rentang kuncinya.

## Algoritma Pencarian

Pencarian linear memeriksa elemen satu per satu dengan $O(n)$. Pencarian biner hanya bekerja pada data terurut dan mempersempit ruang pencarian menjadi separuh setiap langkah. Jumlah langkah maksimumnya sebanding dengan logaritma basis dua dari ukuran data:

$$T(n) = O(\log n)$$

Pencarian pada tabel hash dapat mendekati $O(1)$ bila fungsi hash menyebar kunci dengan baik. Karena pencarian biner menuntut data terurut, biaya pengurutan sering terbayar oleh banyaknya pencarian yang dilakukan setelahnya.

## Contoh Perhitungan

Dalam array terurut berisi 1024 elemen, pencarian biner membutuhkan paling banyak $\log_2 1024 = 10$ perbandingan, sedangkan pencarian linear bisa memerlukan 1024. Jika 1000 data acak diurutkan dengan algoritma $O(n^2)$, jumlah operasinya kira-kira sejuta. Algoritma $O(n \log n)$ hanya membutuhkan sekitar $1000 \times 10 = 10^4$ operasi, jauh lebih efisien. Karena itu, pustaka standar hampir selalu memakai merge sort atau quick sort untuk pengurutan umum.
