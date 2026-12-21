---
title: Eksponen dan Logaritma
category: matematika
summary: Membahas sifat-sifat eksponen, definisi logaritma sebagai invers perpangkatan, aturan logaritma, dan contoh penyelesaian persamaan eksponensial sederhana.
tags: [eksponen, logaritma, bilangan-berpangkat, persamaan-eksponensial]
---

Eksponen menyatakan perkalian berulang dari suatu bilangan pokok. Untuk bilangan real $a$ dan bilangan bulat positif $n$, berlaku $a^n = a \times a \times \cdots \times a$ sebanyak $n$ faktor. Konsep ini berkembang lebih jauh ketika pangkat boleh bernilai nol, negatif, atau pecahan. Logaritma kemudian diperkenalkan sebagai operasi kebalikan dari perpangkatan, sehingga banyak masalah pertumbuhan, peluruhan, dan skala dapat diselesaikan dengan lebih ringkas.

## Sifat-sifat eksponen

Beberapa sifat dasar eksponen yang berlaku untuk $a > 0$ adalah:
$$a^m \cdot a^n = a^{m+n}, \qquad \frac{a^m}{a^n} = a^{m-n}, \qquad (a^m)^n = a^{mn}.$$
Selain itu, $a^0 = 1$ untuk $a \ne 0$, $a^{-n} = 1/a^n$, dan $a^{m/n} = \sqrt[n]{a^m}$. Sifat-sifat ini memungkinkan penyederhanaan ekspresi tanpa harus menghitung nilai pangkatnya secara langsung. Dua pangkat dengan basis sama dapat disamakan: jika $a^{f(x)} = a^{g(x)}$ dan $a > 0$, $a \ne 1$, maka $f(x) = g(x)$.

## Logaritma dan aturannya

Logaritma basis $a$ dari $b$ didefinisikan sebagai pangkat yang harus diberikan pada $a$ untuk menghasilkan $b$:
$${}^{a}\log b = c \iff a^c = b,$$
dengan $a > 0$, $a \ne 1$, dan $b > 0$. Domain logaritma hanya bilangan positif karena pangkat bilangan positif selalu bernilai positif. Aturan utama logaritma adalah ${}^{a}\log(xy) = {}^{a}\log x + {}^{a}\log y$, ${}^{a}\log(x/y) = {}^{a}\log x - {}^{a}\log y$, dan ${}^{a}\log(x^n) = n\,{}^{a}\log x$. Untuk basis bilangan Euler $e$, logaritma natural ditulis $\ln x$. Aturan-aturan tersebut memungkinkan perkalian besar diubah menjadi penjumlahan yang lebih mudah dihitung. Sebelum kalkulator elektronik ditemukan, gagasan inilah yang mendasari tabel logaritma dan mistar hitung. Selain itu, logaritma juga dipakai untuk mengukur besaran yang rentangnya sangat lebar, seperti skala pH keasaman, skala Richter untuk gempa, dan desibel untuk intensitas bunyi, karena setiap kenaikan satu satuan logaritma menyatakan kelipatan tetap dari besaran aslinya.

## Contoh penerapan

Tentukan $x$ dari persamaan $2^{x-1} = 8$. Tulis ruas kanan sebagai pangkat dua, yaitu $8 = 2^3$, sehingga $2^{x-1} = 2^3$. Karena basisnya sama, eksponennya disamakan: $x - 1 = 3$, maka $x = 4$. Persoalan pertumbuhan penduduk, bunga majemuk, dan waktu paruh zat radioaktif juga menggunakan prinsip serupa. Misalnya, model $N(t) = N_0 e^{kt}$ dapat diubah menjadi $t = \frac{1}{k}\ln\frac{N(t)}{N_0}$ ketika variabel waktu yang dicari muncul pada eksponen. Langkah pertama selalu menyendirikan bentuk eksponensial, kemudian menerapkan logaritma pada kedua ruas. Dengan cara ini, persamaan yang tampak rumit berubah menjadi persamaan linear biasa yang mudah diselesaikan dan ditafsirkan. Selain itu, sifat eksponen dan logaritma saling membalik, sehingga ketelitian dalam menuliskan basis dan tanda sangat diperlukan agar hasil akhirnya tetap benar.
