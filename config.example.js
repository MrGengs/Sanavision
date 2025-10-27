/**
 * File Contoh Konfigurasi untuk Sanavision
 * 
 * PANDUAN PENGGUNAAN:
 * 1. Salin file ini dan simpan sebagai config.js (OPSIONAL)
 * 2. Jika ingin, dapatkan API Key OpenRouteService dari https://openrouteservice.org (GRATIS)
 * 3. Isi KUNCI_API_OPENROUTESERVICE (tidak wajib - aplikasi berfungsi tanpa ini)
 * 4. Sesuaikan pengaturan lainnya sesuai kebutuhan
 * 5. Import config.js di index.html sebelum app.js (jika digunakan)
 * 
 * CATATAN:
 * Aplikasi menggunakan OpenStreetMap dan Nominatim yang GRATIS dan TIDAK memerlukan API key!
 * OpenRouteService API key hanya opsional untuk optimasi routing yang lebih baik.
 */

const KonfigurasiSanavision = {
    // API Key OpenRouteService (OPSIONAL - Gratis)
    // Dapatkan dari: https://openrouteservice.org/dev/#/signup (free tier tersedia)
    // Jika dikosongkan, aplikasi akan tetap berfungsi dengan fitur dasar
    KUNCI_API_OPENROUTESERVICE: 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImIyMmU2ZjA4OWJkODRmZTk5N2NmNWIzNjUyZjE2MGQ3IiwiaCI6Im11cm11cjY0In0=',
    
    // Pengaturan Kata Pemicu
    KATA_PEMICU: 'sanavision',
    
    // Pengaturan Jarak (dalam meter)
    AMBANG_PENGHITUNG_ULANG: 10,  // Jarak maksimum keluar dari rute sebelum menghitung ulang
    AMBANG_TIBA: 5,                // Jarak untuk dianggap "tiba di tujuan"
    JARAK_PERINGATAN: 20,          // Jarak peringatan sebelum belokan
    
    // Bahasa dan Suara
    BAHASA: 'id-ID',
    KECEPATAN_SUARA: 1.0,          // Kecepatan bicara (0.1 - 2.0)
    NADA_SUARA: 1.0,               // Nada suara (0 - 2.0)
    VOLUME_SUARA: 1.0,             // Volume suara (0 - 1.0)
    
    // Pengaturan GPS
    AKURASI_GPS_TINGGI: true,      // Gunakan akurasi tinggi (lebih boros baterai)
    TIMEOUT_GPS: 10000,            // Batas waktu GPS dalam milidetik
    USIA_CACHE_GPS: 0,             // Usia cache GPS dalam milidetik (0 = selalu perbarui)
    
    // Mode Perawatan Error
    MODE_DEBUG: false,              // Aktifkan console.log untuk perbaikan bug
    
    // Pengaturan Antarmuka
    MODE_KONTRAS: 'tinggi',        // 'tinggi' atau 'normal'
    UKURAN_FONT: 'besar',          // 'kecil', 'sedang', 'besar'
};

