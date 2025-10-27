/**
 * Sanavision - Navigator Web Audio Real-time untuk Tunanetra
 * Navigator GPS berbasis suara untuk pejalan kaki tunanetra
 */

// Status aplikasi
const AppState = {
    LISTENING: 'listening',      // Sedang mendengarkan perintah suara
    PROCESSING: 'processing',    // Sedang memproses perintah
    NAVIGATING: 'navigating',    // Sedang melakukan navigasi
    SEARCHING: 'searching',      // Sedang mencari rute
    ERROR: 'error',             // Terjadi error
    IDLE: 'idle'                // Tidak aktif / standby
};

// Objek aplikasi utama
const Sanavision = {
    // Konfigurasi
    config: {
        WAKE_WORD: 'sanavision',
        OPENROUTESERVICE_KEY: 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImIyMmU2ZjA4OWJkODRmZTk5N2NmNWIzNjUyZjE2MGQ3IiwiaCI6Im11cm11cjY0In0=', // API Key OpenRouteService
        REROUTE_THRESHOLD: 10,   // meter - jarak sebelum auto-reroute
        ARRIVAL_THRESHOLD: 5,    // meter - jarak ke tujuan
        WARNING_DISTANCE: 20,    // meter - peringatan sebelum belok
        LANGUAGE: 'id-ID'
    },

    // Pelacakan status
    currentState: AppState.IDLE,
    isListening: false,
    currentRoute: null,
    currentStep: 0,
    userLocation: null,
    destination: null,
    watchId: null,
    
    // Sintesis dan pengenalan suara
    speechSynthesis: null,
    recognition: null,
    
    // Map (Leaflet)
    map: null,
    routeLayer: null,

    /**
     * Inisialisasi aplikasi
     */
    init() {
        console.log('Menginisialisasi Sanavision...');
        
        // Periksa dukungan browser
        if (!this.checkBrowserSupport()) {
            this.showError('Browser Anda tidak mendukung fitur yang diperlukan.');
            return;
        }

        // Inisialisasi suara
        this.initSpeechSynthesis();
        this.initSpeechRecognition();

        // Inisialisasi peta
        this.initMap();

        // Setup event listener antarmuka
        this.setupEventListeners();

        // Inisialisasi antarmuka
        this.updateUI();

        // Minta izin dan tampilkan peta
        this.requestPermissionsAndShowMap();

        console.log('Sanavision berhasil diinisialisasi');
    },

    /**
     * Periksa apakah browser mendukung API yang diperlukan
     */
    checkBrowserSupport() {
        const support = {
            geolocation: !!navigator.geolocation,
            speechSynthesis: !!window.speechSynthesis,
            speechRecognition: !!(window.SpeechRecognition || window.webkitSpeechRecognition)
        };

        console.log('Browser support check:', support);
        return support.geolocation && support.speechSynthesis && support.speechRecognition;
    },

    /**
     * Inisialisasi Web Speech Synthesis (Text-to-Speech)
     */
    initSpeechSynthesis() {
        this.speechSynthesis = window.speechSynthesis;
        
        // Coba dapatkan suara Bahasa Indonesia
        const voices = this.speechSynthesis.getVoices();
        this.indonesianVoice = voices.find(voice => 
            voice.lang.startsWith('id') || voice.lang.startsWith('id-ID')
        );

        // If Indonesian voice not found, use default
        if (!this.indonesianVoice) {
            this.indonesianVoice = voices.find(voice => voice.default) || voices[0];
        }

        console.log('Speech synthesis initialized with voice:', this.indonesianVoice?.name);
    },

    /**
     * Inisialisasi peta dengan OpenStreetMap (Leaflet)
     */
    initMap() {
        // Periksa apakah Leaflet tersedia
        if (typeof L === 'undefined') {
            console.error('Leaflet library tidak dimuat');
            return;
        }

        // Buat peta di elemen #map
        this.map = L.map('map', {
            zoomControl: true,
            attributionControl: true
        });

        // Tambahkan tile layer OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Sembunyikan peta sementara, akan ditampilkan setelah mendapatkan lokasi
        document.getElementById('map-container')?.setAttribute('aria-hidden', 'true');

        console.log('Peta OpenStreetMap diinisialisasi');
    },

    /**
     * Inisialisasi Web Speech Recognition (Speech-to-Text)
     */
    initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.error('Speech Recognition not supported');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.lang = this.config.LANGUAGE;
        this.recognition.continuous = true;
        this.recognition.interimResults = false;

        // Handler event untuk pengenalan suara
        this.recognition.onstart = () => {
            console.log('Speech recognition started');
            this.isListening = true;
            this.updateStatus('MENDENGARKAN...', AppState.LISTENING);
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.speak('Terjadi kesalahan dalam pengenalan suara');
            this.isListening = false;
        };

        this.recognition.onresult = (event) => {
            this.handleSpeechResult(event);
        };

        this.recognition.onend = () => {
            console.log('Speech recognition ended');
            this.isListening = false;
            
            // Mulai ulang pendengaran jika dalam status idle/listening
            if (this.currentState === AppState.LISTENING || this.currentState === AppState.IDLE) {
                this.startListening();
            }
        };

        console.log('Speech recognition initialized');
    },

    /**
     * Menangani hasil pengenalan suara
     */
    handleSpeechResult(event) {
        const transcript = event.results[event.results.length - 1][0].transcript;
        const confidence = event.results[event.results.length - 1][0].confidence;

        console.log('Speech detected:', transcript, 'Confidence:', confidence);

        // Tampilkan transkrip
        this.updateTranscript(transcript);

        // Periksa kata pemicu
        const lowerTranscript = transcript.toLowerCase();
        if (!lowerTranscript.includes(this.config.WAKE_WORD)) {
            return;
        }

        // Extract command after wake word
        const parts = lowerTranscript.split(this.config.WAKE_WORD);
        const command = parts[1]?.trim();

        if (command) {
            console.log('Command detected:', command);
            this.processCommand(command);
        }
    },

    /**
     * Memproses perintah pengguna
     */
    processCommand(command) {
        // Hentikan pengenalan untuk memproses perintah
        if (this.recognition) {
            this.recognition.stop();
        }

        this.updateStatus('MEMPROSES...', AppState.PROCESSING);

        // Tangani berbagai macam perintah
        if (command.includes('mulai rute') || command.includes('mulai navigasi')) {
            this.startNavigation();
        } else if (command.includes('hentikan') || command.includes('stop')) {
            this.stopNavigation();
        } else if (command.includes('ulangi') || command.includes('repe')) {
            this.repeatInstruction();
        } else {
            // Asumsikan ini permintaan tujuan
            this.requestRouteTo(command);
        }
    },

    /**
     * Meminta rute ke tujuan
     */
    async requestRouteTo(destination) {
        console.log('Requesting route to:', destination);
        
        this.destination = destination;
        this.updateStatus('MENCARI RUTE...', AppState.SEARCHING);
        this.speak(`Mencari rute ke ${destination}`);

        // Dapatkan lokasi saat ini terlebih dahulu
        if (!this.userLocation) {
            await this.getCurrentLocation();
        }

        if (!this.userLocation) {
            this.speak('Tidak dapat mendapatkan lokasi Anda. Periksa izin GPS.');
            this.updateStatus('ERROR', AppState.ERROR);
            return;
        }

        // Dapatkan rute dari OpenRouteService
        try {
            const route = await this.getRouteFromOpenRouteService(
                this.userLocation,
                destination
            );

            if (route) {
                this.currentRoute = route;
                this.currentStep = 0;
                
                // Tampilkan ringkasan rute
                this.displayRouteInfo(route);
                
                // Ucapkan konfirmasi
                const duration = Math.round(route.duration / 60);
                this.speak(`Rute ditemukan. Perkiraan waktu ${duration} menit. Ucapkan 'Mulai Rute' untuk memulai.`);
            } else {
                this.speak('Rute tidak ditemukan. Coba lagi dengan tujuan yang berbeda.');
                this.updateStatus('ERROR', AppState.ERROR);
            }
        } catch (error) {
            console.error('Error getting route:', error);
            this.speak('Terjadi kesalahan saat mencari rute');
            this.updateStatus('ERROR', AppState.ERROR);
        }
    },

    /**
     * Memulai navigasi
     */
    startNavigation() {
        if (!this.currentRoute) {
            this.speak('Belum ada rute. Berikan tujuan Anda terlebih dahulu.');
            return;
        }

        console.log('Starting navigation');
        
        this.updateStatus('NAVIGASI AKTIF', AppState.NAVIGATING);
        this.speak('Baik. Mulai navigasi.');

        // Tampilkan peta untuk low vision users
        this.showMap();
        
        // Tampilkan rute di peta
        this.displayRouteOnMap();

        // Mulai memantau posisi
        this.startWatchingPosition();

        // Berikan instruksi awal
        this.giveCurrentInstruction();
    },

    /**
     * Menghentikan navigasi
     */
    stopNavigation() {
        console.log('Stopping navigation');

        // Stop watching position
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        this.speak('Navigasi dihentikan');
        this.updateStatus('BERHENTI', AppState.IDLE);
        
        // Clear route
        this.currentRoute = null;
        this.currentStep = 0;
    },

    /**
     * Memulai pemantauan posisi pengguna secara real-time
     */
    startWatchingPosition() {
        if (!navigator.geolocation) {
            this.speak('GPS tidak tersedia');
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        };

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                this.userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };

                // Perbarui tampilan jarak
                this.updateNavigationStatus();

                // Periksa untuk rerouting
                if (this.currentRoute && this.currentStep < this.currentRoute.steps.length) {
                    this.checkForRerouting();
                }

                // Periksa kedatangan
                this.checkForArrival();
            },
            (error) => {
                console.error('GPS error:', error);
                this.speak('Terjadi kesalahan pada GPS');
            },
            options
        );
    },

    /**
     * Periksa apakah pengguna perlu rerouting
     */
    checkForRerouting() {
        if (!this.currentRoute || this.currentStep >= this.currentRoute.steps.length) {
            return;
        }

        // Hitung jarak dari posisi saat ini ke rute yang dimaksud
        const currentStep = this.currentRoute.steps[this.currentStep];
        const distance = this.calculateDistance(
            this.userLocation,
            currentStep.location
        );

        // Jika terlalu jauh dari rute, hitung ulang
        if (distance > this.config.REROUTE_THRESHOLD) {
            console.log('User off route, recalculating...');
            this.recalculateRoute();
        }
    },

    /**
     * Menghitung ulang rute ketika pengguna keluar jalur
     */
    async recalculateRoute() {
        console.log('Recalculating route...');
        
        this.speak('Anda keluar jalur. Mencari rute baru');
        this.updateStatus('MENGHITUNG ULANG...', AppState.SEARCHING);

        // Hentikan pemantauan sementara
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
        }

        // Dapatkan rute baru
        try {
            const route = await this.getRouteFromOpenRouteService(
                this.userLocation,
                this.destination
            );

            if (route) {
                this.currentRoute = route;
                this.currentStep = 0;
                this.speak('Baik, di persimpangan depan, silakan ikuti instruksi yang diberikan');
                
                // Resume watching
                this.startWatchingPosition();
            } else {
                this.speak('Tidak dapat menemukan rute baru');
            }
        } catch (error) {
            console.error('Error recalculating route:', error);
            this.speak('Terjadi kesalahan saat menghitung ulang rute');
        }
    },

    /**
     * Periksa apakah pengguna telah tiba di tujuan
     */
    checkForArrival() {
        if (!this.currentRoute || !this.currentRoute.destination) {
            return;
        }

        const distance = this.calculateDistance(
            this.userLocation,
            this.currentRoute.destination
        );

        // Update distance display
        this.updateDistanceDisplay(distance);

        if (distance <= this.config.ARRIVAL_THRESHOLD) {
            this.handleArrival();
        } else if (this.currentStep < this.currentRoute.steps.length) {
            // Check for upcoming turn
            const nextStep = this.currentRoute.steps[this.currentStep];
            const distanceToNextTurn = this.calculateDistance(
                this.userLocation,
                nextStep.location
            );

            // Give advance warning
            if (distanceToNextTurn <= this.config.WARNING_DISTANCE && 
                !nextStep.warningGiven) {
                this.speak(`Bersiap belok ${nextStep.maneuver}`);
                nextStep.warningGiven = true;
            }

            // Give turn instruction when close
            if (distanceToNextTurn <= 5 && !nextStep.instructionGiven) {
                this.speak(`Sekarang, belok ${nextStep.maneuver}`);
                nextStep.instructionGiven = true;
                this.currentStep++;
                
                // Perbarui status
                setTimeout(() => {
                    this.giveCurrentInstruction();
                }, 3000);
            }
        }
    },

    /**
     * Berikan instruksi navigasi saat ini
     */
    giveCurrentInstruction() {
        if (!this.currentRoute || this.currentStep >= this.currentRoute.steps.length) {
            return;
        }

        const currentStep = this.currentRoute.steps[this.currentStep];
        if (currentStep && currentStep.instruction) {
            this.speak(currentStep.instruction);
            this.updateNextInstruction(currentStep.instruction);
        }
    },

    /**
     * Menangani kedatangan pengguna di tujuan
     */
    handleArrival() {
        console.log('Arrived at destination');
        
        // Stop watching position
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        this.speak(`Anda telah tiba di tujuan: ${this.destination}. Navigasi selesai.`);
        this.updateStatus('TIBA DI TUJUAN', AppState.IDLE);
        
        // Clear route
        this.currentRoute = null;
        this.currentStep = 0;
    },

    /**
     * Mendapatkan lokasi saat ini menggunakan Geolocation API
     */
    getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject('Geolocation not supported');
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    console.log('Current location:', this.userLocation);
                    resolve(this.userLocation);
                },
                (error) => {
                    console.error('Error getting location:', error);
                    this.speak('Tidak dapat mendapatkan lokasi');
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });
    },

    /**
     * Mendapatkan rute dari OpenRouteService API (Gratis)
     */
    async getRouteFromOpenRouteService(origin, destination) {
        // Coba geocode tujuan jika berupa string
        let destCoords = destination;
        
        // Jika tujuan berupa string, coba geocode
        if (typeof destination === 'string') {
            const geocoded = await this.geocodeAddress(destination);
            if (!geocoded) {
                return null;
            }
            destCoords = geocoded;
        }

        // OpenRouteService Directions API
        const apiKey = this.config.OPENROUTESERVICE_KEY;
        const url = `https://api.openrouteservice.org/v2/directions/foot-walking?api_key=${apiKey || ''}&coordinates=${origin.lng},${origin.lat}|${destCoords.lng},${destCoords.lat}`;

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
                const route = this.parseOpenRouteData(data);
                console.log('Route ditemukan:', route);
                return route;
            } else {
                console.error('Rute tidak ditemukan:', data);
                return null;
            }
        } catch (error) {
            console.error('Error fetching route:', error);
            return null;
        }
    },

    /**
     * Mengubah alamat menjadi koordinat menggunakan Nominatim (OpenStreetMap)
     */
    async geocodeAddress(address) {
        // Gunakan Nominatim OSM untuk geocoding gratis
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=id`;

        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'Sanavision Navigator'
                }
            });
            const data = await response.json();

            if (data && data.length > 0) {
                const result = data[0];
                return {
                    lat: parseFloat(result.lat),
                    lng: parseFloat(result.lon)
                };
            }
        } catch (error) {
            console.error('Geocoding error:', error);
        }

        return null;
    },

    /**
     * Mengurai data rute OpenRouteService menjadi format internal
     */
    parseOpenRouteData(data) {
        const route = data.routes[0];
        const summary = route.summary;
        const geometry = route.geometry;
        
        // Decode polyline geometry
        const coordinates = this.decodePolyline(geometry);
        
        // Buat steps sederhana dari waypoints
        const steps = coordinates.map((coord, index) => ({
            instruction: index === coordinates.length - 1 ? 'tiba di tujuan' : 'lurus',
            maneuver: 'continue',
            location: coord,
            distance: 50, // Approximate
            duration: 30, // Approximate
            warningGiven: false,
            instructionGiven: false
        }));

        // Set instruction untuk beberapa step awal
        if (steps.length > 0) {
            steps[0].instruction = 'mulai perjalanan';
        }

        // Ambil koordinat terakhir sebagai tujuan
        const destination = coordinates[coordinates.length - 1];

        return {
            distance: summary.distance, // dalam meter
            duration: summary.duration, // dalam detik
            steps: steps,
            destination: destination,
            geometry: coordinates // Untuk visualisasi peta
        };
    },

    /**
     * Decode polyline geometry dari OpenRouteService
     */
    decodePolyline(encoded, precision = 5) {
        const coordinates = [];
        let index = 0;
        const factor = Math.pow(10, precision);
        let previousLat = 0;
        let previousLng = 0;

        while (index < encoded.length) {
            let shift = 0;
            let byte = 0;
            let lat = 0;
            let lng = 0;

            let b = 0;
            do {
                b = encoded.charCodeAt(index++) - 63;
                lat |= (b & 0x1f) << shift;
                shift += 5;
            } while (b >= 0x20);

            const deltaLat = ((lat & 1) !== 0 ? ~(lat >> 1) : (lat >> 1));
            previousLat += deltaLat;

            shift = 0;
            b = 0;
            do {
                b = encoded.charCodeAt(index++) - 63;
                lng |= (b & 0x1f) << shift;
                shift += 5;
            } while (b >= 0x20);

            const deltaLng = ((lng & 1) !== 0 ? ~(lng >> 1) : (lng >> 1));
            previousLng += deltaLng;

            coordinates.push({
                lat: previousLat / factor,
                lng: previousLng / factor
            });
        }

        return coordinates;
    },

    /**
     * Menerjemahkan tipe manuver Mapbox menjadi instruksi Bahasa Indonesia
     */
    translateInstruction(maneuver, modifier) {
        const translations = {
            'turn': modifier === 'left' ? 'belok kiri' : modifier === 'right' ? 'belok kanan' : 'belok',
            'continue': 'lanjutkan lurus',
            'depart': 'mulai perjalanan',
            'arrive': 'tiba di tujuan',
            'merge': 'gabung ke lalu lintas',
            'on ramp': 'masuk ke jalan tol',
            'off ramp': 'keluar dari jalan tol',
            'fork': 'ambil cabang',
            'rotary': 'masuk bundaran',
            'roundabout': 'masuk bundaran',
            'new name': 'nama jalan berubah'
        };

        const instruction = translations[maneuver] || 'lurus';
        return instruction;
    },

    /**
     * Menghitung jarak antara dua koordinat (rumus Haversine)
     */
    calculateDistance(coord1, coord2) {
        const R = 6371e3; // Earth radius in meters
        const φ1 = coord1.lat * Math.PI / 180;
        const φ2 = coord2.lat * Math.PI / 180;
        const Δφ = (coord2.lat - coord1.lat) * Math.PI / 180;
        const Δλ = (coord2.lng - coord1.lng) * Math.PI / 180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        
        return R * c; // Distance in meters
    },

    /**
     * Membacakan teks menggunakan Web Speech Synthesis
     */
    speak(text) {
        if (!this.speechSynthesis) {
            console.error('Speech synthesis not available');
            return;
        }

        // Hentikan semua pembicaraan yang sedang berlangsung
        this.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = this.indonesianVoice;
        utterance.lang = this.config.LANGUAGE;
        utterance.rate = 1.0; // Normal speed
        utterance.pitch = 1.0; // Normal pitch
        utterance.volume = 1.0; // Maximum volume

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
        };

        this.speechSynthesis.speak(utterance);
        console.log('Speaking:', text);
    },

    /**
     * Memulai mendengarkan perintah suara
     */
    startListening() {
        if (!this.recognition) {
            console.error('Recognition not initialized');
            return;
        }

        if (!this.isListening) {
            try {
                this.recognition.start();
                this.updateStatus('MENDENGARKAN...', AppState.LISTENING);
            } catch (error) {
                console.error('Error starting recognition:', error);
            }
        }
    },

    /**
     * Menghentikan mendengarkan perintah suara
     */
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
        }
    },

    /**
     * Mengulangi instruksi terakhir
     */
    repeatInstruction() {
        this.giveCurrentInstruction();
    },

    /**
     * Meminta izin yang diperlukan dan tampilkan peta
     */
    async requestPermissionsAndShowMap() {
        this.speak('Selamat datang di Sanavision. Membutuhkan izin untuk mengakses mikrofon dan lokasi.');
        
        // Minta izin mikrofon
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            console.log('Microphone permission granted');
            this.speak('Izin mikrofon diberikan');
        } catch (error) {
            console.error('Microphone permission denied:', error);
            this.speak('Izin mikrofon dibutuhkan untuk menggunakan Sanavision');
            this.showError('Izin mikrofon diperlukan untuk menggunakan Sanavision');
        }

        // Minta izin lokasi dan tampilkan peta
        try {
            this.updateStatus('MENGAMBIL LOKASI...', AppState.PROCESSING);
            await this.getCurrentLocation();
            
            // Tampilkan peta dengan lokasi pengguna
            if (this.userLocation && this.map) {
                // Tampilkan peta
                const mapContainer = document.getElementById('map-container');
                if (mapContainer) {
                    mapContainer.setAttribute('aria-hidden', 'false');
                }
                
                // Update peta untuk menampilkan lokasi pengguna
                this.map.setView([this.userLocation.lat, this.userLocation.lng], 17);
                
                // Tambahkan marker lokasi pengguna
                L.marker([this.userLocation.lat, this.userLocation.lng], {
                    title: 'Lokasi Anda'
                }).addTo(this.map).bindPopup('<b>Lokasi Anda</b>').openPopup();
                
                // Trigger resize peta
                setTimeout(() => {
                    this.map.invalidateSize();
                }, 100);
                
                console.log('Location permission granted, map shown');
                this.speak('Sanavision siap digunakan. Katakan Sanavision diikuti perintah Anda.');
                this.updateStatus('SIAP', AppState.IDLE);
            }
        } catch (error) {
            console.error('Location permission error:', error);
            this.speak('Izin lokasi diperlukan untuk navigasi');
            this.updateStatus('ERROR', AppState.ERROR);
        }
    },

    /**
     * Setup event listener antarmuka pengguna
     */
    setupEventListeners() {
        const activateBtn = document.getElementById('activate-btn');
        
        activateBtn.addEventListener('click', () => {
            if (this.currentState === AppState.IDLE || this.currentState === AppState.LISTENING) {
                if (this.isListening) {
                    this.stopListening();
                    this.updateStatus('BERHENTI', AppState.IDLE);
                    activateBtn.textContent = 'AKTIFKAN';
                } else {
                    this.startListening();
                    this.speak('Sanavision siap. Katakan Sanavision diikuti perintah Anda.');
                    activateBtn.textContent = 'BERHENTI';
                }
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            if (event.key === ' ') {
                event.preventDefault();
                activateBtn.click();
            }
        });
    },

    /**
     * Memperbarui status UI
     */
    updateStatus(text, state) {
        const statusText = document.getElementById('status-text');
        if (statusText) {
            statusText.textContent = text;
            statusText.className = `status-${state.toLowerCase()}`;
        }

        this.currentState = state;

        // Perbarui ikon status
        const statusIcon = document.getElementById('status-icon');
        const icons = {
            [AppState.LISTENING]: '👂',
            [AppState.PROCESSING]: '⚙️',
            [AppState.NAVIGATING]: '🧭',
            [AppState.SEARCHING]: '🔍',
            [AppState.ERROR]: '⚠️',
            [AppState.IDLE]: '✓'
        };
        
        if (statusIcon) {
            statusIcon.textContent = icons[state] || '✓';
        }
    },

    /**
     * Memperbarui tampilan transkrip
     */
    updateTranscript(text) {
        const transcriptEl = document.getElementById('transcript');
        if (transcriptEl) {
            transcriptEl.textContent = text;
        }
    },

    /**
     * Menampilkan informasi rute
     */
    displayRouteInfo(route) {
        const routeInfo = document.getElementById('route-info');
        const routeSummary = document.getElementById('route-summary');
        
        if (routeInfo && routeSummary) {
            const duration = Math.round(route.duration / 60);
            const distance = (route.distance / 1000).toFixed(1);
            routeSummary.textContent = `Durasi: ${duration} menit • Jarak: ${distance} km`;
            routeInfo.setAttribute('aria-hidden', 'false');
        }
    },

    /**
     * Memperbarui tampilan instruksi selanjutnya
     */
    updateNextInstruction(instruction) {
        const nextInstruction = document.getElementById('next-instruction');
        if (nextInstruction) {
            nextInstruction.textContent = instruction;
        }
    },

    /**
     * Memperbarui tampilan status navigasi
     */
    updateNavigationStatus() {
        if (!this.currentRoute || this.currentStep >= this.currentRoute.steps.length) {
            return;
        }

        const currentStep = this.currentRoute.steps[this.currentStep];
        const distance = this.calculateDistance(this.userLocation, currentStep.location);

        this.updateDistanceDisplay(distance);
    },

    /**
     * Menampilkan peta untuk pengguna low vision
     */
    showMap() {
        const mapContainer = document.getElementById('map-container');
        if (mapContainer && this.map) {
            mapContainer.setAttribute('aria-hidden', 'false');
            
            // Trigger resize agar peta render dengan benar
            setTimeout(() => {
                this.map.invalidateSize();
                
                // Set center dan zoom jika ada rute
                if (this.currentRoute && this.userLocation) {
                    this.map.setView([this.userLocation.lat, this.userLocation.lng], 17);
                    
                    // Fit bounds jika ada geometry
                    if (this.currentRoute.geometry) {
                        const latlngs = this.currentRoute.geometry.map(coord => [coord.lat, coord.lng]);
                        this.map.fitBounds(latlngs);
                    }
                }
            }, 100);
        }
    },

    /**
     * Menampilkan rute di peta Leaflet
     */
    displayRouteOnMap() {
        if (!this.map || !this.currentRoute) {
            return;
        }

        // Hapus layer lama jika ada
        if (this.routeLayer) {
            this.map.removeLayer(this.routeLayer);
        }

        // Tambahkan polyline jika ada geometry
        if (this.currentRoute.geometry) {
            const latlngs = this.currentRoute.geometry.map(coord => [coord.lat, coord.lng]);
            
            this.routeLayer = L.polyline(latlngs, {
                color: '#00FF00',
                weight: 5,
                opacity: 0.8
            }).addTo(this.map);

            // Fit bounds
            this.map.fitBounds(this.routeLayer.getBounds());
        }

        // Tambahkan marker lokasi pengguna
        if (this.userLocation) {
            L.marker([this.userLocation.lat, this.userLocation.lng])
                .addTo(this.map)
                .bindPopup('Lokasi Anda');
        }

        // Tambahkan marker tujuan
        if (this.currentRoute.destination) {
            L.marker([this.currentRoute.destination.lat, this.currentRoute.destination.lng])
                .addTo(this.map)
                .bindPopup('Tujuan Anda');
        }
    },

    /**
     * Memperbarui tampilan jarak
     */
    updateDistanceDisplay(distance) {
        const distanceDisplay = document.getElementById('distance-display');
        const directionDisplay = document.getElementById('direction-display');

        if (distanceDisplay) {
            if (distance < 1000) {
                distanceDisplay.textContent = `${Math.round(distance)} meter`;
            } else {
                const km = (distance / 1000).toFixed(1);
                distanceDisplay.textContent = `${km} kilometer`;
            }
        }

        // Update direction (simplified - would need compass heading in real implementation)
        if (directionDisplay && this.currentRoute && this.currentStep < this.currentRoute.steps.length) {
            const currentStep = this.currentRoute.steps[this.currentStep];
            directionDisplay.textContent = currentStep.instruction || '';
        }
    },

    /**
     * Memperbarui seluruh antarmuka
     */
    updateUI() {
        // Tampilkan/sembunyikan info rute
        const routeInfo = document.getElementById('route-info');
        if (routeInfo) {
            if (this.currentRoute) {
                routeInfo.setAttribute('aria-hidden', 'false');
            } else {
                routeInfo.setAttribute('aria-hidden', 'true');
            }
        }
    },

    /**
     * Menampilkan pesan error
     */
    showError(message) {
        const errorOverlay = document.getElementById('error-overlay');
        const errorMessage = document.getElementById('error-message');
        const errorClose = document.getElementById('error-close');

        if (errorOverlay && errorMessage) {
            errorMessage.textContent = message;
            errorOverlay.setAttribute('aria-hidden', 'false');
        }

        if (errorClose) {
            errorClose.addEventListener('click', () => {
                if (errorOverlay) {
                    errorOverlay.setAttribute('aria-hidden', 'true');
                }
            });
        }
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Sanavision...');
    Sanavision.init();
});

// Tangani saat voice speech synthesis selesai dimuat
window.speechSynthesis.addEventListener('voiceschanged', () => {
    Sanavision.initSpeechSynthesis();
}, { once: true });

