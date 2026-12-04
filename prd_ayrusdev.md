# Product Requirements Document (PRD): AyrusDev Personal Portfolio Website

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | AyrusDev — Website Portofolio Interaktif & 3D |
| **Pemilik Produk** | Surya Subekti (`AyrusDev`) |
| **Referensi Konsep** | `https://alfari.my.id` |
| **Domain Target** | `https://ayrusdev.my.id` *(atau custom domain pilihan)* |
| **Tipe Produk** | Web Application (Single-Page Interactive Portfolio + Realtime Guestbook) |
| **Status Dokumen** | Draft PRD v1.0 |
| **Target Platform** | Web (Desktop & Mobile Browser modern dengan dukungan WebGL) |

---

## 1. Latar Belakang & Tujuan Produk

### Ringkasan Produk
AyrusDev adalah platform portofolio personal berbasis web untuk menampilkan karya pengembangan aplikasi web full-stack, eksplorasi antarmuka (UI/UX), integrasi IoT, serta eksperimen visual 3D yang bersih dan modern. Mengadopsi struktur interaktif dari referensi `alfari.my.id`, situs ini menekankan estetika visual yang rapi, realistis, dan profesional, dilengkapi integrasi musik Spotify, formulir kontak langsung, serta kolom komentar publik realtime.

### Tujuan Utama (Product Goals)
*   **Personal Branding Profesional:** Memposisikan **AyrusDev** sebagai developer modern yang menggabungkan presisi kode, arsitektur sistem terstruktur, dan antarmuka interaktif yang bersih tanpa efek visual berlebihan.
*   **Showcase Karya Terstruktur:** Menyajikan proyek web, sistem informasi, prototipe IoT, sertifikat, pencapaian, dan tech stack dalam satu antarmuka yang mudah dipindai.
*   **Konversi & Kolaborasi:** Memudahkan perekrut, klien, atau rekan proyek untuk mengevaluasi portofolio dan menghubungi pemilik secara langsung.
*   **Keterlibatan Pengunjung:** Menghadirkan interaksi komunitas dua arah melalui kolom komentar realtime dan kurasi playlist personal.

### Target Pengguna (User Personas)
*   **Recruiter / HRD / Klien Potensial:** Ingin menilai kompetensi teknis, latar belakang akademik, pengalaman proyek nyata, serta menghubungi pemilik untuk peluang kerja atau freelance.
*   **Sesama Developer, Dosen, & Mahasiswa IT:** Mengunjungi situs untuk melihat studi kasus sistem yang pernah dibangun, inspirasi desain antarmuka, tech stack, serta meninggalkan umpan balik di kolom komentar.

### Metrik Keberhasilan (KPI)
*   **Engagement:** Rata-rata durasi kunjungan minimal 1,5 menit dengan interaksi perpindahan tab portofolio minimal 50% dari total sesi.
*   **Konversi Kontak:** Jumlah pesan valid yang terkirim melalui formulir *Hubungi Saya* atau klik menuju repositori GitHub (`@Ayrus27`).
*   **Performa Teknis:** Waktu muat awal (*Largest Contentful Paint*) kurang dari 2,5 detik pada koneksi 4G dengan stabilitas frame rate minimal 30–60 FPS saat merender elemen 3D.
*   **Kualitas Interaksi:** Rasio komentar spam terjaga kurang dari 5% dari total komentar masuk.

---

## 2. Arsitektur Informasi & Alur Navigasi

Situs dirancang dengan pola **Single-Page Application (SPA)** berbasis *section* vertikal dengan navigasi *smooth-scroll anchor*, dilengkapi modal atau halaman detail khusus untuk setiap proyek.

