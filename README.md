# 🎯 Sanavision - Navigator Web Audio Real-time untuk Tunanetra

Aplikasi web navigasi GPS yang sepenuhnya dikendalikan oleh suara untuk membantu pengguna tunanetra berjalan kaki dari satu titik ke titik lain.

## 📋 Deskripsi

Sanavision adalah aplikasi web yang dirancang khusus untuk pengguna tunanetra dengan prinsip **voice-first design**. Aplikasi ini dapat digunakan dari awal hingga akhir hanya dengan perintah suara dan output audio, tanpa bergantung pada interaksi visual atau sentuhan.

## ✨ Fitur Utama

### 🎤 Pengenalan Suara (Input)
- Menggunakan **Web Speech API (SpeechRecognition)**
- Wake word: **"Sanavision"**
- Mendukung bahasa Indonesia
- Mendengarkan secara terus-menerus atau aktifasi manual

### 🔊 Sintesis Suara (Output)
- Menggunakan **Web Speech API (SpeechSynthesis)**
- Semua umpan balik, instruksi, dan konfirmasi dalam bentuk suara Bahasa Indonesia
- Kecepatan dan kejelasan suara yang optimal

### 📍 Pelacakan Lokasi Real-time
- Menggunakan **Geolocation API**
- Real-time tracking dengan `watchPosition()` untuk presisi tinggi
- Pelacakan berkelanjutan sepanjang navigasi

### 🗺️ API Pemetaan & Rute
- Integrasi dengan **Mapbox Directions API**
- Mode pejalan kaki (walking mode)
- Mendukung koordinat (lat/long) dan nama tempat sebagai tujuan
- Geocoding otomatis untuk nama tempat

### 🎨 Antarmuka Pengguna Visual
- Kontras sangat tinggi (teks kuning/hijau besar di latar belakang hitam)
- Tombol besar di tengah untuk aktivasi manual
- Status display dengan huruf besar
- ARIA attributes lengkap untuk screen reader

## 🚀 Cara Menginstal dan Menjalankan

### Persyaratan
- Browser modern yang mendukung:
  - Web Speech API
  - Geolocation API
  - Fetch API
- Akses internet
- Izin mikrofon dan lokasi
- Token Mapbox (gratis)

### Langkah Instalasi

1. **Clone atau Download Repository**
   ```bash
   cd D:\Sanavision
   ```

