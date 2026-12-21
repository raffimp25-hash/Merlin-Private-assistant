---
title: Getaran Harmonik Sederhana
category: fisika
summary: Menjelaskan ciri gerak harmonik sederhana, hubungan simpangan, kecepatan, percepatan, gaya pemulih, energi getaran, dan periode bandul sederhana.
tags: [getaran, harmonik-sederhana, pegas, bandul]
---

Getaran adalah gerak bolak-balik suatu benda di sekitar titik kesetimbangan. Getaran disebut harmonik sederhana jika percepatan benda sebanding dengan simpangannya dan selalu mengarah kembali ke titik kesetimbangan. Gerak ini merupakan model penting dalam fisika karena banyak sistem nyata, mulai dari pegas, bandul, dawai, hingga kristal, dapat didekati sebagai osilator harmonik sederhana untuk amplitudo yang cukup kecil.

## Besaran pada gerak harmonik sederhana

Jika benda bermassa $m$ dihubungkan ke pegas dengan konstanta $k$, gaya pemulih yang bekerja adalah $F = -kx$, dengan tanda negatif menunjukkan arah yang berlawanan dengan simpangan. Menurut hukum kedua Newton, $ma = -kx$, sehingga percepatan $a = -(k/m)x$. Besaran $\omega = \sqrt{k/m}$ disebut frekuensi sudut, dengan periode $T = 2\pi/\omega = 2\pi\sqrt{m/k}$. Simpangan sebagai fungsi waktu dapat ditulis
$$x(t) = A\cos(\omega t + \phi),$$
dengan $A$ amplitudo dan $\phi$ sudut fase awal. Fase awal menentukan posisi benda pada saat $t = 0$, sedangkan amplitudo menunjukkan simpangan terbesar yang dapat dicapai sistem. Kecepatan merupakan turunan simpangan, $v(t) = -A\omega\sin(\omega t+\phi)$, dan percepatannya $a(t) = -\omega^2 x(t)$. Kecepatan bernilai maksimum saat benda melewati titik kesetimbangan, sedangkan percepatan bernilai maksimum di titik simpangan terjauh.

## Energi getaran dan bandul sederhana

Energi mekanik total pada getaran harmonik berasal dari energi potensial pegas dan energi kinetik benda:
$$E = \frac{1}{2}kA^2 = \frac{1}{2}mv_{\max}^2.$$
Selama tidak ada gesekan, energi ini tetap dan terus berubah bentuk antara potensial dan kinetik. Pada simpangan maksimum, seluruh energi berubah menjadi energi potensial sehingga kecepatan benda sesaat nol. Sebaliknya, di titik kesetimbangan energi potensial nol dan energi kinetik mencapai nilai terbesar. Untuk bandul sederhana dengan panjang tali $L$ dan sudut simpangan kecil, periode ayunannya adalah $T = 2\pi\sqrt{L/g}$. Pendekatan sudut kecil ini berlaku hingga sekitar lima belas derajat dengan ketelitian yang cukup baik. Periode bandul tidak bergantung pada massa beban, tetapi dipengaruhi panjang tali dan percepatan gravitasi.

## Contoh penerapan

Sebuah beban $0{,}5\ \text{kg}$ digantung pada pegas dengan konstanta $k = 200\ \text{N/m}$ dan ditarik sejauh $0{,}1\ \text{m}$ dari kesetimbangan. Frekuensi sudutnya $\omega = \sqrt{200/0{,}5} = 20\ \text{rad/s}$, sehingga periode $T = 2\pi/20 = \pi/10 \approx 0{,}314\ \text{s}$. Kecepatan maksimumnya $v_{\max} = A\omega = (0{,}1)(20) = 2\ \text{m/s}$, dan energi totalnya $E = \frac{1}{2}(200)(0{,}1)^2 = 1\ \text{J}$. Percepatan maksimum $a_{\max} = A\omega^2 = 40\ \text{m/s}^2$ terjadi pada simpangan terjauh. Nilai frekuensi sekitar $3{,}18\ \text{Hz}$ menunjukkan getaran berlangsung cukup cepat karena pegas yang digunakan cukup kaku.
