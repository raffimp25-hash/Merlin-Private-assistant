---
title: Turunan dan Aplikasinya
category: matematika
summary: Menjelaskan definisi turunan sebagai limit, aturan-aturan diferensiasi, makna gradien garis singgung, serta cara menentukan titik maksimum dan minimum fungsi.
tags: [turunan, diferensial, kalkulus, optimasi]
---

Turunan mengukur laju perubahan suatu fungsi terhadap perubahan variabelnya. Jika limit berangkat dari pertanyaan tentang nilai yang didekati, turunan berangkat dari pertanyaan tentang seberapa cepat nilai berubah. Konsep ini menjadi alat utama dalam fisika untuk mendefinisikan kecepatan dan percepatan, dalam ekonomi untuk menghitung laju biaya, serta dalam teknik untuk merancang bentuk yang optimal.

## Definisi dan aturan diferensiasi

Turunan fungsi $f$ di titik $x$ didefinisikan sebagai
$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}.$$
Secara geometris, $f'(a)$ adalah gradien garis singgung grafik di titik $(a, f(a))$. Untuk perhitungan praktis digunakan aturan pangkat: jika $f(x)=x^n$, maka $f'(x)=nx^{n-1}$. Konstanta kelipatan dapat dikeluarkan, sehingga turunan $ax^n$ adalah $anx^{n-1}$. Turunan jumlah atau selisih fungsi dihitung suku demi suku. Untuk perkalian dan pembagian digunakan aturan hasil kali serta aturan hasil bagi, sedangkan komposisi fungsi diturunkan dengan aturan rantai:
$$\frac{d}{dx} f(g(x)) = f'(g(x)) \cdot g'(x).$$
Penguasaan aturan-aturan ini memungkinkan diferensiasi fungsi yang cukup rumit dilakukan secara sistematis. Perlu dicatat bahwa tidak semua fungsi memiliki turunan di setiap titik. Grafik yang memiliki sudut tajam atau lompatan tidak dapat disinggung dengan gradien yang tunggal, sehingga turunannya tidak ada di titik tersebut. Keterdiferensialan selalu mengimplikasikan kekontinuan, tetapi fungsi kontinu belum tentu dapat diturunkan.

## Aplikasi turunan

Turunan pertama menunjukkan arah perubahan. Pada interval tempat $f'(x) > 0$, fungsi naik; pada tempat $f'(x) < 0$, fungsi turun. Titik stasioner terjadi ketika $f'(x)=0$ atau turunannya tidak ada. Titik tersebut dapat berupa maksimum lokal, minimum lokal, atau titik belok, yang dapat diperiksa dengan tanda perubahan turunan pertama atau melalui turunan kedua. Jika $f''(a) > 0$, grafik cekung ke atas sehingga titik stasionernya cenderung minimum; jika $f''(a) < 0$, titik itu cenderung maksimum.

## Contoh penerapan

Tentukan titik ekstrem $f(x) = x^3 - 3x$. Turunannya $f'(x) = 3x^2 - 3 = 3(x-1)(x+1)$, sehingga titik stasioner berada di $x=-1$ dan $x=1$. Turunan kedua $f''(x)=6x$ bernilai negatif di $x=-1$, jadi $f(-1)=2$ adalah maksimum lokal. Di $x=1$, nilainya $f(1)=-2$ dan merupakan minimum lokal karena $f''(1)>0$. Untuk garis singgung di $x=2$, gradiennya $f'(2)=9$ dan titiknya $(2,2)$, sehingga persamaan garis singgungnya $y = 9(x-2)+2 = 9x-16$. Turunan juga dipakai untuk mencari kecepatan sesaat sebagai turunan posisi terhadap waktu.
