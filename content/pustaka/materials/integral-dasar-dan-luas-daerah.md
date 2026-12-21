---
title: Integral Dasar dan Luas Daerah
category: matematika
summary: Membahas integral tak tentu sebagai antiturunan, integral tentu melalui teorema dasar kalkulus, dan penggunaannya untuk menghitung luas daerah di bawah kurva.
tags: [integral, antiturunan, luas-daerah, kalkulus]
---

Integral adalah cabang kalkulus yang berhubungan dengan penjumlahan kontinu dan pencarian antiturunan. Jika turunan membawa kita dari posisi ke kecepatan, integral membawa kita kembali dari kecepatan ke perpindahan. Gagasan ini berawal dari upaya menghitung luas daerah yang batasnya berupa kurva melengkung dengan membaginya menjadi banyak persegi panjang tipis, lalu mengambil limit ketika lebar potongannya menuju nol.

## Integral tak tentu

Integral tak tentu dari fungsi $f(x)$ adalah keluarga antiturunan, yaitu fungsi $F(x)$ yang turunannya sama dengan $f(x)$. Ditulis
$$\int f(x)\,dx = F(x) + C,$$
dengan $C$ konstanta integrasi. Konstanta ini wajib hadir karena dua fungsi yang berbeda konstanta memiliki turunan yang sama. Aturan pangkat untuk integral adalah $\int x^n\,dx = \frac{x^{n+1}}{n+1} + C$ untuk $n \ne -1$, sedangkan untuk $n=-1$ hasilnya $\ln|x|+C$. Integral juga linear, sehingga penjumlahan dan kelipatan konstanta dapat dipisahkan. Teknik substitusi membantu ketika integran memuat fungsi dan turunannya secara bersamaan.

## Integral tentu dan luas daerah

Integral tentu $\int_a^b f(x)\,dx$ menghasilkan bilangan yang dapat ditafsirkan sebagai luas bertanda di bawah kurva. Bagian kurva di atas sumbu $x$ dihitung positif, sedangkan bagian di bawahnya negatif. Teorema dasar kalkulus memberikan cara praktis menghitungnya:
$$\int_a^b f(x)\,dx = F(b) - F(a).$$
Untuk luas daerah antara dua kurva $y=f(x)$ dan $y=g(x)$ pada interval $[a,b]$ dengan $f(x) \ge g(x)$, luasnya adalah $\int_a^b (f(x)-g(x))\,dx$. Sebelum mengintegralkan, tentukan titik potong kedua kurva agar batas integrasinya tepat dan hasilnya tidak saling meniadakan. Jika kurva memotong sumbu $x$ di dalam interval, luas total dihitung dengan membagi interval pada titik potong tersebut lalu menjumlahkan nilai mutlak setiap bagian. Langkah ini mencegah luas di bawah sumbu $x$ mengurangi luas di atasnya.

## Contoh penerapan

Hitung luas daerah di antara kurva $y=x$ dan $y=x^2$ pada $0 \le x \le 1$. Kedua kurva berpotongan di $x=0$ dan $x=1$, dan pada interval tersebut $x \ge x^2$. Maka
$$L = \int_0^1 (x - x^2)\,dx = \left[\frac{x^2}{2} - \frac{x^3}{3}\right]_0^1 = \frac{1}{2}-\frac{1}{3} = \frac{1}{6}.$$
Hasil positif ini masuk akal karena garis berada di atas parabola pada interval tersebut. Nilai numerik integral juga dapat diperkirakan dengan jumlah luas persegi panjang, tetapi teorema dasar memberikan hasil eksak yang jauh lebih efisien. Selain luas, integral tentu digunakan untuk menghitung panjang lintasan dari fungsi kecepatan, usaha dari gaya yang berubah, dan volume benda putar.
