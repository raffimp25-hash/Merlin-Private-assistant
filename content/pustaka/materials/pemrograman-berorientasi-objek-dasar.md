---
title: Pemrograman Berorientasi Objek Dasar
category: komputer
summary: Mengenal kelas dan objek, enkapsulasi, pewarisan, polimorfisme, dan abstraksi beserta contoh penerapannya dalam struktur program yang modular.
tags: [oop, pemrograman, kelas-objek, polimorfisme]
---

Pemrograman berorientasi objek (OOP) adalah paradigma yang mengorganisasi program di sekitar objek, yaitu gabungan data dan perilaku. Paradigma ini membantu membangun perangkat lunak yang modular, mudah diperluas, dan lebih dekat dengan cara manusia memodelkan dunia nyata. Bahasa seperti Java, C++, Python, dan TypeScript mendukung konsep ini.

## Kelas, Objek, dan Enkapsulasi

Kelas adalah cetak biru yang mendefinisikan atribut dan metode. Objek adalah instansiasi kelas yang memiliki nilai atribut sendiri. Enkapsulasi menyembunyikan detail internal dengan membatasi akses atribut melalui pengubah akses dan menyediakan metode publik sebagai antarmuka. Dengan enkapsulasi, perubahan implementasi tidak merusak kode pemakai. Konstruktor dipakai untuk menginisialisasi objek saat dibuat. Selain pewarisan, antarmuka atau kelas abstrak menetapkan kontrak yang harus dipenuhi kelas lain. Prinsip tanggung jawab tunggal menyarankan satu kelas menangani satu tugas, sehingga perubahan pada satu bagian tidak merembet ke bagian lain.

## Pewarisan, Polimorfisme, dan Abstraksi

Pewarisan memungkinkan kelas turunan mewarisi sifat kelas induk sehingga terjadi penggunaan ulang kode. Namun komposisi sering lebih disukai karena hubungan antarkelas menjadi lebih longgar. Polimorfisme membuat satu antarmuka dapat memiliki banyak bentuk implementasi, sementara abstraksi menyembunyikan kerumitan dengan menonjolkan kontrak penting. Di banyak bahasa, polimorfisme diwujudkan dengan mendefinisikan ulang metode pada kelas turunan. Pola desain seperti factory dan observer lazim dipakai untuk mengelola pembuatan serta komunikasi objek. Objek yang sudah tidak dipakai dapat dibebaskan otomatis oleh pengumpul sampah pada bahasa tertentu.

## Contoh Penerapan

Misalkan dibuat kelas abstrak bangun datar dengan metode luas. Persegi panjang dan lingkaran mewarisinya dan mengimplementasikan rumus masing-masing:

$$L_{\text{persegi panjang}} = p \cdot l, \qquad L_{\text{lingkaran}} = \pi r^2$$

Jika setiap bangun diperlakukan lewat tipe induknya, pemanggilan metode luas akan menjalankan versi yang sesuai dengan objek konkretnya. Untuk persegi panjang berukuran $4\ \text{cm}$ dan $3\ \text{cm}$, metode luas mengembalikan $12\ \text{cm}^2$. Polimorfisme, enkapsulasi, dan abstraksi bekerja bersama dalam satu struktur program.