1.  **Header Global:** Brand (`AyrusDev.`) + Navigasi (`Home`, `About`, `Portfolio`, `Contact`) + CTA (`Hubungi Saya`).
2.  **Hero Section:** Pengenalan utama, elemen visual/3D interaktif yang bersih, sorotan keahlian utama (`Full-Stack & Interactive Web`), serta tombol aksi cepat (`Lihat Projek`, `Hubungi Saya`, `Find me`).
3.  **About Me Section:** Biografi singkat Surya Subekti, riwayat **Education** (S1 Ilmu Komputer — Universitas Putra Bangsa), **Experience** (Pengelolaan Web WordPress & Konten Digital FST UPB, Proyek Magang Profesional UPB), dan **Statistik Ringkas** (Projects, Certificates, Awards).
4.  **Lifestyle / Spotify Section:** Widget *"Daily Rotation di Spotify"* untuk menampilkan sisi personal saat ngoding.
5.  **Portfolio Showcase:** Navigasi 4 tab (`Projects`, `Certificates`, `Achievements`, `Tech Stack`) dengan kartu proyek dan tampilan *Details*.
6.  **Contact & Community Section:** Formulir pesan langsung, tautan sosial (`GitHub`, `Instagram`, `LinkedIn`/`TikTok`), dan panel **Komentar Publik Realtime**.
7.  **Footer:** Deskripsi singkat `AyrusDev`, navigasi ulang, tautan sosial, hak cipta (`© 2026 AyrusDev`), dan tombol `Kembali ke Atas`.

---

## 3. Kebutuhan Fungsional (Functional Requirements)

### FR-01: Navigasi Global & Footer
*   **Navbar Sticky:** Tetap menempel di bagian atas saat pengguna menggulir halaman dengan indikator otomatis pada *section* aktif.
*   **Menu Navigasi:** Memuat brand `AyrusDev.`, tautan `Home`, `About`, `Portfolio`, `Contact`, serta tombol CTA `Hubungi Saya` (berubah menjadi *drawer/hamburger menu* pada layar mobile).
*   **Footer & Back-to-Top:** Menampilkan tagline `AyrusDev`, tautan navigasi (Beranda, Tentang Saya, Portofolio, Kontak), hak cipta `© 2026 AyrusDev. All rights reserved.`, serta tombol `Kembali ke Atas` dengan transisi halus.

### FR-02: Hero Section Interaktif
*   **Identitas & Copywriting:** Menampilkan sapaan *"Welcome to AyrusDev"*, label teknologi inti (misalnya *Laravel, React, Vite, Three.js*), dan paragraf perkenalan mengenai pengembangan web modern yang fungsional, responsif, dan terstruktur.
*   **Elemen Visual/3D:** Menampilkan objek 3D interaktif dengan desain minimalis dan pencahayaan realistis yang merespons kursor atau *scroll* tanpa mengganggu keterbacaan tipografi.
*   **Call-to-Action (CTA):**
    *   `Lihat Projek`: Mengarahkan otomatis ke bagian Portfolio.
    *   `Hubungi Saya`: Mengarahkan otomatis ke bagian Contact.
    *   `Find me`: Ikon tautan cepat menuju GitHub dan media sosial.

### FR-03: Profil, Pendidikan, Pengalaman & Metrik
*   **Profil Personal:** Menampilkan nama lengkap (*Surya Subekti*), peran (*Full-Stack Web Developer & CS Student*), ringkasan keahlian (pengembangan aplikasi web, perancangan sistem, UI/UX, dan integrasi web modern), serta tombol aksi (`Lihat Projek`, `Hubungi Saya`).
*   **Daftar Pendidikan (Education):** Kartu berisi logo institusi, nama kampus/sekolah, program studi, dan rentang tahun (contoh: *Universitas Putra Bangsa — S1 Ilmu Komputer*).
*   **Daftar Pengalaman (Experience):** Kartu berisi logo instansi, nama organisasi, peran, dan deskripsi singkat (contoh: *Web Content & Pengelola Situs WordPress FST Universitas Putra Bangsa*; *Proyek Magang Profesional Universitas Putra Bangsa*).
*   **Kartu Statistik (Counter):** Menampilkan penghitung angka dinamis untuk total **Projects** (*Karya yang dibuat*), **Certificates** (*Skill yang divalidasi*), dan **Awards** (*Pencapaian diraih*).

### FR-04: Integrasi Musik (Spotify Daily Rotation)
*   **Tampilan Section:** Judul tematik (*"A little music. A lot of ideas."*) dengan deskripsi singkat mengenai playlist pendamping saat membangun kode.
*   **Embed / Widget Spotify:** Menampilkan pratinjau playlist Spotify milik pemilik sehingga pengunjung dapat melihat daftar lagu dan memutar pratinjau audio langsung dari halaman.

### FR-05: Portfolio Showcase (Multi-Tab)
Pengguna dapat berpindah kategori tanpa memuat ulang halaman melalui 4 tab utama:

