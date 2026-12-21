---
title: Transistor BJT dan Penguat Common-Emitter
category: elektronika
summary: Mengenal struktur dan daerah kerja transistor bipolar, hubungan arus basis dan kolektor, serta perhitungan titik kerja penguat common-emitter.
tags: [transistor-bjt, penguat, common-emitter, elektronika-analog]
---

Transistor bipolar junction (BJT) adalah komponen aktif tiga kaki, yaitu basis, kolektor, dan emitor, yang mampu mengendalikan arus kolektor besar dengan arus basis kecil. Kemampuan ini menjadikannya dasar bagi penguat dan sakelar elektronik. Dua jenis BJT adalah NPN dan PNP.

## Prinsip Kerja dan Daerah Operasi

Pada BJT NPN, sambungan basis-emitor dibias maju dan sambungan basis-kolektor dibias mundur untuk operasi aktif. Arus kolektor berbanding lurus dengan arus basis:

$$I_C = \beta I_B$$

dengan $\beta$ penguatan arus DC, khasnya bernilai puluhan hingga ratusan. Selain itu berlaku $I_E = I_B + I_C$. BJT memiliki daerah cut-off (tidak mengalir), aktif (penguatan linear), dan saturasi (sakelar tertutup dengan $V_{CE}$ kecil). BJT termasuk transistor kendali arus karena arus basis menentukan arus kolektor. Karakteristik keluarannya berupa keluarga kurva $I_C$ terhadap $V_{CE}$ untuk beberapa nilai $I_B$. Karena penguatan dan arus bocor berubah terhadap suhu, umpan balik negatif melalui resistor emitor sangat dianjurkan.

## Penguat Common-Emitter

Pada konfigurasi common-emitter, emitor menjadi titik bersama untuk masukan dan keluaran. Sinyal masukan di basis diubah menjadi variasi arus kolektor, lalu diubah menjadi tegangan pada resistor beban $R_C$. Penguatan tegangan kira-kira:

$$A_v \approx -\frac{R_C}{r_e}, \qquad r_e \approx \frac{V_T}{I_E}$$

Tanda negatif menandakan keluaran berbalik fasa $180^\circ$ terhadap masukan. Titik kerja ditetapkan oleh pembagi tegangan pada basis dan resistor emitor untuk kestabilan suhu. Pengoptimalan titik kerja di tengah garis beban memberi ayunan keluaran yang simetris.

## Contoh Perhitungan

Sebuah BJT dengan $\beta = 100$ diberi arus basis $20\ \mu\text{A}$. Arus kolektornya sekitar $I_C = 100 \times 20\ \mu\text{A} = 2\ \text{mA}$. Jika $R_C = 2{,}2\ \text{k}\Omega$, penurunan tegangan pada kolektor adalah $4{,}4\ \text{V}$. Dengan catu $12\ \text{V}$, tegangan kolektor-emitor menjadi $7{,}6\ \text{V}$, berada di tengah daerah aktif sehingga sinyal dapat berayun cukup lebar. Jika dipasang resistor emitor $470\ \Omega$, jatuh tegangan sekitar $0{,}94\ \text{V}$ pada resistor itu membantu menstabilkan titik kerja terhadap perubahan suhu dan variasi $\beta$.
