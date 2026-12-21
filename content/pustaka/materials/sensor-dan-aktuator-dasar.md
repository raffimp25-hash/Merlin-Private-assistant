---
title: Sensor dan Aktuator Dasar
category: elektronika
summary: Membahas karakteristik sensor seperti sensitivitas dan linearitas, pengubahan sinyal analog ke digital, serta aktuator umum seperti motor, relay, dan solenoid.
tags: [sensor, aktuator, adc, pwm]
---

Sensor dan aktuator adalah jembatan antara sistem elektronik dan dunia fisik. Sensor mengubah besaran fisik seperti suhu, cahaya, tekanan, atau posisi menjadi sinyal listrik yang dapat dibaca pengendali. Aktuator melakukan kebalikannya, yaitu mengubah sinyal listrik menjadi aksi mekanis, termal, atau akustik.

## Karakteristik Sensor

Keluaran sensor dicirikan oleh sensitivitas, linieritas, rentang ukur, resolusi, dan histeresis. Sensitivitas adalah perubahan keluaran per satuan perubahan masukan, misalnya:

$$S = \frac{\Delta V_{out}}{\Delta x}$$

Sensor suhu LM35, misalnya, menghasilkan $10\ \text{mV}$ per derajat Celsius. Sensor resistif seperti termistor atau strain gauge memerlukan rangkaian pembagi tegangan atau jembatan Wheatstone agar perubahannya terbaca sebagai tegangan. Sinyal analog kemudian diubah oleh ADC menjadi angka digital dengan resolusi bergantung jumlah bit. ADC dengan $n$ bit membagi rentang referensi menjadi $2^n$ tingkat sehingga resolusinya $V_{ref}/2^n$. Pemilihan sensor juga mempertimbangkan rentang ukur, waktu tanggap, konsumsi daya, dan ketahanan terhadap suhu serta kelembapan.

## Aktuator dan Penggeraknya

Aktuator umum meliputi motor DC, motor stepper, servo, relay, solenoid, dan buzzer. Motor DC dikendalikan arah dan kecepatannya dengan rangkaian jembatan H dan modulasi lebar pulsa. Duty cycle PWM menentukan tegangan rata-rata yang diterima motor:

$$V_{rata-rata} = D \cdot V_{catu}$$

dengan $D$ perbandingan waktu aktif terhadap periode. Relay dan solenoid membutuhkan dioda flyback untuk menyerap lonjakan tegangan induktif saat dimatikan. Transistor atau MOSFET dipakai sebagai sakelar karena arus keluaran pin mikrokontroler terbatas. Motor stepper bergerak dalam langkah diskret sehingga cocok untuk posisi presisi, sedangkan servo memakai umpan balik posisi internal. Buzzer piezoelektrik cukup digerakkan dengan sinyal kotak berfrekuensi audio.

## Contoh Penerapan

Sensor suhu dengan sensitivitas $10\ \text{mV}/^\circ\text{C}$ dibaca ADC 10 bit dengan referensi $5\ \text{V}$. Satu langkah ADC bernilai $5/1024 \approx 4{,}88\ \text{mV}$, setara sekitar $0{,}49^\circ\text{C}$. Jika suhu terbaca $30^\circ\text{C}$, keluaran sensor $300\ \text{mV}$ dan ADC menghasilkan kode sekitar 61. Sistem kemudian dapat menyalakan kipas melalui relay ketika suhu melampaui ambang batas.
