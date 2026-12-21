---
title: Persamaan Kuadrat dan Fungsi Kuadrat
category: matematika
summary: Menjelaskan akar persamaan kuadrat, diskriminan, grafik parabola, dan titik puncak fungsi kuadrat beserta penerapannya pada masalah sederhana.
tags: [persamaan-kuadrat, fungsi-kuadrat, diskriminan, parabola]
---

Persamaan kuadrat adalah persamaan polinomial berderajat dua yang berbentuk $ax^2 + bx + c = 0$ dengan $a \ne 0$. Fungsi kuadrat memiliki bentuk $f(x) = ax^2 + bx + c$, dan grafiknya berupa parabola yang terbuka ke atas bila $a > 0$ serta terbuka ke bawah bila $a < 0$. Topik ini menghubungkan aljabar dengan geometri karena akar persamaan sekaligus merupakan titik potong parabola dengan sumbu $x$.

## Akar dan diskriminan

Akar persamaan kuadrat dapat dicari melalui pemfaktoran, melengkapkan kuadrat sempurna, atau rumus kuadrat:
$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}.$$
Besaran $D = b^2 - 4ac$ disebut diskriminan dan menentukan sifat akar. Jika $D > 0$, terdapat dua akar real berbeda; jika $D = 0$, terdapat satu akar real kembar; jika $D < 0$, tidak ada akar real. Hubungan akar dan koefisien juga berguna, yaitu $x_1 + x_2 = -b/a$ dan $x_1 x_2 = c/a$. Kedua rumus ini sering mempercepat pemeriksaan tanpa harus menghitung akar satu per satu.

## Grafik dan titik puncak

Sumbu simetri parabola terletak pada $x = -b/(2a)$. Titik puncak fungsi kuadrat dapat ditulis sebagai
$$\left(-\frac{b}{2a},\ \frac{4ac - b^2}{4a}\right).$$
Nilai ordinat puncak adalah nilai maksimum bila $a < 0$ atau nilai minimum bila $a > 0$. Karena itu, fungsi kuadrat sangat sering muncul dalam masalah optimasi sederhana, misalnya menentukan luas terbesar atau biaya terkecil. Memahami posisi puncak juga membantu memperkirakan nilai maksimum atau minimum tanpa harus membuat tabel nilai yang panjang. Selain itu, tanda dari $a$ dan diskriminan membantu sketsa grafik: parabola memotong sumbu $x$ dua kali, menyinggungnya, atau tidak memotongnya sama sekali.

## Contoh penerapan

Selesaikan $x^2 - 4x - 5 = 0$. Faktorkan menjadi $(x-5)(x+1)=0$, sehingga akarnya $x=5$ atau $x=-1$. Sebagai pemeriksaan, $D = (-4)^2 - 4(1)(-5) = 36 > 0$, sesuai dengan dua akar real berbeda. Titik puncak parabola $y = x^2 - 4x - 5$ berada di $x = 2$ dengan nilai $y = 4 - 8 - 5 = -9$, yaitu nilai minimum karena $a = 1 > 0$. Dengan informasi ini, grafik dapat digambar akurat melalui titik potong $(-1,0)$, $(5,0)$, dan puncak $(2,-9)$.

Dalam kehidupan sehari-hari, fungsi kuadrat sering muncul ketika seseorang melempar bola ke udara. Ketinggian bola dapat dimodelkan sebagai fungsi kuadrat terhadap waktu, sehingga titik puncaknya menunjukkan tinggi maksimum dan akar-akarnya menunjukkan saat bola kembali menyentuh tanah. Kemampuan membaca arah parabola, titik puncak, serta akar persamaan membuat interpretasi grafik menjadi lebih cepat dan masuk akal.
