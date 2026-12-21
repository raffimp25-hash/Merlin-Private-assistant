---
title: Rangkaian RLC dan Resonansi
category: elektronika
summary: Mengulas respons transien rangkaian RLC, faktor redaman, kondisi resonansi, faktor kualitas, dan contoh menghitung frekuensi resonansi.
tags: [rlc, resonansi, faktor-kualitas, rangkaian-osilasi]
---

Rangkaian RLC menggabungkan resistor, induktor, dan kapasitor dalam satu jaringan sehingga memunculkan perilaku transien berosilasi dan respons frekuensi yang selektif. Perilaku ini ditentukan oleh interaksi ketiga komponen, terutama oleh cara energi berpindah antara medan listrik kapasitor dan medan magnet induktor.

## Respons Transien dan Faktor Redaman

Pada rangkaian RLC seri tanpa sumber, persamaan diferensialnya adalah $L\frac{d^2q}{dt^2} + R\frac{dq}{dt} + \frac{q}{C} = 0$. Solusinya digolongkan menjadi terlalu teredam, kritis, dan kurang teredam berdasarkan perbandingan redaman terhadap redaman kritis:

$$\zeta = \frac{R}{2}\sqrt{\frac{C}{L}}, \qquad \omega_0 = \frac{1}{\sqrt{LC}}$$

Nilai $\zeta < 1$ menghasilkan osilasi teredam dengan frekuensi sudut alami $\omega_0$ dalam radian per detik. Semakin kecil resistansi, semakin lama osilasi bertahan. Akar persamaan karakteristiknya adalah $s = -\zeta\omega_0 \pm j\omega_0\sqrt{1-\zeta^2}$ pada kasus kurang teredam. Kasus kritis, yaitu $\zeta = 1$, adalah batas yang kembali ke nol paling cepat tanpa berayun, sedangkan $\zeta > 1$ kembali lebih lambat. Pada rangkaian nyata resistor selalu ada, sehingga osilasi murni tanpa redaman hanya bersifat ideal.

## Resonansi dan Faktor Kualitas

Resonansi terjadi ketika reaktansi induktif dan kapasitif saling meniadakan, yaitu pada frekuensi:

$$f_0 = \frac{1}{2\pi\sqrt{LC}}$$

Pada frekuensi ini impedansi rangkaian seri mencapai minimum dan arus maksimum. Ketajaman kurva resonansi dinyatakan faktor kualitas $Q = \frac{1}{R}\sqrt{\frac{L}{C}}$, yang juga menentukan lebar bidang gelombang. Lebar bidang setengah daya memenuhi $\Delta f = f_0/Q$. Nilai $Q$ yang tinggi berarti rangkaian makin selektif dan osilasi makin lama bertahan, sedangkan pada rangkaian paralel impedansi justru mencapai maksimum pada resonansi.

## Contoh Perhitungan

Dengan $L = 10\ \text{mH}$ dan $C = 1\ \mu\text{F}$, frekuensi resonansi menjadi $f_0 = \frac{1}{2\pi\sqrt{10^{-2} \times 10^{-6}}} \approx 1592\ \text{Hz}$. Jika $R = 10\ \Omega$, faktor kualitasnya $Q = \frac{1}{10}\sqrt{10^{-2}/10^{-6}} = 10$. Lebar bidangnya kira-kira $1592/10 \approx 159\ \text{Hz}$, sehingga hanya sinyal di sekitar frekuensi itu yang diteruskan dengan kuat. Menambah nilai $L$ atau $C$ akan menurunkan frekuensi resonansinya. RLC dipakai pada filter, pemancar radio, dan rangkaian penala penerima.
