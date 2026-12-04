<?php

namespace Tests\Feature;

use App\Mail\ContactMessageReceived;
use App\Models\Comment;
use Database\Seeders\PortfolioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_portfolio_shell_with_seeded_projects(): void
    {
        $this->seed(PortfolioSeeder::class);

        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<html lang="id"', false);
        $response->assertSee('AyrusDev | Surya Subekti : Portfolio');
        $response->assertSee('Surya Subekti');
        $response->assertSee('TK Tunas Mekar PGRI Kebumen');
        $response->assertDontSee('Sistem Sarpras UPB');
        $response->assertDontSee('—');
    }

    public function test_portfolio_api_returns_seeded_projects_and_real_counts(): void
    {
        $this->seed(PortfolioSeeder::class);

        $response = $this->getJson('/api/portfolio');

        $response->assertOk()
            ->assertJsonPath('brand', 'AyrusDev')
            ->assertJsonPath('owner.name', 'Surya Subekti')
            ->assertJsonPath('owner.avatar_url', '/images/surya-profile.jpg')
            ->assertJsonPath('stats.projects_count', 3)
            ->assertJsonPath('stats.certificates_count', 0)
            ->assertJsonPath('stats.achievements_count', 0)
            ->assertJsonCount(3, 'projects')
            ->assertJsonMissing(['slug' => 'sistem-sarpras-upb']);

        $this->assertFileExists(public_path('images/surya-profile.jpg'));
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

        $this->assertDatabaseHas('contact_messages', [
            'name' => 'Recruiter Testing',
            'email' => 'recruiter@example.com',
        ]);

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

        $latest = Comment::query()->latest('id')->first();
        $this->assertNotNull($latest?->avatar_path);
        Storage::disk('public')->assertExists($latest->avatar_path);

        $badFileResponse = $this->post('/api/comments', [
            'author_name' => 'Penguji',
            'body' => 'Mencoba unggah berkas non gambar.',
            'avatar' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ], ['Accept' => 'application/json']);

        $badFileResponse->assertStatus(422)
            ->assertJsonValidationErrors(['avatar']);

        for ($i = 1; $i <= 10; $i++) {
            Comment::query()->create([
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
        $first = Comment::query()->create([
            'author_name' => 'Lama',
            'body' => 'Komentar sebelum stream dimulai.',
            'is_visible' => true,
        ]);

        $second = Comment::query()->create([
            'author_name' => 'Baru',
            'body' => 'Komentar baru yang harus masuk stream.',
            'is_visible' => true,
        ]);

        $response = $this->get('/api/comments/stream', [
            'Last-Event-ID' => (string) $first->id,
        ]);

        $response->assertOk();
        $this->assertStringContainsString('text/event-stream', (string) $response->headers->get('Content-Type'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('event: comment', $content);
        $this->assertStringContainsString("id: {$second->id}", $content);
        $this->assertStringContainsString('Komentar baru yang harus masuk stream.', $content);
        $this->assertStringNotContainsString('Komentar sebelum stream dimulai.', $content);
        $this->assertStringContainsString('event: heartbeat', $content);
    }
}
