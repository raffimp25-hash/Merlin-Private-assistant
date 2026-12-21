---
title: Peluang dan Statistika Dasar
category: matematika
summary: Membahas konsep ruang sampel, peluang kejadian majemuk, ukuran pemusatan dan penyebaran data, serta cara menafsirkan statistik sederhana.
tags: [peluang, statistika, rata-rata, median, data]
---

Peluang dan statistika sama-sama berurusan dengan ketidakpastian, tetapi dari sudut pandang berbeda. Peluang menghitung seberapa besar kemungkinan suatu kejadian terjadi berdasarkan model, sedangkan statistika mengolah data hasil pengamatan untuk menggambarkan kecenderungan dan variasi. Keduanya penting untuk mengambil keputusan yang masuk akal ketika informasi yang tersedia tidak lengkap.

## Konsep dasar peluang

Ruang sampel $S$ adalah himpunan semua hasil yang mungkin, dan kejadian $A$ adalah himpunan bagian dari $S$. Jika setiap hasil memiliki kesempatan sama, peluang kejadian $A$ adalah
$$P(A) = \frac{n(A)}{n(S)},$$
dengan $n(A)$ banyak hasil yang menguntungkan. Nilai peluang selalu berada antara $0$ dan $1$. Peluang komplemen kejadian $A$ adalah $P(A^c) = 1 - P(A)$. Untuk dua kejadian, berlaku $P(A \cup B) = P(A) + P(B) - P(A \cap B)$. Jika $A$ dan $B$ saling lepas, $P(A \cap B)=0$; jika saling bebas, $P(A \cap B) = P(A)P(B)$. Peluang bersyarat $P(A|B)$ menyatakan peluang $A$ setelah diketahui $B$ terjadi.

## Ukuran pemusatan dan penyebaran

Rata-rata atau mean adalah jumlah seluruh data dibagi banyaknya data: $\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i$. Median adalah nilai tengah setelah data diurutkan, sedangkan modus adalah nilai yang paling sering muncul. Ketiga ukuran ini disebut ukuran pemusatan. Rata-rata mudah dipengaruhi nilai ekstrem, sehingga median sering lebih representatif untuk data yang sangat miring. Ukuran penyebaran menjelaskan seberapa jauh data tersebar dari pusatnya. Jangkauan adalah selisih data terbesar dan terkecil, sedangkan simpangan baku mengukur rata-rata jarak data terhadap mean. Semakin besar simpangan baku, semakin beragam datanya. Penyajian data dalam tabel frekuensi atau diagram membantu melihat bentuk sebaran secara cepat sebelum menghitung ukuran numerik. Perlu diingat bahwa statistik sampel hanya perkiraan bagi populasi, sehingga penafsirannya harus mempertimbangkan ukuran sampel dan cara pengambilan data.

## Contoh penerapan

Sebuah dadu setimbang dilempar satu kali. Kejadian muncul angka genap adalah $A=\{2,4,6\}$ dan kejadian muncul bilangan prima adalah $B=\{2,3,5\}$. Masing-masing berpeluang $3/6=1/2$, sedangkan $A \cap B = \{2\}$ berpeluang $1/6$. Peluang muncul genap atau prima adalah $1/2 + 1/2 - 1/6 = 5/6$. Untuk data $5,6,7,7,8,9$, mean dan mediannya sama-sama $7$, modusnya $7$, dan jangkauannya $4$. Ukuran-ukuran ini memberi gambaran singkat tentang letak pusat dan sebaran data. Perbandingan mean dan median juga menjadi petunjuk awal apakah data mengandung pencilan, yaitu nilai yang jauh berbeda dari data lainnya.
