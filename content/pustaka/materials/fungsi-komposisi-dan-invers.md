---
title: Fungsi Komposisi dan Invers
category: matematika
summary: Memahami cara menyusun dua fungsi menjadi fungsi komposisi, syarat fungsi memiliki invers, dan langkah menentukan rumus fungsi invers.
tags: [fungsi, komposisi-fungsi, fungsi-invers, aljabar]
---

Fungsi dapat dipandang sebagai mesin yang menerima masukan dan menghasilkan keluaran tertentu. Dua fungsi dapat dirangkai menjadi satu proses baru melalui operasi komposisi. Sebaliknya, fungsi invers membalik arah kerja suatu fungsi, yaitu mengembalikan keluaran menjadi masukan semula. Pemahaman kedua konsep ini penting sebelum mempelajari kalkulus, persamaan fungsional, maupun pemodelan yang melibatkan perubahan bertahap.

## Komposisi fungsi

Komposisi $(f \circ g)(x)$ berarti fungsi $g$ dikerjakan terlebih dahulu, kemudian hasilnya dimasukkan ke fungsi $f$. Secara formal,
$$(f \circ g)(x) = f(g(x)).$$
Urutan pengerjaan sangat menentukan karena pada umumnya $f \circ g$ tidak sama dengan $g \circ f$. Domain komposisi $f \circ g$ terdiri atas semua $x$ dalam domain $g$ yang nilai $g(x)$-nya berada dalam domain $f$. Sifat komposisi bersifat asosiatif, yakni $(f \circ g) \circ h = f \circ (g \circ h)$, tetapi tidak komutatif. Dalam penerapan, domain perlu diperiksa agar nilai antara tidak jatuh di luar jangkauan fungsi kedua.

## Fungsi invers

Fungsi $f$ memiliki invers $f^{-1}$ jika $f$ merupakan fungsi bijektif, yaitu satu-satu dan onto. Secara intuitif, setiap keluaran hanya berasal dari satu masukan sehingga arah pembalikan tidak menimbulkan ambiguitas. Hubungan keduanya dinyatakan oleh
$$f^{-1}(f(x)) = x \quad \text{dan} \quad f(f^{-1}(y)) = y.$$
Grafik $f^{-1}$ merupakan pencerminan grafik $f$ terhadap garis $y = x$. Untuk fungsi yang tidak satu-satu, seperti $f(x)=x^2$ pada seluruh bilangan real, domain perlu dibatasi terlebih dahulu agar inversnya terdefinisi. Langkah mencari invers biasanya menulis $y = f(x)$, menukar peran $x$ dan $y$, kemudian menyelesaikan persamaan untuk memperoleh $y$ sebagai fungsi dari $x$. Selain melalui aljabar, invers dapat diperiksa dengan menggambar grafik dan mencerminkannya terhadap garis $y = x$. Jika hasil pencerminan tidak lolos uji garis vertikal, berarti fungsi semula belum satu-satu sehingga pembatasan domain diperlukan.

## Contoh penerapan

Misalkan $f(x) = 2x + 3$ dan $g(x) = x^2$. Komposisi keduanya adalah $(f \circ g)(x) = 2x^2 + 3$, sedangkan $(g \circ f)(x) = (2x+3)^2$. Kedua hasil jelas berbeda sehingga urutan tidak boleh ditukar. Invers dari $f$ dicari dari $y = 2x + 3$, sehingga $x = (y-3)/2$ dan $f^{-1}(x) = (x-3)/2$. Pemeriksaan: $f^{-1}(f(4)) = f^{-1}(11) = 4$. Pemeriksaan seperti ini penting dilakukan karena kesalahan aljabar saat mencari invers sering tidak terlihat pada rumus akhir yang tampak rapi. Dalam proses bertahap, misalnya konversi satuan lalu perhitungan tarif, komposisi menyatakan alur maju, sedangkan invers membantu melacak nilai awal dari hasil akhir.