| Tab | Komponen Tampilan | Perilaku & Interaksi |
| :--- | :--- | :--- |
| **Projects** | Grid kartu berisi *thumbnail* bersih, judul proyek, ringkasan singkat, tag teknologi, dan tombol `Details`. | Klik `Details` membuka halaman atau modal detail (latar belakang, fitur utama, arsitektur/tech stack, tautan live demo & GitHub). Daftar proyek awal: *Sistem Informasi Manajemen & Profil Publik TK Tunas Mekar PGRI Kebumen*, *Sistem Monitoring UKM*, *Sistem Sarpras UPB*, dan *Prototipe Keamanan IoT berbasis ESP32*. |
| **Certificates** | Grid kartu sertifikat kompetensi & pelatihan. | Klik kartu membuka pratinjau ukuran penuh (*lightbox*) lengkap dengan nama penerbit, tanggal, dan tautan verifikasi kredensial. |
| **Achievements** | Daftar/kartu pencapaian akademik, kompetisi, atau kontribusi organisasi/proyek. | Menampilkan detail pencapaian, penyelenggara, dan tahun perolehan. |
| **Tech Stack** | Grid ikon dan nama teknologi terkelompok. | Menampilkan kategori keahlian: **Frontend & 3D** (React, Vite, Tailwind CSS, Three.js), **Backend & Database** (Laravel, PHP, MySQL, WordPress), **Design & Workflow** (Figma, Git/GitHub, Trello), dan **Hardware/IoT** (ESP32, Blynk). |

### FR-06: Formulir Kontak & Tautan Sosial
*   **Formulir "Hubungi Saya":**
    *   Input wajib: **Nama**, **Email** (validasi format email), dan **Pesan**.
    *   Tombol `Kirim Pesan` dengan indikator *loading* serta notifikasi sukses/gagal yang informatif.
*   **Panel "FIND ME":** Tautan eksternal (`target="_blank" rel="noopener noreferrer"`) menuju:
    *   GitHub (`@Ayrus27`)
    *   Instagram (`@[username_instagram]`)
    *   LinkedIn / TikTok (`@[username_lainnya]`)

### FR-07: Sistem Komentar Publik Realtime (Guestbook)
*   **Penghitung Total:** Menampilkan jumlah komentar aktif secara otomatis (misalnya `Komentar (0)` dan bertambah secara realtime).
*   **Formulir Input Komentar:**
    *   Input wajib: **Nama** dan **Komentar**.
    *   Input opsional: **Foto Profil** dengan validasi format gambar (JPG, PNG, WebP), batas ukuran **maksimal 5 MB**, dan pratinjau sebelum dikirim.
    *   Tombol `Kirim Komentar` yang langsung menampilkan komentar baru di daftar tanpa *refresh*.
*   **Daftar & Paginasi Komentar:**
    *   Menampilkan avatar (atau avatar inisial default jika tidak mengunggah foto), nama pengirim, waktu relatif (*"Baru saja"*, *"2 hari lalu"*), dan isi komentar.
    *   Tombol `Lihat komentar lainnya` (*load more*) untuk memuat komentar lama secara bertahap.
*   **Penanganan Status Koneksi Realtime:**
    *   Menampilkan indikator status bila kanal realtime terputus (*"Koneksi realtime komentar terputus. Mencoba menghubungkan ulang..."*) disertai tombol muat ulang manual (*retry*) dan mekanisme rekoneksi otomatis.

---

## 4. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | Spesifikasi & Target |
| :--- | :--- |
| **Performa & Optimasi 3D** | Aset Three.js wajib menggunakan *lazy loading*, pembatasan *device pixel ratio* (maksimal 2), kompresi model (Draco/GLB), serta *fallback* visual ringan pada perangkat mobile atau GPU kelas bawah agar bebas *lag*. Target stabilitas 30–60 FPS. |
| **Keamanan & Anti-Spam** | Sanitasi seluruh input pengguna untuk mencegah XSS pada komentar dan formulir kontak. Validasi MIME-type dan ukuran file maksimal 5 MB di sisi klien dan server. Penerapan *rate limiting*, validasi panjang teks minimal, serta *invisible CAPTCHA* (seperti Cloudflare Turnstile) untuk menekan komentar spam. |
| **Reliabilitas Realtime** | Menerapkan *exponential backoff auto-reconnect* pada saluran WebSocket/Realtime dan tetap mengambil data awal via REST API agar daftar komentar tetap tampil meskipun koneksi realtime sedang terputus. |
| **Responsivitas & Aksesibilitas** | Layout responsif penuh dari Mobile (360px) hingga Desktop (1440px+). Mendukung navigasi keyboard, teks alternatif (`alt`) pada setiap gambar, rasio kontras standar WCAG 2.1 AA, dan preferensi `prefers-reduced-motion`. |
| **SEO & Metadata** | Meta title (`AyrusDev \| Surya Subekti — Portfolio`), meta description, Open Graph tags, canonical URL, dan favicon khusus `AyrusDev` agar pratinjau tautan tampil rapi saat dibagikan. |

