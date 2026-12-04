<?php

namespace Database\Seeders;

use App\Models\Project;
use Illuminate\Database\Seeder;

class PortfolioSeeder extends Seeder
{
    /**
     * Seed initial verified projects defined in the PRD.
     * Certificates, achievements, and comments remain empty until real entries exist.
     */
    public function run(): void
    {
        $projects = [
            [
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
                'architecture_notes' => 'Menggunakan arsitektur MVC Laravel dengan pemisahan rute publik dan dashboard admin berbasis middleware autentikasi serta skema relasional MySQL.',
                'thumbnail_variant' => 'school-portal',
                'live_url' => null,
                'repo_url' => null,
                'year' => '2026',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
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
                'architecture_notes' => 'Dibangun dengan alur CRUD tervalidasi pada sisi server, relasi antar unit kegiatan dan laporan berkala, serta filter status kegiatan.',
                'thumbnail_variant' => 'monitoring-matrix',
                'live_url' => null,
                'repo_url' => null,
                'year' => '2026',
                'is_featured' => false,
                'sort_order' => 2,
            ],
            [
                'slug' => 'sistem-sarpras-upb',
                'title' => 'Sistem Sarpras UPB',
                'category' => 'Sistem Inventaris Kampus',
                'summary' => 'Sistem pengelolaan sarana dan prasarana Universitas Putra Bangsa untuk pendataan aset, peminjaman ruang, dan pelaporan kondisi.',
                'description' => 'Aplikasi internal manajemen sarana dan prasarana yang mempermudah pencatatan inventaris kampus, pengajuan peminjaman fasilitas, serta pelacakan status pemeliharaan aset di lingkungan Universitas Putra Bangsa.',
                'features' => [
                    'Katalog inventaris barang dan ruangan dengan status ketersediaan',
                    'Alur pengajuan serta persetujuan peminjaman sarana dan prasarana',
                    'Pelaporan kerusakan aset dan riwayat tindak lanjut perbaikan',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS'],
                'architecture_notes' => 'Berbasis transaksi database untuk menjaga konsistensi status peminjaman barang dan mencegah jadwal penggunaan ruang yang bertabrakan.',
                'thumbnail_variant' => 'asset-ledger',
                'live_url' => null,
                'repo_url' => null,
                'year' => '2026',
                'is_featured' => false,
                'sort_order' => 3,
            ],
            [
                'slug' => 'keamanan-iot-esp32',
                'title' => 'Prototipe Keamanan IoT berbasis ESP32',
                'category' => 'Hardware & IoT',
                'summary' => 'Sistem pemantauan dan peringatan keamanan berbasis mikrokontroler ESP32 dengan kontrol serta notifikasi jarak jauh melalui Blynk.',
                'description' => 'Prototipe perangkat keamanan Internet of Things yang menghubungkan modul sensor ke mikrokontroler ESP32 untuk mendeteksi pemicu di area pantauan dan mengirimkan status langsung ke dashboard kendali.',
                'features' => [
                    'Pembacaan sensor real-time oleh mikrokontroler ESP32 melalui Wi-Fi',
                    'Pengiriman status peringatan dan log kejadian ke platform Blynk',
                    'Mekanisme pengaktifan serta penonaktifan mode siaga dari jarak jauh',
                ],
                'tech_stack' => ['ESP32', 'Blynk', 'C++', 'IoT'],
                'architecture_notes' => 'Firmware ESP32 membaca sinyal digital sensor secara non-blocking dengan jeda koneksi ulang otomatis ketika jaringan Wi-Fi terputus.',
                'thumbnail_variant' => 'iot-node',
                'live_url' => null,
                'repo_url' => null,
                'year' => '2026',
                'is_featured' => false,
                'sort_order' => 4,
            ],
        ];

        foreach ($projects as $project) {
            Project::query()->updateOrCreate(
                ['slug' => $project['slug']],
                $project,
            );
        }
    }
}
