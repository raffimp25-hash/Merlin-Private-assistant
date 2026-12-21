---
title: Struktur Data Array Stack Queue dan Linked List
category: komputer
summary: Membandingkan array, stack, queue, dan linked list dari segi cara penyimpanan, kompleksitas operasi, kelebihan, kekurangan, serta contoh penerapannya.
tags: [struktur-data, array, stack, queue, linked-list]
---

Struktur data adalah cara menata data di memori agar operasi seperti pencarian, penyisipan, dan penghapusan dapat dilakukan secara efisien. Empat struktur dasar yang wajib dipahami adalah array, stack, queue, dan linked list. Pemilihan struktur yang tepat sering lebih menentukan kinerja program daripada optimasi kode kecil.

## Array, Stack, dan Queue

Array menyimpan elemen berindeks pada lokasi memori berurutan sehingga akses ke elemen ke-$i$ berlangsung dalam waktu $O(1)$ melalui alamat $base + i \times ukuran$. Namun penyisipan di tengah membutuhkan pergeseran elemen. Stack mengikuti prinsip terakhir masuk pertama keluar (LIFO) dengan operasi push dan pop, dipakai pada pemanggilan fungsi dan evaluasi ekspresi. Queue mengikuti prinsip pertama masuk pertama keluar (FIFO) dengan operasi enqueue dan dequeue, dipakai pada penjadwalan dan antrean pencarian graf.

## Linked List

Linked list terdiri atas simpul yang masing-masing menyimpan data dan penunjuk ke simpul berikutnya. Penyisipan dan penghapusan di posisi yang sudah diketahui dapat dilakukan dalam $O(1)$ karena hanya mengubah penunjuk. Kelemahannya, akses acak harus menelusuri simpul satu per satu sehingga berbiaya $O(n)$, dan setiap simpul membutuhkan memori tambahan untuk penunjuk. Variasi yang umum meliputi singly linked list, doubly linked list, dan circular linked list. Array dinamis dapat tumbuh saat dibutuhkan, tetapi pemekaran kapasitasnya sesekali menyalin seluruh elemen. Stack dan queue dapat diimplementasikan di atas array maupun linked list. Deque adalah perluasan queue yang mengizinkan penambahan dan pengambilan dari kedua ujung.

## Contoh Penerapan

Misalkan stack dipakai untuk memeriksa keseimbangan kurung pada string. Setiap kurung buka dimasukkan, dan setiap kurung tutup memerlukan kurung buka yang sesuai di puncak stack. Untuk string dengan $n$ karakter, setiap karakter diproses sekali sehingga kompleksitas waktunya $O(n)$ dan ruang tambahan paling banyak $O(n)$. Dengan linked list, antrean layanan dapat dibangun sehingga penambahan di belakang dan pengambilan di depan sama-sama berbiaya $O(1)$ tanpa perlu menggeser elemen.
