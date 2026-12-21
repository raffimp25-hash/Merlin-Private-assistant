---
title: Teorema Superposisi Thevenin Norton
category: elektronika
summary: Menyederhanakan rangkaian linear dengan teorema superposisi serta mengganti jaringan dua terminal menjadi ekuivalen Thevenin atau Norton yang setara.
tags: [teorema-thevenin, teorema-norton, superposisi, rangkaian-linear]
---

Rangkaian linear yang rumit sering dapat disederhanakan tanpa mengubah perilakunya di terminal beban. Tiga alat bantu utamanya adalah teorema superposisi, teorema Thevenin, dan teorema Norton. Ketiganya hanya berlaku untuk jaringan linear yang mengandung sumber independen dan komponen resistif.

## Teorema Superposisi

Pada rangkaian linear dengan beberapa sumber independen, respons pada cabang mana pun sama dengan jumlah aljabar respons akibat setiap sumber yang bekerja sendiri-sendiri. Saat satu sumber dihitung, sumber tegangan lain diganti hubung singkat dan sumber arus lain diganti rangkaian terbuka. Prinsip ini bertumpu pada sifat linear hubungan $V = I R$ dan berlaku pula untuk sumber sinusoida dengan frekuensi yang sama.

Perlu diingat bahwa superposisi tidak dapat dipakai untuk menghitung daya secara langsung, karena daya sebanding dengan kuadrat arus atau tegangan sehingga tidak linear. Daya total harus dihitung dari arus atau tegangan total yang sudah dijumlahkan. Karena itu, langkah pertama selalu menjumlahkan kontribusi tiap sumber terlebih dahulu, baru kemudian menghitung daya pada beban.

## Ekuivalen Thevenin dan Norton

Teorema Thevenin menyatakan bahwa sembarang jaringan linear dua terminal dapat diganti oleh satu sumber tegangan $V_{Th}$ seri dengan resistansi $R_{Th}$. Tegangan ekuivalen diukur pada terminal terbuka, sedangkan resistansi ekuivalen diperoleh dengan mematikan semua sumber independen lalu menghitung resistansi dari terminal. Resistansi Thevenin juga dapat dicari sebagai perbandingan tegangan rangkaian terbuka terhadap arus hubung singkat, $R_{Th} = V_{Th}/I_{sc}$. Teorema Norton adalah pasangan dualnya, yaitu sumber arus $I_N$ paralel dengan resistansi yang sama, dengan hubungan:

$$V_{Th} = I_N \cdot R_{Th}$$

## Contoh Penerapan

Misalkan sumber $10\ \text{V}$ dengan resistor seri $2\ \Omega$ mencatu beban $3\ \Omega$. Tegangan rangkaian terbuka adalah $V_{Th} = 10\ \text{V}$ dan resistansi Thevenin $R_{Th} = 2\ \Omega$. Arus beban menjadi $I = 10/(2+3) = 2\ \text{A}$, sehingga daya pada beban $P = I^2 R = 12\ \text{W}$. Dengan ekuivalen Norton, arus hubung singkat $I_N = 10/2 = 5\ \text{A}$ dan $R_N = 2\ \Omega$ memberikan tegangan beban yang sama. Penyederhanaan ini sangat membantu ketika beban diubah-ubah.
