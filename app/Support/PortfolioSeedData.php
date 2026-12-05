<?php

namespace App\Support;

class PortfolioSeedData
{
    /**
     * Verified portfolio projects provided by the owner.
     *
     * @return list<array<string, mixed>>
     */
    public static function projects(): array
    {
        return [
            [
                'id' => 1,
                'slug' => 'tk-tunas-mekar-pgri-kebumen',
                'title' => 'Sistem Informasi Manajemen & Profil Publik TK Tunas Mekar PGRI Kebumen',
                'category' => 'Sistem Informasi Sekolah',
                'summary' => 'Platform web terpadu untuk publikasi profil lembaga PAUD serta pengelolaan administrasi data siswa, guru, dan kegiatan sekolah.',
                'description' => 'Sistem informasi berbasis web yang menggabungkan halaman profil publik sekolah dengan panel manajemen internal bagi pengelola TK Tunas Mekar PGRI Kebumen untuk mendigitalisasi pendataan peserta didik dan arsip kegiatan.',
                'features' => [
                    'Halaman profil publik sekolah, visi-misi, dan informasi pendaftaran',
                    'Pengelolaan data siswa, rombongan belajar, dan data pendidik',
                    'Publikasi berita kegiatan serta pengumuman sekolah secara terstruktur',
                    'Hak akses terpisah antara pengunjung publik dan pengelola administrasi',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS'],
                'team_members' => null,
                'architecture_notes' => 'Menggunakan arsitektur MVC Laravel dengan pemisahan rute publik dan dashboard admin berbasis middleware autentikasi serta skema relasional MySQL.',
                'thumbnail_variant' => 'school-portal',
                'image_url' => null,
                'live_url' => null,
                'repo_url' => null,
                'year' => '2026',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'id' => 2,
                'slug' => 'sistem-monitoring-ukm',
                'title' => 'Sistem Monitoring UKM',
                'category' => 'Web Application',
                'summary' => 'Aplikasi pemantauan aktivitas, keanggotaan, dan progres program kerja Unit Kegiatan Mahasiswa secara terpusat.',
                'description' => 'Sistem monitoring untuk membantu pengurus dan pembina Unit Kegiatan Mahasiswa mencatat realisasi kegiatan, rekap kehadiran, serta memantau laporan perkembangan organisasi secara terstruktur.',
                'features' => [
                    'Pencatatan agenda kegiatan dan status realisasi program kerja',
                    'Rekapitulasi data anggota aktif dan riwayat partisipasi',
                    'Ringkasan progres per periode kepengurusan untuk evaluasi pembina',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'JavaScript'],
                'team_members' => null,
                'architecture_notes' => 'Dibangun dengan alur CRUD tervalidasi pada sisi server, relasi antar unit kegiatan dan laporan berkala, serta filter status kegiatan.',
                'thumbnail_variant' => 'monitoring-matrix',
                'image_url' => null,
                'live_url' => null,
                'repo_url' => null,
                'year' => '2026',
                'is_featured' => false,
                'sort_order' => 2,
            ],
            [
                'id' => 3,
                'slug' => 'keamanan-iot-esp32',
                'title' => 'Rancang Bangun Sistem Keamanan Kotak Amal Berbasis IoT dengan Integrasi Sensor Ultrasonik dan GPS Tracking Menggunakan Metode Prototype',
                'category' => 'Hardware & IoT',
                'summary' => 'Prototipe sistem keamanan kotak amal berbasis IoT menggunakan ESP32 dengan sensor ultrasonik HC-SR04, GPS Neo-6M, kunci solenoid ber-PIN, serta notifikasi dan kendali jarak jauh via Telegram Bot.',
                'description' => 'Sistem keamanan kotak amal berbasis Internet of Things yang dikembangkan menggunakan metode Prototype. Menggabungkan mikrokontroler ESP32 dengan sensor ultrasonik HC-SR04 untuk mendeteksi perpindahan atau pengangkatan mencurigakan (jarak >= 30 cm), modul GPS Neo-6M untuk melacak lokasi real-time, autentikasi keypad 4x4 dengan solenoid door lock 12V, serta pemantauan dan kendali jarak jauh melalui Telegram Bot.',
                'features' => [
                    'Deteksi pengangkatan atau perpindahan kotak amal secara real-time menggunakan sensor ultrasonik HC-SR04 (ambang >= 30 cm) dengan alarm buzzer 5V',
                    'Pelacakan koordinat lokasi real-time melalui modul GPS Neo-6M yang dikirim beserta tautan Google Maps ke Telegram',
                    'Kontrol akses fisik menggunakan Keypad 4x4, tampilan status LCD 16x2 I2C, dan Solenoid Door Lock 12V dengan penguncian otomatis setelah 5 detik',
                    'Kendali dan pemantauan jarak jauh melalui Telegram Bot (@smart_donation_box_bot) dengan perintah /status, /lokasi, /open, dan /lock serta konfigurasi WiFiManager',
                ],
                'tech_stack' => ['ESP32', 'HC-SR04', 'GPS Neo-6M', 'Telegram Bot', 'PlatformIO (C++)', 'WiFiManager'],
                'team_members' => [
                    ['name' => 'Asadila Haila Hamada', 'nim' => '230202801', 'role' => 'Ketua Kelompok, Perakitan Device & Backend'],
                    ['name' => 'Surya Subekti', 'nim' => '230202822', 'role' => 'Hardware, Backend, dan Laporan'],
                    ['name' => 'Sofyan Muzaki', 'nim' => '230202820', 'role' => 'Pembuatan Laporan dan Perancangan Device'],
                    ['name' => 'Ratna Rizka Maharani', 'nim' => '230202778', 'role' => 'PPT dan Bahan Laporan'],
                ],
                'architecture_notes' => 'Dirancang dengan metode Prototype menggunakan ESP32 DevKit V1 (firmware C++ di PlatformIO), integrasi sensor HC-SR04, GPS Neo-6M, Keypad 4x4, LCD 16x2 I2C, Relay Solenoid 12V, Buzzer 5V, Access Point WiFiManager (SMART DONATION BOX), serta integrasi Telegram Bot. Hasil pengujian fungsional mencatat 30 dari 35 skenario berhasil (85,71%).',
                'thumbnail_variant' => 'iot-node',
                'image_url' => '/images/projects/kotak-amal-iot-esp32.jpg',
                'live_url' => null,
                'repo_url' => 'https://github.com/Ayrus27/CAPSTONE_PROJECT_2026_KELOMPOK1',
                'year' => '2026',
                'is_featured' => false,
                'sort_order' => 3,
            ],
            [
                'id' => 4,
                'slug' => 'pos-angkringan-kringpos',
                'title' => 'Capstone Projek Perancangan Aplikasi Mobile Sistem Kasir / Pos Angkringan',
                'category' => 'Mobile Application',
                'summary' => 'Aplikasi kasir mobile (KringPos) untuk kemudahan transaksi, pencatatan menu, laporan keuangan harian, bulanan, dan tahunan, analisis produk terlaris, serta sinkronisasi data transaksi, laporan, dan stok secara real-time antar perangkat.',
                'description' => 'Aplikasi mobile sistem kasir/POS angkringan (KringPos) yang memberikan kemudahan dalam melakukan transaksi, pencatatan menu, laporan keuangan harian, bulanan, dan tahunan, hingga analisis produk terlaris. Keunggulan lainnya adalah kemampuan menyajikan data dan informasi secara real-time melalui koneksi internet, yang memungkinkan sinkronisasi data transaksi, laporan, dan stok antar perangkat secara otomatis. Dikembangkan sebagai Capstone Project Semester IV Program Studi Ilmu Komputer Universitas Putra Bangsa menggunakan metode Waterfall.',
                'features' => [
                    'Transaksi penjualan cepat dengan pembayaran Tunai dan QRIS serta cetak struk melalui printer thermal Bluetooth',
                    'Pencatatan menu, manajemen stok, input modal harian, serta pemisahan hak akses Owner dan Kasir',
                    'Sinkronisasi data transaksi, laporan, dan stok secara real-time antar perangkat melalui Firebase Realtime Database',
                    'Laporan keuangan harian, bulanan, dan tahunan lengkap dengan grafik performa, analisis produk terlaris, dan ekspor ke Excel',
                    'Rekomendasi menu berbasis Sistem Pendukung Keputusan metode SAW serta pengolahan foto profil real-time dengan Google ML Kit Face Detection',
                ],
                'tech_stack' => ['Flutter', 'Dart', 'Firebase Realtime Database', 'Cloudinary', 'Google ML Kit', 'SAW (SPK)'],
                'team_members' => [
                    ['name' => 'Hartanti', 'nim' => '230202727', 'role' => 'Analisis Sistem'],
                    ['name' => 'Siti Kharisah', 'nim' => '230202787', 'role' => 'Quality Assurance & Cyber Security'],
                    ['name' => 'Exca Mutiara Nabilla', 'nim' => '230202806', 'role' => 'UI/UX Designer'],
                    ['name' => 'Mohammad Nasrulloh', 'nim' => '230202815', 'role' => 'Programmer'],
                    ['name' => 'Surya Subekti', 'nim' => '230202822', 'role' => 'Database'],
                ],
                'architecture_notes' => 'Dibangun menggunakan Flutter (Dart) dengan metode Waterfall dalam kolaborasi 6 mata kuliah. Data transaksi, menu, dan stok disinkronkan secara otomatis via Firebase Realtime Database, foto menu dikelola di Cloudinary, analisis rekomendasi menu memakai metode SAW (Simple Additive Weighting), dan pengujian Black Box mencapai tingkat keberhasilan 95% (61 dari 64 skenario).',
                'thumbnail_variant' => 'mobile-pos',
                'image_url' => '/images/projects/kringpos-pos-angkringan.jpg',
                'live_url' => null,
                'repo_url' => 'https://github.com/Ayrus27/kringpos',
                'year' => '2025',
                'is_featured' => false,
                'sort_order' => 4,
            ],
        ];
    }

    /**
     * Verified certificates provided by the owner.
     *
     * @return list<array<string, mixed>>
     */
    public static function certificates(): array
    {
        return [
            [
                'id' => 1,
                'title' => 'WordPress Campus Connect : Certificate of Participation',
                'issuer' => 'WordPress Campus Connect, Universitas Putra Bangsa',
                'issued_at' => '2026-11-28',
                'credential_url' => '/certificates/wordpress-campus-connect-upb-2026.pdf',
                'image_url' => '/certificates/wordpress-campus-connect-upb-2026.png',
                'sort_order' => 1,
            ],
            [
                'id' => 2,
                'title' => 'Seminar G-CORE II Vol-2 : Ekosistem Gemini untuk Produktivitas Akademik',
                'issuer' => 'Google Student Ambassador & Komunitas IT UPB',
                'issued_at' => '2026-10-31',
                'credential_url' => '/certificates/seminar-gcore-gemini-2026.pdf',
                'image_url' => '/certificates/seminar-gcore-gemini-2026.jpg',
                'sort_order' => 2,
            ],
            [
                'id' => 3,
                'title' => 'Belajar Dasar AI : Sertifikat Kompetensi Kelulusan',
                'issuer' => 'Dicoding Indonesia (Google Cloud Partner)',
                'issued_at' => '2025-10-22',
                'credential_url' => 'https://www.dicoding.com/certificates/53XEKD60VXRN',
                'image_url' => '/certificates/dicoding-belajar-dasar-ai-2025.png',
                'sort_order' => 3,
            ],
            [
                'id' => 4,
                'title' => 'Juara Favorit Kategori Software : Capstone Project UPB 2025',
                'issuer' => 'Ilmu Komputer & Sains Data, Universitas Putra Bangsa',
                'issued_at' => null,
                'credential_url' => '/certificates/juara-favorit-capstone-upb-2025.pdf',
                'image_url' => '/certificates/juara-favorit-capstone-upb-2025.png',
                'sort_order' => 4,
            ],
        ];
    }

    /**
     * Verified achievements provided by the owner.
     *
     * @return list<array<string, mixed>>
     */
    public static function achievements(): array
    {
        return [
            [
                'id' => 1,
                'title' => 'Juara Favorit Kategori Software : Capstone Project UPB',
                'organizer' => 'Program Studi Ilmu Komputer & Sains Data, Universitas Putra Bangsa',
                'year' => '2025',
                'description' => 'Meraih predikat Juara Favorit Kategori Software dalam rangka Capstone Project Universitas Putra Bangsa Tahun 2025.',
                'credential_url' => '/certificates/juara-favorit-capstone-upb-2025.pdf',
                'image_url' => '/certificates/juara-favorit-capstone-upb-2025.png',
                'sort_order' => 1,
            ],
        ];
    }
}
