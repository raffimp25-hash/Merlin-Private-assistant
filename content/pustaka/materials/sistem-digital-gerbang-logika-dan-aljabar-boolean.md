---
title: Sistem Digital Gerbang Logika dan Aljabar Boolean
category: elektronika
summary: Mengenal sistem digital, gerbang logika dasar, hukum aljabar Boolean dan teorema De Morgan, serta contoh penyusunan ekspresi logika untuk rangkaian kendali.
tags: [sistem-digital, gerbang-logika, aljabar-boolean, rangkaian-kombinasional]
---

Sistem digital mengolah informasi dalam bentuk dua keadaan, yaitu logika 1 dan 0 yang direpresentasikan oleh level tegangan. Dasar analisis dan perancangannya adalah aljabar Boolean bersama gerbang logika, yaitu rangkaian yang menjalankan operasi logika terhadap satu atau lebih masukan biner. Rangkaian kombinasional tidak memiliki memori, sehingga keluarannya hanya bergantung pada masukan saat itu.

## Gerbang Logika Dasar

Gerbang AND menghasilkan 1 hanya jika semua masukannya 1, ditulis $Y = A \cdot B$. Gerbang OR menghasilkan 1 jika minimal satu masukan 1, ditulis $Y = A + B$. Gerbang NOT membalik masukan, $Y = \overline{A}$. Dari ketiganya dapat dibentuk NAND, NOR, XOR, dan XNOR. NAND dan NOR disebut gerbang universal karena setiap fungsi Boolean dapat diwujudkan hanya dengan salah satunya. Tegangan logika tidak harus tepat nol dan lima volt; ada batas tegangan masukan rendah dan tinggi yang menjamin keluaran dikenali benar, dengan margin derau di antaranya. Keluaran gerbang juga memiliki keterbatasan arus yang menentukan berapa banyak masukan gerbang lain yang dapat dipandu.

## Aljabar Boolean dan Penyederhanaan

Aljabar Boolean memiliki hukum identitas, komplemen, distributif, serta teorema De Morgan:

$$\overline{A \cdot B} = \overline{A} + \overline{B}, \qquad \overline{A + B} = \overline{A} \cdot \overline{B}$$

Penyederhanaan ekspresi dengan hukum-hukum ini mengurangi jumlah gerbang dan biaya rangkaian. Untuk fungsi dengan banyak variabel, peta Karnaugh membantu mengelompokkan minterm yang bertetangga. Bentuk hasil akhir umumnya berupa jumlah hasilkali atau hasilkali jumlah.

## Contoh Penerapan

Misalkan sebuah alarm aktif bila pintu terbuka ($A = 1$) dan sistem sedang diaktifkan ($B = 1$), sehingga $Y = A \cdot B$. Jika syarat ditambah sensor ($C = 1$) yang juga harus aktif, maka $Y = A \cdot B \cdot C$. Apabila alarm harus berbunyi saat pintu terbuka meski sistem belum diaktifkan, ekspresi dapat diubah menjadi $Y = A \cdot (B + C)$. Ekspresi terakhir hanya membutuhkan satu gerbang OR dan satu gerbang AND. Rangkaian kombinasional semacam ini banyak dipakai pada antarmuka kendali sederhana.
