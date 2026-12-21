---
title: Catu Daya dan Regulator Tegangan
category: elektronika
summary: Membandingkan catu daya linear dan switching, menjelaskan disipasi daya regulator, duty cycle konverter buck, serta contoh perhitungan efisiensi keduanya.
tags: [catu-daya, regulator-tegangan, regulator-linear, regulator-switching]
---

Catu daya adalah bagian sistem yang mengubah energi listrik masukan menjadi tegangan searah yang stabil dan sesuai kebutuhan beban. Rangkaiannya umumnya mencakup transformator penurun tegangan atau konverter, penyearah, penyaring, dan regulator. Kualitas catu daya sangat menentukan keandalan sensor, penguat, dan mikrokontroler.

## Rangkaian Catu Daya Linear

Regulator linear bekerja seperti elemen resistif terkendali yang membuang selisih tegangan sebagai panas. Regulator seri jenis linier memiliki tegangan keluaran tetap atau dapat diatur, misalnya keluarga 78xx. Daya yang terbuang:

$$P_{disipasi} = (V_{in} - V_{out}) \cdot I_{beban}$$

Semakin besar selisih tegangan dan arus beban, semakin panas regulator sehingga heatsink diperlukan. Efisiensi rangkaian linear kira-kira $V_{out}/V_{in}$. Keunggulannya adalah derau rendah dan rangkaian sederhana. Rangkaian penyearah dan kapasitor filter di depan regulator menentukan tegangan masukan minimum. Regulator linear membutuhkan tegangan kepala atau dropout sekitar $2$ hingga $3\ \text{V}$ di atas tegangan keluaran agar tetap dapat mengatur.

## Regulator Switching

Regulator switching mengatur energi dengan transistor yang bekerja sebagai sakelar berfrekuensi tinggi. Topologi buck menurunkan tegangan, boost menaikkan, dan buck-boost dapat menaikkan atau menurunkan. Efisiensinya bisa mencapai $80\%$ hingga $90\%$ karena kerugian terutama terjadi saat pergantian. Keluaran beriak lebih besar sehingga butuh induktor dan kapasitor yang dipilih cermat. Frekuensi sakelar yang tinggi memungkinkan induktor dan kapasitor berukuran lebih kecil, tetapi menuntut tata letak papan yang cermat karena arus berdenyut dapat memancarkan gangguan elektromagnetik. Sebagian regulator switching sudah dikemas terpadu dengan sakelar di dalamnya sehingga perancangan lebih sederhana. Untuk perancangan, duty cycle buck ideal dinyatakan:

$$D = \frac{V_{out}}{V_{in}}$$

## Contoh Perhitungan

Catu daya linear menurunkan $12\ \text{V}$ menjadi $5\ \text{V}$ untuk beban $0{,}5\ \text{A}$. Daya terbuang $(12-5)\times 0{,}5 = 3{,}5\ \text{W}$, sedangkan daya berguna $2{,}5\ \text{W}$. Panas sebesar itu membutuhkan heatsink yang memadai. Efisiensinya sekitar $41{,}7\%$. Jika dipakai regulator buck dengan efisiensi $85\%$, daya masukan hanya sekitar $2{,}9\ \text{W}$ dan panas yang dihasilkan jauh lebih kecil. Pilihan bergantung pada kebutuhan derau, biaya, dan ruang.
