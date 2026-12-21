---
title: Keamanan Siber Dasar
category: komputer
summary: Mengenal triad CIA, ancaman umum seperti phishing dan malware, prinsip hak istimewa minimum, kriptografi, serta cara menghitung kekuatan ruang kunci kata sandi.
tags: [keamanan-siber, kriptografi, autentikasi, ancaman]
---

Keamanan siber adalah upaya melindungi sistem, jaringan, dan data dari akses, perubahan, atau perusakan yang tidak sah. Tujuannya sering dirumuskan sebagai kerahasiaan, integritas, dan ketersediaan, yang dikenal sebagai triad CIA. Karena ancaman terus berkembang, keamanan dipandang sebagai proses berkelanjutan, bukan produk tunggal.

## Ancaman dan Kerentanan Umum

Ancaman umum meliputi phishing untuk mencuri kredensial, malware seperti ransomware, serangan injeksi SQL, cross-site scripting, dan penyadapan lalu lintas. Kerentanan sering berasal dari kata sandi lemah, perangkat lunak yang tidak diperbarui, konfigurasi keliru, serta hak akses berlebihan. Prinsip hak istimewa minimum membatasi dampak bila satu akun dibobol. Autentikasi multifaktor menambah lapisan pengamanan di luar kata sandi. Prinsip desain aman mencakup validasi seluruh masukan pengguna, penggunaan kueri berparameter untuk mencegah injeksi, dan penyimpanan kata sandi dengan fungsi hash lambat yang bergaram. Rotasi kunci serta pencabutan akses pegawai yang berhenti juga termasuk prosedur penting.

## Kriptografi dan Pengamanan Jaringan

Kriptografi melindungi kerahasiaan dan integritas data. Enkripsi simetris memakai satu kunci yang sama untuk enkripsi dan dekripsi, sedangkan enkripsi asimetris memakai sepasang kunci publik dan privat. Fungsi hash satu arah seperti SHA-256 memeriksa integritas berkas. Tanda tangan digital memakai kunci privat pengirim untuk membuktikan keaslian pesan, dan kunci publik penerima untuk memverifikasinya. Pada jaringan, TLS mengamankan data yang lewat dengan kombinasi enkripsi dan sertifikat digital.

Kekuatan algoritma diukur dari entropi kunci. Untuk kunci acak sepanjang $n$ bit, jumlah kemungkinan kunci adalah $2^n$, sehingga rata-rata usaha pencarian secara brute force sebanding dengan:

$$E \approx 2^{n-1}$$

## Contoh Perhitungan

Kata sandi enam karakter huruf kecil dan angka memiliki sekitar $36^6 \approx 2{,}18 \times 10^9$ kemungkinan. Dengan kunci 128 bit, ruang kuncinya $2^{128} \approx 3{,}4 \times 10^{38}$, jauh tidak praktis untuk diserang brute force. Namun panjang kunci tidak menolong bila pengguna tertipu phishing atau kata sandi dipakai ulang. Karena itu, edukasi pengguna, pembaruan berkala, pencatatan log, dan pencadangan terpisah sama pentingnya dengan algoritma kriptografi yang kuat.
