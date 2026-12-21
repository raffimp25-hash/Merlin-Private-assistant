---
title: Kapasitor dan Rangkaian RC
category: elektronika
summary: Membahas cara kerja kapasitor, proses pengisian dan pengosongan pada rangkaian RC, konstanta waktu, serta contoh perhitungan tegangan kapasitor.
tags: [kapasitor, rangkaian-rc, konstanta-waktu, transien]
---

Kapasitor adalah komponen penyimpan muatan listrik yang tersusun dari dua pelat konduktor yang dipisahkan bahan dielektrik. Kemampuan menyimpannya dinyatakan dengan kapasitansi $C$ dalam farad, dan pada rangkaian praktis kapasitor sering dipadukan dengan resistor membentuk rangkaian RC yang banyak dipakai sebagai pewaktu dan filter.

## Pengisian dan Pengosongan Kapasitor

Ketika kapasitor dihubungkan ke sumber melalui resistor, tegangan kapasitor naik secara eksponensial menuju tegangan sumber:

$$V_C(t) = V_s\left(1 - e^{-t/\tau}\right)$$

dengan konstanta waktu $\tau = R C$. Pengosongan mengikuti $V_C(t) = V_0 e^{-t/\tau}$. Setelah satu konstanta waktu, kapasitor terisi sekitar $63\%$ dari tegangan akhir, dan setelah lima konstanta waktu dianggap praktis penuh. Persamaan ini berasal dari hukum Kirchhoff, $V_s = I R + V_C$, dengan $I = C\,dV_C/dt$.

## Sifat Penting dan Penerapan

Kapasitor menahan perubahan tegangan secara mendadak, sehingga arus pengisian awal bisa cukup besar. Kapasitor dapat dipasang seri atau paralel; untuk paralel nilainya dijumlahkan, sedangkan untuk seri kebalikannya yang dijumlahkan. Sebagai elemen frekuensi, impedansi kapasitor adalah $X_C = \frac{1}{2\pi f C}$, yang mengecil pada frekuensi tinggi. Sifat ini dimanfaatkan pada filter lolos-bawah pasif dan kopling sinyal audio. Pada rangkaian AC, kapasitor membuat arus mendahului tegangan sebesar $90^\circ$. Energi yang tersimpan adalah $W = \frac{1}{2} C V^2$, sehingga kapasitor bernilai besar pada tegangan tinggi menyimpan energi yang cukup berbahaya. Jenisnya meliputi keramik, elektrolit, dan film; kapasitor elektrolit berpolarisasi sehingga pemasangannya tidak boleh terbalik.

## Contoh Perhitungan

Sebuah resistor $10\ \text{k}\Omega$ dipasang seri dengan kapasitor $100\ \mu\text{F}$. Konstanta waktunya $\tau = 10^4 \times 10^{-4} = 1\ \text{s}$. Jika sumber $5\ \text{V}$, tegangan kapasitor pada $t = 1\ \text{s}$ adalah $5(1 - e^{-1}) \approx 3{,}16\ \text{V}$. Waktu yang dibutuhkan untuk mendekati tegangan penuh kira-kira lima detik. Dengan mengganti nilai $R$, perancang dapat mengatur jeda waktunya dengan mudah. Jika kapasitor yang sama dikosongkan melalui resistor tersebut, tegangannya turun menjadi sekitar $5 \times e^{-1} \approx 1{,}84\ \text{V}$ setelah satu detik. Rangkaian RC juga lazim dipakai pada pewaktu 555 dan filter lolos-bawah sederhana.
