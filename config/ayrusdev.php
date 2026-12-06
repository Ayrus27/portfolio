<?php

return [
    'brand' => 'AyrusDev',
    'logo_url' => '/images/ayrus-logo.png',
    'logo_mark_url' => '/images/ayrus-mark.png',
    'owner' => [
        'name' => 'Surya Subekti',
        'initials' => 'SS',
        'role' => 'Junior Web Developer & Mahasiswa S1 Ilmu Komputer',
        'university' => 'Universitas Putra Bangsa',
        'program' => 'S1 Ilmu Komputer',
        'tagline' => 'Mahasiswa S1 Ilmu Komputer yang sedang mendalami pengembangan web Laravel, desain UI/UX, pengelolaan WordPress, dan proyek IoT ESP32.',
        'bio' => 'Saya adalah mahasiswa aktif S1 Ilmu Komputer di Universitas Putra Bangsa yang sedang memulai perjalanan sebagai Junior Web Developer. Saat ini saya aktif belajar dan mempraktikkan pembuatan web menggunakan Laravel, desain antarmuka UI/UX, pengelolaan situs WordPress, pengelolaan database, serta mengerjakan proyek IoT berbasis ESP32 melalui tugas kuliah, proyek tim, dan pengalaman kampus.',
        'avatar_url' => env('AYRUSDEV_AVATAR_URL', '/images/surya-profile.jpg'),
        'university_logo_url' => env('AYRUSDEV_UPB_LOGO_URL', '/images/logo-upb.jpg'),
        'location' => 'Indonesia',
    ],

    'seo' => [
        'title' => 'AyrusDev | Surya Subekti : Portfolio',
        'description' => 'Portofolio Surya Subekti (AyrusDev), Junior Web Developer dan Mahasiswa S1 Ilmu Komputer Universitas Putra Bangsa. Berisi kumpulan proyek kuliah, pengembangan web Laravel, desain UI/UX, WordPress, dan IoT ESP32.',
    ],

    'social' => [
        'github' => [
            'label' => 'GitHub',
            'handle' => '@Ayrus27',
            'url' => 'https://github.com/Ayrus27',
        ],
        'whatsapp' => [
            'label' => 'WhatsApp',
            'handle' => 'Chat Langsung',
            'url' => '/whatsapp',
            'chat_url' => '/whatsapp',
        ],
        'instagram' => [
            'label' => 'Instagram',
            'handle' => env('AYRUSDEV_INSTAGRAM_HANDLE'),
            'url' => env('AYRUSDEV_INSTAGRAM_URL'),
        ],
        'linkedin' => [
            'label' => 'LinkedIn',
            'handle' => env('AYRUSDEV_LINKEDIN_HANDLE'),
            'url' => env('AYRUSDEV_LINKEDIN_URL'),
        ],
    ],

    'github' => [
        'username' => env('AYRUSDEV_GITHUB_USERNAME', 'Ayrus27'),
        'token' => env('GITHUB_TOKEN'),
        'cache_ttl' => (int) env('AYRUSDEV_GITHUB_CACHE_TTL', 1800),
    ],

    'spotify' => [
        'title' => 'A little music. A lot of ideas.',
        'subtitle' => 'Playlist pengiring saat menulis kode dan merancang sistem.',
        'embed_url' => env('AYRUSDEV_SPOTIFY_EMBED_URL'),
    ],

    'contact' => [
        'recipient_email' => env('AYRUSDEV_CONTACT_EMAIL', env('MAIL_FROM_ADDRESS', 'hello@ayrusdev.my.id')),
        'whatsapp_number' => env('AYRUSDEV_WHATSAPP_NUMBER', '6281328337252'),
    ],

    'education' => [
        [
            'institution' => 'Universitas Putra Bangsa',
            'short_code' => 'UPB',
            'degree' => 'S1 Ilmu Komputer',
            'period' => 'Mahasiswa Aktif',
            'logo_url' => env('AYRUSDEV_UPB_LOGO_URL', '/images/logo-upb.jpg'),
            'summary' => 'Mempelajari rekayasa perangkat lunak, struktur data, sistem informasi, jaringan komputer, dan pengembangan web modern.',
        ],
        [
            'institution' => 'SMK N 1 Gombong',
            'short_code' => 'SMK',
            'degree' => 'Teknik Komputer dan Jaringan',
            'period' => 'Pendidikan Menengah Kejuruan',
            'logo_url' => env('AYRUSDEV_SMK_LOGO_URL', '/images/logo-smkn1-gombong.jpg'),
            'summary' => 'Mempelajari administrasi jaringan komputer, instalasi perangkat keras, konfigurasi server, dan dasar pemrograman.',
        ],
    ],

    'experience' => [
        [
            'organization' => 'Fakultas Sains & Teknologi, Universitas Putra Bangsa',
            'short_code' => 'FST UPB',
            'role' => 'Web Content & Pengelola Situs WordPress',
            'period' => 'Pengalaman Kampus',
            'logo_url' => env('AYRUSDEV_UPB_LOGO_URL', '/images/logo-upb.jpg'),
            'summary' => 'Mengelola situs WordPress resmi FST Universitas Putra Bangsa, pembaruan konten digital akademik, serta keteraturan struktur informasi publik.',
        ],
        [
            'organization' => 'Universitas Putra Bangsa',
            'short_code' => 'MAGANG',
            'role' => 'Proyek Magang Profesional',
            'period' => 'Pengalaman Proyek',
            'logo_url' => env('AYRUSDEV_UPB_LOGO_URL', '/images/logo-upb.jpg'),
            'summary' => 'Membangun dan mendigitalisasi alur operasional melalui pengembangan sistem informasi serta kolaborasi teknis berbasis kebutuhan instansi.',
        ],
    ],

    'tech_stack' => [
        [
            'category' => 'Frontend & 3D',
            'description' => 'Antarmuka reaktif, tipografi terukur, dan visual 3D yang ringan di browser.',
            'items' => [
                ['name' => 'React', 'role' => 'UI Component Architecture'],
                ['name' => 'Vite', 'role' => 'Frontend Build Tooling'],
                ['name' => 'Tailwind CSS', 'role' => 'Utility & Token Styling'],
                ['name' => 'Three.js', 'role' => 'Interactive WebGL Scene'],
            ],
        ],
        [
            'category' => 'Backend & Database',
            'description' => 'API terstruktur, validasi server-side, autentikasi, dan pemodelan relasional.',
            'items' => [
                ['name' => 'Laravel', 'role' => 'Full-Stack PHP Framework'],
                ['name' => 'PHP', 'role' => 'Server-Side Logic'],
                ['name' => 'MySQL', 'role' => 'Relational Database'],
                ['name' => 'WordPress', 'role' => 'CMS Management'],
            ],
        ],
        [
            'category' => 'Design & Workflow',
            'description' => 'Perancangan antarmuka sebelum kode dan kolaborasi terstruktur.',
            'items' => [
                ['name' => 'Figma', 'role' => 'Interface & Prototype Design'],
                ['name' => 'Git / GitHub', 'role' => 'Version Control & Collaboration'],
                ['name' => 'Trello', 'role' => 'Task & Sprint Tracking'],
            ],
        ],
        [
            'category' => 'Hardware / IoT',
            'description' => 'Integrasi sensor fisik, mikrokontroler, dan pemantauan perangkat.',
            'items' => [
                ['name' => 'ESP32', 'role' => 'Wi-Fi / BLE Microcontroller'],
                ['name' => 'Blynk', 'role' => 'IoT Telemetry & Control'],
            ],
        ],
    ],
];
