<?php

namespace Tests\Feature;

use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use GuzzleHttp\Psr7\Uri;
use Kreait\Firebase\Database;
use Kreait\Firebase\Database\ApiClient;
use Kreait\Firebase\Database\UrlBuilder;
use Kreait\Firebase\Exception\DatabaseApiExceptionConverter;
use Kreait\Firebase\Http\ErrorResponseParser;
use Tests\TestCase;

class FirebasePortfolioTest extends TestCase
{
    /**
     * Bind a real Database instance backed by Guzzle MockHandler to inspect HTTP calls without hitting the network.
     *
     * @param list<Response> $responses
     * @param array<int, array<string, mixed>> $history
     */
    private function bindMockedFirebaseDatabase(array $responses, array &$history): void
    {
        $mock = new MockHandler($responses);
        $stack = HandlerStack::create($mock);
        $stack->push(Middleware::history($history));

        $databaseUrl = 'https://portfolio-da88f-default-rtdb.firebaseio.com';
        $apiClient = new ApiClient(
            new Client(['handler' => $stack]),
            UrlBuilder::create($databaseUrl),
            new DatabaseApiExceptionConverter(new ErrorResponseParser()),
        );

        $this->app->instance('firebase.database', new Database(new Uri($databaseUrl), $apiClient));
    }

    public function test_firebase_projects_index_returns_projects_from_projects_node(): void
    {
        $sampleProjects = [
            'kringpos' => [
                'slug' => 'kringpos',
                'title' => 'Aplikasi Mobile POS Angkringan',
                'category' => 'Mobile Application',
                'summary' => 'Sistem kasir mobile dengan sinkronisasi real-time Firebase.',
                'year' => '2025',
            ],
        ];

        $encoded = json_encode($sampleProjects, JSON_THROW_ON_ERROR);
        $history = [];
        $this->bindMockedFirebaseDatabase([
            new Response(200, ['Content-Type' => 'application/json'], $encoded),
            new Response(200, ['Content-Type' => 'application/json'], $encoded),
        ], $history);

        $webResponse = $this->get('/firebase/projects');
        $webResponse->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('node', 'projects')
            ->assertJsonPath('count', 1)
            ->assertJsonPath('data.0.slug', 'kringpos');

        $apiResponse = $this->getJson('/api/firebase/projects');
        $apiResponse->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('node', 'projects')
            ->assertJsonPath('count', 1)
            ->assertJsonPath('data.0.title', 'Aplikasi Mobile POS Angkringan');

        $this->assertCount(2, $history);
        $this->assertSame('GET', $history[0]['request']->getMethod());
        $this->assertSame('/projects', $history[0]['request']->getUri()->getPath());
    }

    public function test_firebase_projects_store_validates_and_writes_to_projects_node(): void
    {
        $invalidResponse = $this->postJson('/api/firebase/projects', [
            'title' => 'AB',
            'category' => '',
            'summary' => 'Pendek',
        ]);

        $invalidResponse->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'category', 'summary']);

        $history = [];
        $this->bindMockedFirebaseDatabase([
            new Response(200, ['Content-Type' => 'application/json'], '{"ok":true}'),
        ], $history);

        $validResponse = $this->postJson('/api/firebase/projects', [
            'slug' => 'proyek-uji-firebase',
            'title' => 'Proyek Uji Firebase',
            'category' => 'Web Application',
            'summary' => 'Uji coba penyimpanan proyek ke Firebase Realtime Database.',
            'year' => '2026',
            'tech_stack' => ['Laravel', 'Firebase'],
            'repo_url' => 'https://github.com/Ayrus27/portfolio',
        ]);

        $validResponse->assertCreated()
            ->assertJsonPath('status', 'created')
            ->assertJsonPath('node', 'projects/proyek-uji-firebase')
            ->assertJsonPath('key', 'proyek-uji-firebase')
            ->assertJsonPath('data.title', 'Proyek Uji Firebase');

        $this->assertCount(1, $history);
        $this->assertSame('PUT', $history[0]['request']->getMethod());
        $this->assertSame('/projects/proyek-uji-firebase', $history[0]['request']->getUri()->getPath());

        $sentBody = json_decode((string) $history[0]['request']->getBody(), true, 512, JSON_THROW_ON_ERROR);
        $this->assertSame('proyek-uji-firebase', $sentBody['slug']);
        $this->assertSame(['Laravel', 'Firebase'], $sentBody['tech_stack']);
    }
}
