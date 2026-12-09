<?php

namespace Tests\Feature;

use App\Mail\ContactMessageReceived;
use App\Services\FirebasePortfolioRepository;
use App\Support\PortfolioSeedData;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\Support\InMemoryFirebaseDatabase;
use Tests\TestCase;

class PortfolioTest extends TestCase
{
    private InMemoryFirebaseDatabase $firebase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->firebase = InMemoryFirebaseDatabase::bind($this->app);
    }

    private function seedFirebaseCatalog(): void
    {
        $this->app->make(FirebasePortfolioRepository::class)->seedCatalog(
            PortfolioSeedData::projects(),
            PortfolioSeedData::certificates(),
            PortfolioSeedData::achievements(),
        );
    }

    public function test_home_page_renders_portfolio_shell_with_seeded_projects(): void
    {
        $this->seedFirebaseCatalog();

        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<html lang="id"', false);
        $response->assertSee('AyrusDev | Surya Subekti : Portfolio');
        $response->assertSee('Surya Subekti');
        $response->assertSee('Junior Web Developer');
        $response->assertSee('TK Tunas Mekar PGRI Kebumen');
        $response->assertSee('Rancang Bangun Sistem Keamanan Kotak Amal Berbasis IoT dengan Integrasi Sensor Ultrasonik dan GPS Tracking Menggunakan Metode Prototype');
        $response->assertSee('Capstone Projek Perancangan Aplikasi Mobile Sistem Kasir');
        $response->assertSee('Konversi Nilai Siswa Terintegrasi Excel (NilaiSiswa)');
        $response->assertSee('Ayrus Catering : Website Marketplace Pemesanan Catering Berbasis WordPress');
        $response->assertDontSee('Prototipe Keamanan IoT berbasis ESP32');
        $response->assertDontSee('Sistem Sarpras UPB');
        $response->assertDontSee('Full-Stack Web Developer');
        $response->assertDontSee('0813-2833-7252');
        $response->assertDontSee('081328337252');
        $response->assertDontSee('6281328337252');
        $response->assertDontSee('—');
    }

    public function test_portfolio_api_returns_seeded_projects_and_real_counts(): void
    {
        $this->seedFirebaseCatalog();

        $response = $this->getJson('/api/portfolio');

        $response->assertOk()
            ->assertJsonPath('brand', 'AyrusDev')
            ->assertJsonPath('logo_url', '/images/ayrus-logo.png')
            ->assertJsonPath('logo_mark_url', '/images/ayrus-mark.png')
            ->assertJsonPath('owner.name', 'Surya Subekti')
            ->assertJsonPath('owner.role', 'Junior Web Developer & Mahasiswa S1 Ilmu Komputer')
            ->assertJsonPath('owner.avatar_url', '/images/surya-profile.jpg')
            ->assertJsonPath('owner.university_logo_url', '/images/logo-upb.jpg')
            ->assertJsonPath('social.whatsapp.handle', 'Chat Langsung')
            ->assertJsonPath('social.whatsapp.url', '/whatsapp')
            ->assertJsonMissingPath('social.whatsapp.number')
            ->assertJsonCount(2, 'education')
            ->assertJsonPath('education.0.institution', 'Universitas Putra Bangsa')
            ->assertJsonPath('education.0.logo_url', '/images/logo-upb.jpg')
            ->assertJsonPath('education.1.institution', 'SMK N 1 Gombong')
            ->assertJsonPath('education.1.degree', 'Teknik Komputer dan Jaringan')
            ->assertJsonPath('education.1.logo_url', '/images/logo-smkn1-gombong.jpg')
            ->assertJsonCount(1, 'experience')
            ->assertJsonPath('experience.0.role', 'Internship Universitas Putra Bangsa')
            ->assertJsonPath('experience.0.organization', 'Universitas Putra Bangsa, Fakultas Sains dan Teknologi, dan LP3M')
            ->assertJsonPath('experience.0.logo_url', '/images/logo-upb.jpg')
            ->assertJsonPath('stats.projects_count', 6)
            ->assertJsonPath('stats.certificates_count', 4)
            ->assertJsonPath('stats.achievements_count', 1)
            ->assertJsonCount(6, 'projects')
            ->assertJsonPath('projects.2.title', 'Rancang Bangun Sistem Keamanan Kotak Amal Berbasis IoT dengan Integrasi Sensor Ultrasonik dan GPS Tracking Menggunakan Metode Prototype')
            ->assertJsonPath('projects.2.repo_url', 'https://github.com/Ayrus27/CAPSTONE_PROJECT_2026_KELOMPOK1')
            ->assertJsonPath('projects.2.image_url', '/images/projects/kotak-amal-iot-esp32.jpg')
            ->assertJsonCount(4, 'projects.2.team_members')
            ->assertJsonPath('projects.2.team_members.0.name', 'Asadila Haila Hamada')
            ->assertJsonPath('projects.2.team_members.1.name', 'Surya Subekti')
            ->assertJsonPath('projects.2.team_members.1.nim', '230202822')
            ->assertJsonPath('projects.3.slug', 'pos-angkringan-kringpos')
            ->assertJsonPath('projects.3.title', 'Capstone Projek Perancangan Aplikasi Mobile Sistem Kasir / Pos Angkringan')
            ->assertJsonPath('projects.3.category', 'Mobile Application')
            ->assertJsonPath('projects.3.repo_url', 'https://github.com/Ayrus27/kringpos')
            ->assertJsonPath('projects.3.image_url', '/images/projects/kringpos-pos-angkringan.jpg')
            ->assertJsonPath('projects.3.year', '2025')
            ->assertJsonCount(5, 'projects.3.team_members')
            ->assertJsonPath('projects.3.team_members.0.name', 'Hartanti')
            ->assertJsonPath('projects.3.team_members.4.name', 'Surya Subekti')
            ->assertJsonPath('projects.3.team_members.4.nim', '230202822')
            ->assertJsonPath('projects.3.team_members.4.role', 'Database')
            ->assertJsonPath('projects.4.slug', 'kalkulator-nilai-siswa')
            ->assertJsonPath('projects.4.title', 'Sistem Pencatatan & Konversi Nilai Siswa Terintegrasi Excel (NilaiSiswa)')
            ->assertJsonPath('projects.4.category', 'Web Application')
            ->assertJsonPath('projects.4.live_url', 'https://kalkulator-nilai-lac.vercel.app')
            ->assertJsonPath('projects.4.repo_url', 'https://github.com/Ayrus27/kalkulator-nilai')
            ->assertJsonPath('projects.4.year', '2026')
            ->assertJsonPath('projects.5.slug', 'ayrus-catering-wordpress')
            ->assertJsonPath('projects.5.title', 'Ayrus Catering : Website Marketplace Pemesanan Catering Berbasis WordPress')
            ->assertJsonPath('projects.5.category', 'WordPress & E-Commerce')
            ->assertJsonPath('projects.5.live_url', 'https://ayruscatering.blog/')
            ->assertJsonPath('projects.5.repo_url', null)
            ->assertJsonPath('projects.5.year', '2026')
            ->assertJsonCount(4, 'certificates')
            ->assertJsonCount(1, 'achievements')
            ->assertJsonPath('achievements.0.image_url', '/certificates/juara-favorit-capstone-upb-2025.png')
            ->assertJsonPath('achievements.0.credential_url', '/certificates/juara-favorit-capstone-upb-2025.pdf')
            ->assertJsonPath('certificates.2.credential_url', 'https://www.dicoding.com/certificates/53XEKD60VXRN')
            ->assertJsonMissing(['slug' => 'sistem-sarpras-upb']);

        $this->assertFileExists(public_path('favicon.png'));
        $this->assertFileExists(public_path('images/ayrus-logo.png'));
        $this->assertFileExists(public_path('images/ayrus-mark.png'));
        $this->assertFileExists(public_path('images/surya-profile.jpg'));
        $this->assertFileExists(public_path('images/logo-upb.jpg'));
        $this->assertFileExists(public_path('images/logo-smkn1-gombong.jpg'));
        $this->assertFileExists(public_path('images/projects/kotak-amal-iot-esp32.jpg'));
        $this->assertFileExists(public_path('images/projects/kringpos-pos-angkringan.jpg'));
        $this->assertFileExists(public_path('certificates/wordpress-campus-connect-upb-2026.png'));
        $this->assertFileExists(public_path('certificates/seminar-gcore-gemini-2026.jpg'));
        $this->assertFileExists(public_path('certificates/dicoding-belajar-dasar-ai-2025.png'));
        $this->assertFileExists(public_path('certificates/juara-favorit-capstone-upb-2025.png'));

        $content = (string) $response->getContent();
        $this->assertStringNotContainsString('0813-2833-7252', $content);
        $this->assertStringNotContainsString('081328337252', $content);
        $this->assertStringNotContainsString('6281328337252', $content);
    }

    public function test_whatsapp_redirect_route_forwards_to_wa_me(): void
    {
        $defaultResponse = $this->get('/whatsapp');
        $defaultResponse->assertRedirect();
        $this->assertStringStartsWith(
            'https://wa.me/6281328337252?text=',
            (string) $defaultResponse->headers->get('Location'),
        );

        $customResponse = $this->get('/whatsapp?text=' . urlencode('Halo Surya'));
        $customResponse->assertRedirect('https://wa.me/6281328337252?text=Halo%20Surya');
    }

    public function test_contact_form_validates_and_persists_message_with_mail(): void
    {
        Mail::fake();

        $invalid = $this->postJson('/api/contact', [
            'name' => 'A',
            'email' => 'not-an-email',
            'message' => 'Pendek',
        ]);

        $invalid->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'message']);

        $honeypot = $this->postJson('/api/contact', [
            'name' => 'Bot Tester',
            'email' => 'bot@example.com',
            'message' => 'Pesan otomatis yang seharusnya tertolak honeypot.',
            'website' => 'https://spam.example',
        ]);

        $honeypot->assertStatus(422)
            ->assertJsonValidationErrors(['website']);

        $valid = $this->postJson('/api/contact', [
            'name' => 'Recruiter Testing',
            'email' => 'recruiter@example.com',
            'message' => 'Halo Surya, kami tertarik berdiskusi mengenai proyek aplikasi web.',
        ]);

        $valid->assertCreated()
            ->assertJsonPath('data.name', 'Recruiter Testing');

        $saved = $this->firebase->get('contact_messages/m_1');
        $this->assertIsArray($saved);
        $this->assertSame('Recruiter Testing', $saved['name'] ?? null);
        $this->assertSame('recruiter@example.com', $saved['email'] ?? null);

        Mail::assertSent(ContactMessageReceived::class);
    }

    public function test_comments_can_be_posted_sanitized_uploaded_and_paginated(): void
    {
        Storage::fake('public');

        $plainResponse = $this->postJson('/api/comments', [
            'author_name' => '<b>Budi</b>',
            'body' => '<script>alert(1)</script>Karya yang rapi dan informatif.',
        ]);

        $plainResponse->assertCreated()
            ->assertJsonPath('data.author_name', 'Budi')
            ->assertJsonPath('data.body', 'alert(1)Karya yang rapi dan informatif.')
            ->assertJsonPath('data.is_owner', false)
            ->assertJsonPath('total', 1);

        $imageFile = UploadedFile::fake()->image('avatar.png', 200, 200);
        $avatarResponse = $this->post('/api/comments', [
            'author_name' => 'Citra',
            'body' => 'Selamat atas peluncuran portofolionya.',
            'avatar' => $imageFile,
        ], ['Accept' => 'application/json']);

        $avatarResponse->assertCreated()
            ->assertJsonPath('total', 2);

        $latest = $this->firebase->get('comments/c_2');
        $this->assertNotNull($latest['avatar_path'] ?? null);
        Storage::disk('public')->assertExists($latest['avatar_path']);

        $badFileResponse = $this->post('/api/comments', [
            'author_name' => 'Penguji',
            'body' => 'Mencoba unggah berkas non gambar.',
            'avatar' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ], ['Accept' => 'application/json']);

        $badFileResponse->assertStatus(422)
            ->assertJsonValidationErrors(['avatar']);

        $repository = $this->app->make(FirebasePortfolioRepository::class);
        for ($i = 1; $i <= 10; $i++) {
            $repository->createComment([
                'author_name' => "Pengunjung {$i}",
                'body' => "Komentar uji ke-{$i} untuk memeriksa paginasi.",
                'is_visible' => true,
            ]);
        }

        $pageOne = $this->getJson('/api/comments');
        $pageOne->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('total', 12)
            ->assertJsonPath('has_more', true)
            ->assertJsonPath('next_page', 2);

        $pageTwo = $this->getJson('/api/comments?page=2');
        $pageTwo->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('has_more', false);
    }

    public function test_comment_stream_returns_sse_events_and_respects_last_event_id(): void
    {
        $repository = $this->app->make(FirebasePortfolioRepository::class);

        $first = $repository->createComment([
            'author_name' => 'Lama',
            'body' => 'Komentar sebelum stream dimulai.',
            'is_visible' => true,
        ]);

        $second = $repository->createComment([
            'author_name' => 'Baru',
            'body' => 'Komentar baru yang harus masuk stream.',
            'is_visible' => true,
        ]);

        $firstId = (int) $first['comment']['id'];
        $secondId = (int) $second['comment']['id'];

        $response = $this->get('/api/comments/stream', [
            'Last-Event-ID' => (string) $firstId,
        ]);

        $response->assertOk();
        $this->assertStringContainsString('text/event-stream', (string) $response->headers->get('Content-Type'));
        $this->assertFalse($response->headers->has('Connection'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('event: comment', $content);
        $this->assertStringContainsString("id: {$secondId}", $content);
        $this->assertStringContainsString('Komentar baru yang harus masuk stream.', $content);
        $this->assertStringNotContainsString('Komentar sebelum stream dimulai.', $content);
        $this->assertStringContainsString('event: heartbeat', $content);
    }
}
