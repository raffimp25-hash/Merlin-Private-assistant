---
title: Limit Fungsi dan Kekontinuan
category: matematika
summary: Memahami gagasan limit, cara menghitung limit aljabar dan limit di tak hingga, serta syarat kekontinuan suatu fungsi di sebuah titik.
tags: [limit, kalkulus, kekontinuan, fungsi]
---

Limit menggambarkan nilai yang didekati suatu fungsi ketika variabelnya mendekati bilangan tertentu, bukan nilai fungsi tepat di titik itu. Konsep ini menjadi jembatan antara aljabar dan kalkulus karena turunan maupun integral sama-sama didefinisikan melalui limit. Sebuah fungsi dapat saja tidak terdefinisi di suatu titik, tetapi limitnya tetap ada asalkan nilai fungsi di sekitar titik tersebut mendekati bilangan yang sama dari kedua arah.

## Konsep limit dan sifat-sifatnya

Notasi $\lim_{x \to a} f(x) = L$ berarti nilai $f(x)$ dapat dibuat sedekat mungkin dengan $L$ ketika $x$ mendekati $a$. Limit hanya ada jika limit kiri dan limit kanan sama, yaitu
$$\lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x) = L.$$
Limit mematuhi sifat penjumlahan, pengurangan, perkalian, pembagian, dan pemangkatan, asalkan limit masing-masing fungsi ada dan penyebutnya tidak menuju nol. Untuk polinomial, limit di suatu titik cukup dihitung dengan substitusi langsung karena fungsinya kontinu.

## Menghitung limit dan bentuk tak tentu

Ketika substitusi langsung menghasilkan bentuk seperti $0/0$, hasilnya belum dapat disimpulkan. Strategi yang lazim adalah memfaktorkan pembilang dan penyebut, mengalikan dengan bentuk sekawan, atau menyederhanakan pecahan. Untuk limit menuju tak hingga pada fungsi rasional, bagi pembilang dan penyebut dengan pangkat tertinggi variabel, lalu evaluasi perilaku setiap suku. Jika derajat pembilang lebih kecil daripada penyebut, limitnya nol; jika sama, limitnya rasio koefisien pangkat tertinggi; jika lebih besar, limitnya menuju tak hingga atau negatif tak hingga.

## Kekontinuan fungsi

Fungsi $f$ dikatakan kontinu di titik $x=a$ apabila memenuhi tiga syarat: $f(a)$ terdefinisi, limit $\lim_{x\to a} f(x)$ ada, dan nilai limit tersebut sama dengan $f(a)$. Secara ringkas, $\lim_{x\to a} f(x) = f(a)$. Fungsi yang kontinu pada suatu interval memiliki sifat nilai antara, sehingga setiap nilai di antara $f(a)$ dan $f(b)$ pasti dicapai minimal satu kali. Diskontinuitas dapat berupa lubang yang dapat diisi, lompatan, atau asimtot tak hingga.

## Contoh penerapan

Hitung $\lim_{x \to 2} \frac{x^2-4}{x-2}$. Substitusi langsung memberi $0/0$, sehingga bentuk tersebut difaktorkan menjadi
$$\lim_{x \to 2} \frac{(x-2)(x+2)}{x-2} = \lim_{x \to 2} (x+2) = 4.$$
Fungsi asalnya tidak terdefinisi di $x=2$, tetapi limitnya ada karena lubang pada grafik dapat diisi dengan nilai $4$. Jika fungsi tersebut didefinisikan ulang sehingga $f(2)=4$, maka fungsi menjadi kontinu di titik itu. Contoh ini memperjelas perbedaan antara nilai fungsi dan nilai limit.
