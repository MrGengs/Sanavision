# 📱 Cara Menjalankan Sanavision di HP Anda

## 🎯 Persiapan

**Pastikan HP dan Laptop berada di jaringan WiFi yang SAMA!**

## Langkah 1: Jalankan Web Server di Laptop

### Opsi A: Menggunakan Python (Paling Mudah)

1. **Buka Command Prompt atau PowerShell di laptop**
2. **Masuk ke folder Sanavision:**
   ```bash
   cd D:\Sanavision
   ```

3. **Jalankan server:**
   ```bash
   # Jika menggunakan Python 3
   python -m http.server 8000
   
   # Atau jika Python 2
   python -m SimpleHTTPServer 8000
   ```

4. **Tampilan akan seperti ini:**
   ```
   Serving HTTP on 0.0.0.0 port 8000 ...
   ```

### Opsi B: Menggunakan Node.js

1. **Install http-server terlebih dahulu (sekali saja):**
   ```bash
   npm install -g http-server
   ```

2. **Jalankan server:**
   ```bash
   cd D:\Sanavision
   http-server -p 8000
   ```

## Langkah 2: Cari IP Address Laptop Anda

### Windows:
1. Buka **Command Prompt**
2. Ketik: `ipconfig`
3. Cari bagian **"Wireless LAN adapter Wi-Fi"**
4. Lihat **"IPv4 Address"** - misalnya: `192.168.1.100`

**Contoh:**
```
Wireless LAN adapter Wi-Fi:

   IPv4 Address. . . . . . . . . . . : 192.168.1.100
```

### Alternatif Cara Lain:
- Buka **Settings** → **Network & Internet** → **Status**
- Lihat **"Properties"** di WiFi Anda
- Lihat alamat **IPv4**

## Langkah 3: Buka di HP Anda

### Di Browser HP:
1. **Buka browser** (Chrome, Firefox, dll)
2. **Ketikan alamat IP** yang Anda temukan:
   ```
   http://192.168.1.100:8000
   ```
   *Ganti 192.168.1.100 dengan IP laptop Anda!*

3. **Tekan Enter** atau **Go**

### Contoh:
```
http://192.168.1.100:8000/index.html
```

## ✅ Selesai!

Aplikasi Sanavision sekarang terbuka di HP Anda!

### Tips:
- **Agar GPS berfungsi:** Pastikan izin lokasi diaktifkan
- **Agar mikrofon berfungsi:** Berikan izin mikrofon saat diminta
- **Jika tidak bisa akses:**
  - Pastikan firewall laptop tidak memblokir port 8000
  - Coba matikan firewall sementara untuk testing
  - Pastikan HP dan laptop sama jaringan WiFi

---

## 🔥 Cara Cepat (TL;DR)

```bash
# 1. Di laptop, buka Command Prompt
cd D:\Sanavision

# 2. Jalankan server
python -m http.server 8000

# 3. Cari IP address laptop
ipconfig

# 4. Di HP, buka browser
http://[IP_ADDRESS]:8000
```

**Contoh:** Jika IP adalah 192.168.1.100, buka `http://192.168.1.100:8000`

---

## 🔧 Troubleshooting

### HP tidak bisa mengakses laptop
1. **Matikan Firewall Windows sementara:**
   - Buka **Windows Defender Firewall**
   - **Turn off** untuk Private network
   
2. **Atau izinkan Python di Firewall:**
   - Klik "Allow an app"
   - Cari Python, centang Private

### Error "Connection Refused"
- Pastikan server masih berjalan di laptop
- Cek apakah port 8000 sudah digunakan
- Coba ganti port: `python -m http.server 8080`
- Akses dengan: `http://[IP]:8080`

### GPS tidak berfungsi di HP
- **Chrome/Edge:** Perlu HTTPS untuk GPS akurat
- **Solusi:** Gunakan aplikasi "Web Server for Chrome" atau deploy ke hosting gratis

### Mikrofon tidak berfungsi
- Berikan izin mikrofon di browser HP
- Cek **Settings** → **Permissions** → **Microphone**
- Izinkan browser mengakses mikrofon

---

## 📱 Alternatif: Gunakan Live Server (VS Code)

Jika Anda menggunakan **Visual Studio Code**:

1. **Install ekstensi** "Live Server"
2. **Buka folder** Sanavision di VS Code
3. **Klik kanan** `index.html`
4. Pilih **"Open with Live Server"**
5. Lihat di terminal VS Code, akan muncul:
   ```
   Local: http://localhost:xxxx
   Network: http://192.168.1.x:xxxx
   ```
6. Gunakan alamat **Network** di HP Anda

---

## 🎉 Selamat!

Aplikasi Sanavision sekarang bisa diakses dari HP Anda dan siap digunakan untuk navigasi audio real-time!

