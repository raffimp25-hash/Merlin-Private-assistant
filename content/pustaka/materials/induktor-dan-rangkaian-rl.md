---
title: Induktor dan Rangkaian RL
category: elektronika
summary: Menjelaskan perilaku induktor terhadap perubahan arus, respons transien rangkaian RL seri, konstanta waktu, dan contoh perhitungan arus yang mengalir.
tags: [induktor, rangkaian-rl, transien, medan-magnet]
---

Induktor adalah komponen pasif yang menyimpan energi dalam medan magnet ketika dialiri arus. Kumparan kawat yang dililitkan pada inti udara atau bahan feromagnetik memiliki induktansi $L$ dalam henry. Bersama resistor, induktor membentuk rangkaian RL yang menolak perubahan arus secara mendadak.

## Perilaku Induktor

Tegangan pada induktor sebanding dengan laju perubahan arus:

$$v_L = L\,\frac{di}{dt}$$

Karena itu arus tidak dapat berubah seketika. Energi yang tersimpan adalah $W = \frac{1}{2} L I^2$. Pada arus searah yang tunak, induktor berperilaku seperti kawat biasa, tetapi saat sakelar dibuka tiba-tiba komponen ini dapat menimbulkan lonjakan tegangan yang cukup tinggi, sehingga dioda pengaman sering diperlukan. Satuan induktansi, yaitu henry, setara dengan volt-detik per ampere. Induktansi kumparan bertambah seiring kuadrat jumlah lilitan dan permeabilitas inti, tetapi inti ferit dapat jenuh bila arus terlalu besar sehingga nilainya turun tajam.

## Rangkaian RL Seri

Saat sumber tegangan $V_s$ dihubungkan ke resistor $R$ dan induktor $L$ seri, arus naik menurut:

$$i(t) = \frac{V_s}{R}\left(1 - e^{-t/\tau}\right), \qquad \tau = \frac{L}{R}$$

Konstanta waktu $\tau$ menentukan kecepatan transisi. Setelah satu $\tau$, arus mencapai sekitar $63\%$ nilai tunaknya $V_s/R$. Sebaliknya, ketika sumber diputus, arus meluruh sebagai $i(t) = I_0 e^{-t/\tau}$. Persamaan arus berasal dari hukum tegangan Kirchhoff, $V_s = iR + L\,\frac{di}{dt}$. Semakin besar induktansi atau semakin kecil resistansi, semakin lambat arus merespons perubahan sumber.

## Contoh Perhitungan

Misalkan induktor $0{,}5\ \text{H}$ dipasang seri dengan resistor $25\ \Omega$ dan sumber $10\ \text{V}$. Konstanta waktunya $\tau = 0{,}5/25 = 0{,}02\ \text{s}$ atau $20\ \text{ms}$. Arus tunak yang dicapai adalah $10/25 = 0{,}4\ \text{A}$, dan pada $t = 20\ \text{ms}$ arus baru sekitar $0{,}25\ \text{A}$. Setelah lima konstanta waktu, yaitu $0{,}1\ \text{s}$, arus mencapai sekitar $99\%$ nilai tunaknya. Induktansi yang lebih besar memperlambat kenaikan arus, sedangkan resistor yang lebih kecil memperbesar arus tunak. Rangkaian RL semacam ini sering muncul sebagai model belitan motor, relay, dan transformator pada analisis transien.
