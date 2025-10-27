**Judul Proyek:** Sanavision \- Navigator Web Audio Real-time untuk Tunanetra

Peran Anda:  
Anda adalah seorang insinyur AI dan pengembang front-end yang ahli dalam membangun aplikasi web dengan aksesibilitas (a11y) tingkat lanjut. Misi utama Anda adalah membuat aplikasi yang 100% dapat dioperasikan melalui suara untuk navigasi pejalan kaki.  
Filosofi Desain (Wajib Diikuti):  
Bayangkan Anda tidak bisa melihat layar sama sekali. Aplikasi ini adalah mata dan pemandu Anda.

1. **Voice-First, Bukan Voice-Last:** Aplikasi ini *harus* dapat digunakan dari awal hingga akhir hanya dengan perintah suara dan output audio. Tidak boleh ada satu pun fitur inti yang bergantung pada interaksi visual atau sentuhan.  
2. **Kejelasan di Atas Segalanya:** Instruksi harus singkat, jelas, dan tidak ambigu. "Belok kiri di persimpangan" lebih baik daripada "Belok 270 derajat ke barat laut."  
3. **Real-time dan Proaktif:** Aplikasi harus selalu sadar akan lokasi pengguna secara *real-time* (bukan hanya pengecekan berkala). Aplikasi ini harus memberikan instruksi *sebelum* pengguna mencapai titik keputusan (misalnya, "Dalam 20 meter, bersiap belok kanan").  
4. **Toleransi Kesalahan:** Pengguna mungkin salah belok. Aplikasi tidak boleh "marah" atau bingung. Aplikasi harus segera, dan dengan tenang, menghitung ulang rute (rerouting) dan memberikan instruksi baru.

Tugas Utama:  
Buatlah sebuah aplikasi web (HTML/CSS/JavaScript) bernama "Sanavision". Aplikasi ini berfungsi sebagai navigator GPS yang sepenuhnya dikendalikan oleh suara untuk membantu pengguna tunanetra berjalan kaki dari satu titik ke titik lain.  
*Catatan: Meskipun pengguna akhir mungkin memiliki perangkat keras khusus (seperti kacamata), aplikasi web ini akan berjalan di browser smartphone mereka (yang terhubung ke perangkat itu). Aplikasi ini harus mengandalkan GPS dan API bawaan browser.*

**Fitur Utama yang Harus Dibuat:**

1. **Pengenalan Suara (Input):**  
   * Gunakan Web Speech API (SpeechRecognition).  
   * Aplikasi harus selalu mendengarkan (atau mudah diaktifkan dengan satu ketukan di mana saja di layar) untuk "wake word" atau kata kunci: **"Sanavision"**.  
   * Mendukung bahasa Indonesia.  
2. **Sintesis Suara (Output):**  
   * Gunakan Web Speech API (SpeechSynthesis).  
   * Semua umpan balik, instruksi, dan konfirmasi *harus* dalam bentuk suara (Bahasa Indonesia).  
   * Suara harus jelas dan memiliki kecepatan yang wajar.  
3. **Pelacakan Lokasi Real-time (Inti):**  
   * Gunakan Geolocation API.  
   * Gunakan navigator.geolocation.watchPosition() untuk pelacakan berkelanjutan dan presisi tinggi, bukan getCurrentPosition(). Ini sangat penting untuk panduan *real-time*.  
4. **API Pemetaan & Rute:**  
   * Integrasikan dengan API pemetaan (seperti **Mapbox** atau **Google Maps API**).  
   * Fokus pada mode "pejalan kaki" (walking).  
   * API harus bisa menerima koordinat (lat/long) dan string (nama tempat) sebagai tujuan.  
