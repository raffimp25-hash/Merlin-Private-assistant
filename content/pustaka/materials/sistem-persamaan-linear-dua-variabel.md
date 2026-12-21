---
title: Sistem Persamaan Linear Dua Variabel
category: matematika
summary: Membahas metode substitusi, eliminasi, dan determinan untuk menyelesaikan sistem persamaan linear dua variabel serta menafsirkan jenis solusinya.
tags: [spldv, sistem-persamaan, eliminasi, substitusi]
---

Sistem persamaan linear dua variabel atau SPLDV terdiri atas dua persamaan linear yang memuat dua variabel yang sama, misalnya $x$ dan $y$. Penyelesaian sistem adalah pasangan terurut $(x,y)$ yang memenuhi kedua persamaan sekaligus. Secara geometris, setiap persamaan linear merepresentasikan sebuah garis lurus pada bidang koordinat, sehingga solusi sistem adalah titik potong kedua garis tersebut.

## Metode substitusi dan eliminasi

Metode substitusi dilakukan dengan menyatakan salah satu variabel dari satu persamaan, lalu menggantinya ke persamaan lain. Jika dari persamaan pertama diperoleh $y = 7 - 2x$, substitusi ke persamaan kedua akan menghasilkan persamaan linear satu variabel yang mudah diselesaikan.

Metode eliminasi bekerja dengan menjumlahkan atau mengurangkan kedua persamaan agar salah satu variabel hilang. Jika koefisien variabel yang akan dihilangkan belum sama, kalikan salah satu atau kedua persamaan dengan bilangan yang sesuai. Kedua metode berangkat dari gagasan yang sama, yaitu mereduksi sistem menjadi satu persamaan dengan satu variabel.

## Jenis solusi secara geometris

Terdapat tiga kemungkinan kedudukan dua garis. Pertama, garis berpotongan di satu titik sehingga sistem memiliki tepat satu solusi dan disebut konsisten serta independen. Kedua, garis sejajar sehingga tidak pernah berpotongan; sistem tidak memiliki solusi. Ketiga, kedua garis berimpit sehingga terdapat tak hingga banyak solusi karena setiap titik pada garis memenuhi kedua persamaan.

Untuk sistem $ax + by = c$ dan $dx + ey = f$, determinan koefisiennya adalah $D = ae - bd$. Jika $D \ne 0$, solusinya tunggal dan dapat ditulis dengan aturan Cramer:
$$x = \frac{ce - bf}{ae - bd}, \qquad y = \frac{af - cd}{ae - bd}.$$
Jika $D = 0$, sistem tidak memiliki solusi tunggal dan perlu diperiksa apakah garisnya sejajar atau berimpit.

## Contoh penerapan

Selesaikan sistem $2x + y = 7$ dan $x - y = 2$. Dengan menjumlahkan kedua persamaan, variabel $y$ tereliminasi sehingga $3x = 9$ dan $x = 3$. Substitusi nilai $x$ ke persamaan kedua memberi $3 - y = 2$, maka $y = 1$. Jadi solusinya adalah $(3,1)$. Pemeriksaan cepat: $2(3) + 1 = 7$ dan $3 - 1 = 2$, keduanya benar. Dalam konteks nyata, $x$ dan $y$ dapat mewakili harga dua jenis barang, sehingga titik potong tersebut menjadi kombinasi pembelian yang sesuai dengan dua kondisi biaya. Jika harga berubah, koefisien pada sistem ikut berubah dan solusinya dapat dihitung ulang dengan langkah yang sama.
