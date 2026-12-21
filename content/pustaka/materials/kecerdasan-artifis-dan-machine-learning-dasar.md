---
title: Kecerdasan Artifisial dan Machine Learning Dasar
category: komputer
summary: Mengenal pembelajaran terawasi, tanpa pengawasan, dan penguatan, fungsi kerugian kuadrat rata-rata, overfitting, serta contoh regresi linear sederhana.
tags: [kecerdasan-artifisial, machine-learning, regresi, overfitting]
---

Kecerdasan artifisial adalah cabang ilmu komputer yang berupaya membuat mesin mampu melakukan tugas yang biasanya membutuhkan kecerdasan manusia, seperti mengenali pola, memahami bahasa, dan mengambil keputusan. Machine learning merupakan pendekatannya yang paling menonjol, yaitu program yang belajar dari data tanpa aturan yang diprogram secara eksplisit untuk setiap kasus.

## Paradigma Pembelajaran

Pembelajaran terawasi memakai data berlabel pasangan masukan dan target, misalnya klasifikasi surel menjadi spam atau bukan. Pembelajaran tanpa pengawasan mencari struktur dalam data tanpa label, misalnya pengelompokan pelanggan. Pembelajaran penguatan melatih agen melalui hadiah dan hukuman. Secara matematis, pelatihan terawasi meminimalkan fungsi kerugian antara prediksi dan label:

$$L(\theta) = \frac{1}{N} \sum_{i=1}^{N} \left(y_i - f_\theta(x_i)\right)^2$$

Parameter $\theta$ diperbarui dengan penurunan gradien agar kerugian mengecil. Kualitas model sangat ditentukan oleh kualitas dan keterwakilan data. Data perlu dibersihkan dan dinormalisasi sebelum dipakai, karena nilai hilang atau skala yang sangat berbeda dapat menyesatkan pelatihan. Untuk klasifikasi, regresi logistik memetakan skor linear menjadi probabilitas melalui fungsi sigmoid $\sigma(z) = 1/(1+e^{-z})$.

## Generalisasi dan Keterbatasan

Model yang terlalu sederhana mengalami underfitting, sedangkan model yang terlalu menghafal data latih mengalami overfitting dan buruk pada data baru. Validasi silang dan pemisahan data latih serta uji membantu mengukurnya. Regularisasi seperti penalti L2 menambah suku pada fungsi kerugian untuk mencegah bobot membesar, dan penghentian dini menghentikan pelatihan sebelum model mulai menghafal. Evaluasi tidak cukup dengan akurasi bila kelas tidak seimbang; presisi, recall, dan skor F1 lebih informatif.

## Contoh Perhitungan

Untuk regresi linear sederhana dengan data $(1, 3)$ dan $(2, 5)$, kemiringan garis yang tepat adalah $b = (5-3)/(2-1) = 2$. Jika titik potong terhadap sumbu tegak adalah 1, prediksi untuk $x = 4$ menjadi $y = 2(4) + 1 = 9$. Pada data nyata, parameter seperti ini diperoleh dengan meminimalkan kerugian kuadrat rata-rata, dan model diuji pada data yang belum pernah dilihat untuk memastikan tidak sekadar menghafal.
