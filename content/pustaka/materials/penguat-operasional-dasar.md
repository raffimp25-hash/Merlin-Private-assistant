---
title: Penguat Operasional Dasar
category: elektronika
summary: Mengenal penguat operasional dan prinsip umpan balik negatif, konfigurasi penguat membalik dan tak membalik, serta rangkaian penerapannya.
tags: [penguat-operasional, op-amp, umpan-balik, elektronika-analog]
---

Penguat operasional atau op-amp adalah penguat diferensial dengan penguatan sangat tinggi yang dikemas dalam satu rangkaian terpadu. Penguatan lingkar terbukanya umumnya melebihi $10^5$, sehingga dengan umpan balik negatif selisih tegangan masukan yang diperlukan untuk menghasilkan tegangan keluaran tertentu sangat kecil. Konsekuensinya, perancangan rangkaian cukup bergantung pada rasio komponen luar. Simbolnya memiliki dua masukan, yaitu masukan tak membalik dan masukan membalik, serta satu keluaran. Dengan umpan balik negatif yang tepat, perilaku op-amp nyaris seluruhnya ditentukan oleh komponen luar.

## Prinsip dan Rangkaian Dasar

Pada analisis ideal, op-amp dengan umpan balik negatif menjaga selisih tegangan kedua masukan mendekati nol, sehingga $V_+ \approx V_-$, dan arus yang masuk ke kaki masukan dianggap nol. Dua konfigurasi dasar adalah penguat membalik dengan penguatan:

$$A_v = -\frac{R_f}{R_{in}}$$

dan penguat tak membalik dengan penguatan $A_v = 1 + \frac{R_f}{R_1}$. Konfigurasi kedua juga dikenal sebagai buffer ketika $R_f = 0$ dan $R_1$ dihilangkan, memberi penguatan satu dengan impedansi masukan tinggi.

## Rangkaian Terapan

Op-amp dapat disusun menjadi penjumlah, pengurang, integrator, diferensiator, dan pembanding. Integrator memakai kapasitor pada jalur umpan balik sehingga keluarannya sebanding dengan integral tegangan masukan. Perancang harus memperhatikan batas tegangan catu, laju perubahan keluaran, dan lebar bidang agar tidak terjadi cacat sinyal. Op-amp nyata juga memiliki tegangan offset dan arus bias masukan yang perlu diperhitungkan pada pengukuran presisi. Untuk sinyal kecil, op-amp juga dipakai sebagai penguat instrumentasi pada sensor.

## Contoh Perhitungan

Sebuah penguat membalik diberi $R_{in} = 2\ \text{k}\Omega$ dan $R_f = 20\ \text{k}\Omega$. Penguatannya $A_v = -20/2 = -10$. Jika masukan berupa sinyal $0{,}2\ \text{V}$ puncak, keluaran idealnya $2\ \text{V}$ puncak dengan fasa terbalik. Karena catu op-amp lazimnya $\pm 12\ \text{V}$, ayunan tersebut masih berada dalam rentang linear. Tegangan saturasi keluaran biasanya berada sekitar $1$ hingga $2\ \text{V}$ di bawah rel catu. Bila masukan dinaikkan melebihi kira-kira $1{,}2\ \text{V}$, keluaran akan terpotong mendekati batas catu tersebut.