---

## 5. Rekomendasi Arsitektur Teknis

Tersedia dua opsi implementasi backend yang dapat dipilih sesuai preferensi pengelolaan server:

*   **Frontend (Wajib):** React + Vite + Tailwind CSS + Three.js (`@react-three/fiber` / `@react-three/drei`) + Framer Motion untuk transisi antarmuka yang halus dan *cleanup* memori WebGL saat komponen keluar dari *viewport*.
*   **Opsi Backend A (BaaS — Paling Cepat & Ringan):** **Supabase** untuk database PostgreSQL (proyek, sertifikat, komentar), *Realtime Subscriptions* komentar, dan Object Storage untuk avatar (dengan kompresi otomatis di sisi klien).
*   **Opsi Backend B (Custom Full-Stack — Fleksibilitas Penuh):** **Laravel + MySQL** sebagai REST API & Admin Dashboard (CMS), dipadukan dengan **Laravel Reverb / Pusher** untuk komentar realtime serta penyimpanan lokal/S3 untuk unggahan avatar.
*   **Integrasi Pihak Ketiga:** Resend / EmailJS / SMTP Laravel untuk notifikasi pesan formulir kontak ke email pemilik, serta Spotify Embed API untuk bagian musik.

---

## 6. Prioritas Pengembangan & Roadmap

| Prioritas | Fitur / Ruang Lingkup | Keterangan |
| :--- | :--- | :--- |
| **Must-Have (Fase 1 — MVP Launch)** | Brand `AyrusDev`, Hero Interaktif, About (Pendidikan & Pengalaman), Portfolio 4-Tab + Modal Detail Proyek, Form Kontak, Komentar Realtime + Upload Avatar, Spotify Embed, Footer. | Versi rilis pertama yang siap dipublikasikan dan dibagikan ke perekrut/klien. |
| **Should-Have (Fase 2 — Optimasi & Proteksi)** | Mode hemat performa untuk objek 3D di perangkat mobile, anti-spam komentar (*rate limiting* & Turnstile), auto-reconnect realtime, kompresi otomatis foto profil sebelum unggah. | Menjaga stabilitas performa halaman dan kebersihan kolom komentar publik. |
| **Could-Have (Fase 3 — CMS & Ekspansi)** | Dashboard Admin untuk CRUD proyek/sertifikat dan moderasi komentar, fitur balas komentar dengan lencana **`AyrusDev Owner`**, serta toggle bahasa **ID / EN**. | Mempermudah pembaruan konten portofolio secara berkala tanpa mengubah kode sumber. |

---

## 7. Risiko & Strategi Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| **Beban rendering 3D & animasi tinggi** | Halaman terasa patah-patah (*lag*) dan menguras baterai pada perangkat mobile. | Gunakan *Intersection Observer* untuk menjeda render WebGL saat di luar layar, turunkan resolusi canvas di mobile, dan terapkan desain 3D yang bersih dengan jumlah poligon rendah. |
| **Spam & komentar tidak relevan** | Mengganggu pengalaman pengunjung dan menurunkan kredibilitas portofolio profesional. | Terapkan *rate limit* per IP, batas karakter minimal, proteksi bot (Cloudflare Turnstile), dan kontrol hapus/sembunyikan komentar untuk admin. |
| **Penyalahgunaan unggah foto profil (5 MB)** | Kuota penyimpanan cepat penuh atau potensi file tidak aman. | Batasi hanya format gambar valid (JPG/PNG/WebP), lakukan kompresi otomatis di browser sebelum unggah (target di bawah 300 KB), dan verifikasi tipe file di server. |
| **Koneksi realtime terputus** | Pengunjung melihat pesan error dan komentar baru tidak muncul otomatis. | Muat daftar komentar awal lewat query HTTP standar sehingga konten tetap tampil normal, lalu jalankan mekanisme rekoneksi otomatis di latar belakang. |