2. **API Key (OPSIONAL - Gratis)**
   - Aplikasi ini menggunakan **OpenStreetMap** yang **100% GRATIS** dan **TIDAK memerlukan API key**!
   - Jika ingin routing yang lebih baik, daftar gratis di [OpenRouteService](https://openrouteservice.org/dev/#/signup)
   - Dapatkan API key (free tier tersedia)
   - Buka file `app.js`
   - Ganti `OPENROUTESERVICE_KEY: ''` dengan API key Anda (opsional)
   - **Jika tidak ada API key, aplikasi tetap berfungsi dengan fitur dasar**

3. **Jalankan Aplikasi**
   - Buka `index.html` di browser modern (Chrome, Edge, atau Safari)
   - **CATATAN:** Untuk pengujian penuh, aplikasi harus diakses melalui HTTPS atau localhost
   - Opsi terbaik: gunakan web server lokal seperti `http-server` atau Python's `SimpleHTTPServer`

### Menggunakan Web Server Lokal

**Opsi 1: Python (Jika sudah terinstall)**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Lalu buka browser ke: `http://localhost:8000`

**Opsi 2: Node.js http-server**
```bash
npm install -g http-server
http-server -p 8000
```

## 🎮 Cara Menggunakan

### Alur Penggunaan

1. **Inisiasi**
   - Buka aplikasi di browser
   - Berikan izin mikrofon dan lokasi saat diminta
   - Aplikasi akan mengucapkan: "Sanavision siap. Katakan 'Sanavision' diikuti perintah Anda."

2. **Meminta Rute**
   - Ucapkan: **"Sanavision, Saya ingin ke [nama tempat]"**
   - Contoh: "Sanavision, Saya ingin ke Stadion Manahan"
   - Aplikasi akan mencari rute dan mengonfirmasi

3. **Memulai Navigasi**
   - Setelah rute ditemukan, ucapkan: **"Sanavision, Mulai Rute"**
   - Aplikasi akan mulai memberikan instruksi turn-by-turn

4. **Navigasi Real-time**
   - Aplikasi akan memberikan instruksi secara proaktif:
     - "Bersiap belok kiri di depan" (20 meter sebelumnya)
     - "Sekarang, belok kiri" (tepat di belokan)
     - "Lanjutkan lurus 250 meter" (setelah belok)

5. **Auto Rerouting**
   - Jika Anda keluar jalur, aplikasi akan otomatis menghitung ulang
   - Aplikasi akan mengucapkan: "Anda keluar jalur. Mencari rute baru..."

6. **Tiba di Tujuan**
   - Saat tiba di tujuan, aplikasi akan mengucapkan:
   - "Anda telah tiba di tujuan: [nama tempat]. Navigasi selesai."

### Perintah Suara yang Tersedia

- **Meminta rute:** "Sanavision, Saya ingin ke [tempat]"
- **Memulai navigasi:** "Sanavision, Mulai Rute" / "Sanavision, Mulai Navigasi"
- **Menghentikan:** "Sanavision, Hentikan" / "Sanavision, Stop"
- **Mengulangi instruksi:** "Sanavision, Ulangi"

### Kontrol Manual (Keyboard)
- **Spacebar:** Aktifkan/Hentikan pendengaran

## 🔧 Konfigurasi

Anda dapat mengubah konfigurasi di file `app.js` pada bagian `config`:

```javascript
config: {
    WAKE_WORD: 'sanavision',
    MAPBOX_TOKEN: 'your-token',
    REROUTE_THRESHOLD: 10,    // Meter - jarak sebelum auto-reroute
    ARRIVAL_THRESHOLD: 5,     // Meter - jarak untuk tujuan
    WARNING_DISTANCE: 20,     // Meter - peringatan sebelum belok
    LANGUAGE: 'id-ID'         // Bahasa Indonesia
}
```

## 📱 Tips Penggunaan

1. **Lingkungan Test:** Untuk pengujian tanpa perjalanan fisik:
   - Gunakan developer tools browser
   - Simulasikan GPS position
   - Atau test dengan mock location extension

2. **Perkataan Jelas:**
   - Ucapkan dengan jelas dan tidak terlalu cepat
   - Tunggu konfirmasi sebelum perintah berikutnya

3. **Koneksi Internet:**
   - Aplikasi memerlukan koneksi internet untuk API Mapbox
   - Pastikan sinyal kuat saat navigasi

4. **Privacy:**
   - Semua pemrosesan audio dilakukan di browser lokal
   - Lokasi dan data rute tidak dikirim ke server lain selain Mapbox

## 🐛 Troubleshooting

### Masalah: Speech Recognition tidak berfungsi
- **Solusi:** Pastikan menggunakan HTTPS atau localhost
- Browser Chrome/Edge menyarankan penggunaan HTTPS untuk security
- Berikan izin mikrofon dengan benar

### Masalah: GPS tidak akurat
- **Solusi:** Gunakan di luar ruangan dengan sinyal GPS kuat
- Pastikan GPS aktif di perangkat
- Untuk akurasi lebih baik, tunggu hingga GPS fix (12+ satelit)

### Masalah: Rute tidak ditemukan
- **Solusi:** Gunakan alamat spesifik (contoh: "Jalan Malioboro, Yogyakarta")
- Atau gunakan koordinat jika diketahui
- Pastikan Anda memiliki koneksi internet

### Masalah: Suara tidak jelas
- **Solusi:** Atur volume perangkat ke maksimum
- Gunakan headphone untuk audio yang lebih jelas
- Coba refresh browser jika voice synthesis error

## 🔒 Privasi dan Keamanan

- **Audio:** Semua pengenalan suara dilakukan di browser lokal
- **Lokasi:** GPS digunakan hanya untuk navigasi, tidak disimpan
- **Data:** Tidak ada data pribadi yang disimpan, hanya dikirim ke OpenStreetMap dan OpenRouteService untuk routing
- **Offline:** Aplikasi memerlukan internet untuk rute, tapi audio processing offline
- **Open Source:** Menggunakan data OpenStreetMap yang terbuka dan tidak proprietary

## 🌟 Teknologi yang Digunakan

- **HTML5 Semantic** dengan ARIA roles
- **CSS3** dengan high-contrast design
- **JavaScript ES6+**
- **Web Speech API** (SpeechRecognition & SpeechSynthesis)
- **Geolocation API** (watchPosition)
- **Leaflet** untuk visualisasi peta interaktif
- **OpenStreetMap** untuk tile layer (100% GRATIS)
- **Nominatim** untuk geocoding alamat (100% GRATIS)
- **OpenRouteService API** untuk routing walking (GRATIS, API key opsional)
- **Fetch API** untuk komunikasi dengan API eksternal

## 📝 Catatan Penting

⚠️ **Persiapan Produksi:**
- Aplikasi menggunakan OpenStreetMap - **100% GRATIS dan tidak memerlukan API key**
- API key OpenRouteService bersifat **OPSIONAL** untuk optimasi routing
- Aplikasi memerlukan HTTPS untuk web speech API berfungsi optimal
- PWA (Progressive Web App) dapat ditambahkan untuk offline capabilities

⚠️ **Testing:**
- Aplikasi ini dirancang untuk pengguna sungguhan di lingkungan real
- Testing GPS memerlukan pergerakan fisik
- Test voice recognition dengan percakapan yang realistis

## 👥 Kontribusi

Aplikasi ini dibuat sesuai dengan prinsip aksesibilitas dunia internasional. 
Komentar dan masukan untuk peningkatan aksesibilitas sangat diterima.

## 📄 Lisensi

Aplikasi ini dibuat untuk tujuan pembelajaran dan aksesibilitas.

---

**Misi:** Memberdayakan pengguna tunanetra untuk bernavigasi secara mandiri hanya dengan kekuatan suara mereka. 🎯