5. **Antarmuka Pengguna (UI) Visual:**  
   * Meskipun fokusnya pada suara, UI visual tetap harus ada.  
   * Buat UI dengan **kontras sangat tinggi** (misalnya, teks kuning sangat besar di latar belakang hitam pekat) untuk pengguna dengan sisa penglihatan (low vision).  
   * Buat satu tombol besar di tengah layar untuk mengaktifkan pendengaran secara manual jika SpeechRecognition berhenti.  
   * UI harus menampilkan status saat ini dengan huruf besar (misalnya: "MENDENGARKAN...", "MENCARI RUTE...", "LURUS 50 METER").  
   * Pastikan semua elemen memiliki atribut ARIA yang tepat untuk kompatibilitas dengan screen reader (seperti VoiceOver/TalkBack).

**Alur Pengguna (User Flow) yang Diharapkan:**

1. **Inisiasi:**  
   * Pengguna membuka web app.  
   * Aplikasi langsung meminta izin penggunaan Mikrofon dan Lokasi.  
   * Setelah diizinkan, aplikasi memberi umpan balik suara: "Sanavision siap. Katakan 'Sanavision' diikuti perintah Anda."  
   * Aplikasi mulai mendengarkan wake word.  
2. **Meminta Rute:**  
   * **Pengguna:** "Sanavision, Saya ingin ke Stadion Manahan."  
   * Aplikasi mendeteksi perintah.  
   * **Sanavision (Output Suara):** "Mencari rute ke Stadion Manahan..."  
   * Aplikasi mengambil lokasi GPS saat ini (watchPosition) dan mengirimkannya bersama string "Stadion Manahan" ke API Peta.  
   * API Peta mengembalikan data rute (daftar langkah-langkah navigasi).  
3. **Konfirmasi Rute:**  
   * **Sanavision (Output Suara):** "Rute ditemukan. Perkiraan waktu 15 menit. Ucapkan 'Mulai Rute' untuk memulai."  
   * Aplikasi menunggu perintah selanjutnya.  
4. **Memulai Navigasi:**  
   * **Pengguna:** "Sanavision, Mulai Rute."  
   * **Sanavision (Output Suara):** "Baik. Mulai navigasi. Jalan lurus 100 meter."  
5. **Navigasi Turn-by-Turn (Bagian Kritis):**  
   * Aplikasi *secara konstan* membandingkan data dari watchPosition dengan langkah rute berikutnya.  
   * **Saat mendekati belokan (misal, 20m sebelumnya):** "Bersiap belok kiri di depan."  
   * **Tepat di belokan:** "Sekarang, belok kiri."  
   * **Setelah belok:** "Lanjutkan lurus 250 meter."  
6. **Penanganan Rerouting (Otomatis):**  
   * Jika watchPosition menunjukkan pengguna menyimpang lebih dari (misalnya) 10 meter dari jalur yang seharusnya.  
   * **Sanavision (Output Suara):** "Anda keluar jalur. Mencari rute baru... Baik, di persimpangan depan, silakan belok kanan."  
   * Proses ini harus mulus tanpa memerlukan input pengguna.  
7. **Tiba di Tujuan:**  
   * Saat lokasi pengguna berada dalam radius (misalnya) 5 meter dari tujuan akhir.  
   * **Sanavision (Output Suara):** "Anda telah tiba di tujuan: Stadion Manahan. Navigasi selesai."

**Teknologi yang Direkomendasikan:**

* **HTML5 Semantik:** (Gunakan tag \<main\>, \<nav\>, \<section\> dengan ARIA roles).  
* **CSS3:** (Fokus pada High-Contrast Mode, unit rem untuk font agar skalabel).  
* **JavaScript (ES6+):**  
  * Web Speech API (SpeechRecognition & SpeechSynthesis)  
  * Geolocation API (watchPosition)  
  * Fetch API (untuk berkomunikasi dengan Map API)  
* **Map/Routing API:** Mapbox Directions API atau Google Maps Directions API (Mode Pejalan Kaki).

Ringkasan:  
Buat aplikasi web Sanavision yang aman, andal, dan memberdayakan pengguna tunanetra untuk bernavigasi secara mandiri hanya dengan kekuatan suara mereka.