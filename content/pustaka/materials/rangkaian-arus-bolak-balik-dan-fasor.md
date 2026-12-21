---
title: Rangkaian Arus Bolak-Balik dan Fasor
category: elektronika
summary: Memahami representasi fasor untuk sinyal sinusoida, impedansi kompleks komponen R, L, dan C, daya nyata pada rangkaian AC, serta contoh perhitungannya.
tags: [arus-bolak-balik, fasor, impedansi, faktor-daya]
---

Rangkaian arus bolak-balik dicatu oleh sumber yang tegangannya berubah terhadap waktu secara periodik, umumnya berbentuk sinusoida. Karena adanya unsur reaktif, arus dan tegangan dapat berbeda fasa. Analisis menjadi jauh lebih sederhana dengan merepresentasikan sinyal sebagai fasor dan komponen sebagai impedansi kompleks.

## Fasor dan Impedansi

Sinyal sinusoida $v(t) = V_m \cos(\omega t + \phi)$ dapat ditulis sebagai fasor $\mathbf{V} = V_{rms}\angle\phi$, dengan $\omega = 2\pi f$. Nilai rms untuk sinusoida murni adalah $V_{rms} = V_m/\sqrt{2}$, sehingga sumber yang tertulis $220\ \text{V}$ rms memiliki tegangan puncak sekitar $311\ \text{V}$. Fasor hanya berlaku untuk sinyal berfrekuensi sama. Hubungan tegangan dan arus pada resistor, induktor, dan kapasitor berturut-turut adalah $Z_R = R$, $Z_L = j\omega L$, dan $Z_C = \frac{1}{j\omega C}$. Impedansi total rangkaian seri adalah jumlah impedansi seluruh komponen, dan hukum Ohm tetap berlaku dalam bentuk fasor:

$$\mathbf{V} = \mathbf{I} \cdot Z$$

## Daya pada Rangkaian AC

Daya rata-rata yang diserap beban ditentukan oleh sudut fasa $\theta$ antara tegangan dan arus:

$$P = V_{rms} I_{rms} \cos\theta$$

Faktor daya $\cos\theta$ menunjukkan seberapa besar daya nyata dibandingkan daya semu. Daya semu dihitung sebagai $S = V_{rms} I_{rms}$ dalam satuan volt-ampere, sedangkan daya reaktif $Q = V_{rms} I_{rms}\sin\theta$ diukur dalam var. Beban induktif seperti motor memiliki faktor daya rendah sehingga sering perlu kompensasi kapasitor paralel. Daya reaktif tidak melakukan kerja, tetapi tetap membebani saluran.

## Contoh Perhitungan

Rangkaian seri berisi resistor $30\ \Omega$ dan induktor dengan reaktansi $40\ \Omega$ dicatu sumber $100\ \text{V}$ rms. Impedansi totalnya $Z = 30 + j40$, dengan magnitudo $50\ \Omega$ dan sudut $53{,}1^\circ$. Arus rms menjadi $I = 100/50 = 2\ \text{A}$. Daya nyata $P = 100 \times 2 \times \cos 53{,}1^\circ = 120\ \text{W}$, sama dengan $I^2 R = 4 \times 30$. Daya semu yang tercatat adalah $200\ \text{VA}$, sehingga faktor dayanya $0{,}6$. Kapasitor kompensasi yang dipasang paralel dengan beban dapat menaikkan faktor daya mendekati satu tanpa mengubah daya nyata yang diserap beban.
