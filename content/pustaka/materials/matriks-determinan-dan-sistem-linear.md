---
title: Matriks, Determinan, dan Sistem Linear
category: matematika
summary: Mengenal operasi matriks, determinan, matriks invers, dan cara menyelesaikan sistem persamaan linear menggunakan representasi matriks.
tags: [matriks, determinan, invers, sistem-linear]
---

Matriks adalah susunan bilangan dalam baris dan kolom yang memungkinkan banyak perhitungan dilakukan secara ringkas. Dalam aljabar linear, matriks dipakai untuk merepresentasikan transformasi geometri, menyimpan data, dan menuliskan sistem persamaan linear dalam bentuk yang padat. Determinan dan invers kemudian menjadi alat utama untuk mengetahui apakah suatu sistem memiliki solusi tunggal serta bagaimana solusinya dihitung.

## Operasi matriks dan determinan

Dua matriks berukuran sama dapat dijumlahkan atau dikurangkan dengan menjumlahkan elemen yang seposisi. Perkalian matriks $A$ berukuran $m \times n$ dengan $B$ berukuran $n \times p$ menghasilkan matriks $m \times p$; elemen baris ke-$i$ kolom ke-$j$ adalah jumlah hasil kali baris $i$ dari $A$ dengan kolom $j$ dari $B$. Perkalian matriks tidak komutatif, sehingga urutan faktor harus diperhatikan. Transpose menukar baris dan kolom.

Untuk matriks persegi $2 \times 2$ dengan $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$, determinannya adalah
$$\det(A) = ad - bc.$$
Matriks memiliki invers jika dan hanya jika determinannya tidak nol. Invers matriks $2 \times 2$ dirumuskan sebagai
$$A^{-1} = \frac{1}{ad-bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}.$$
Untuk ukuran lebih besar, determinan dan invers dihitung melalui eliminasi baris atau ekspansi kofaktor. Matriks identitas $I$ memiliki angka satu pada diagonal utama dan nol di tempat lain, sehingga berlaku $AI = IA = A$. Kehadiran matriks identitas ini membuat konsep invers menyerupai kebalikan bilangan, yaitu $AA^{-1}=I$. Meskipun demikian, tidak semua matriks persegi memiliki invers, dan sifat komutatif perkalian juga tidak berlaku umum.

## Menyelesaikan sistem linear

Sistem persamaan linear dapat ditulis sebagai $AX = B$, dengan $A$ matriks koefisien, $X$ vektor variabel, dan $B$ vektor konstanta. Jika $A$ memiliki invers, solusinya tunggal dan diberikan oleh $X = A^{-1}B$. Jika determinan $A$ nol, sistem bisa tidak memiliki solusi atau memiliki tak hingga solusi, bergantung pada konsistensi persamaannya. Aturan Cramer adalah alternatif yang menyatakan setiap variabel sebagai rasio dua determinan. Dalam praktik komputasi, eliminasi Gauss lebih sering dipilih karena dapat menangani matriks berukuran besar dan sekaligus menunjukkan apakah sistem konsisten atau tidak. Pemeriksaan determinan menjadi langkah awal yang murah sebelum melakukan perhitungan yang lebih panjang.

## Contoh penerapan

Selesaikan sistem $2x + y = 5$ dan $x + 3y = 6$. Matriks koefisiennya $A = \begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ dengan determinan $6-1=5$. Inversnya adalah $\frac{1}{5}\begin{pmatrix} 3 & -1 \\ -1 & 2 \end{pmatrix}$. Maka
$$X = \frac{1}{5}\begin{pmatrix} 3 & -1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 5 \\ 6 \end{pmatrix} = \begin{pmatrix} 9/5 \\ 7/5 \end{pmatrix}.$$
Jadi $x = 1{,}8$ dan $y = 1{,}4$. Pemeriksaan: $2(1{,}8)+1{,}4=5$ dan $1{,}8+3(1{,}4)=6$, sehingga solusinya benar.
