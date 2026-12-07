<?php

namespace Tests\Feature;

use App\Support\FirebaseCredentialsResolver;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Request;
use GuzzleHttp\Psr7\Response;
use GuzzleHttp\Psr7\Uri;
use Kreait\Firebase\Contract\Database as DatabaseContract;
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

        $database = new Database(new Uri($databaseUrl), $apiClient);
        $this->app->instance(DatabaseContract::class, $database);
        $this->app->instance('firebase.database', $database);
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

    public function test_firebase_credentials_resolver_supports_base64_raw_json_and_missing_path(): void
    {
        $sampleJson = json_encode([
            'type' => 'service_account',
            'project_id' => 'portfolio-da88f',
            'private_key_id' => '??????',
            'private_key' => "-----BEGIN PRIVATE KEY-----\nTESTKEY\n-----END PRIVATE KEY-----\n",
            'client_email' => 'firebase-adminsdk@portfolio-da88f.iam.gserviceaccount.com',
            'auth_uri' => 'https://accounts.google.com/o/oauth2/auth',
        ], JSON_THROW_ON_ERROR);

        $encodedWithSlash = base64_encode($sampleJson);
        $this->assertStringContainsString('/', $encodedWithSlash);

        $fromBase64 = FirebaseCredentialsResolver::parseValue($encodedWithSlash);
        $this->assertIsArray($fromBase64);
        $this->assertSame('portfolio-da88f', $fromBase64['project_id'] ?? null);
        $this->assertStringContainsString("\nTESTKEY\n", $fromBase64['private_key'] ?? '');

        $wrappedBase64 = chunk_split($encodedWithSlash, 64, "\n");
        $fromWrappedBase64 = FirebaseCredentialsResolver::parseValue($wrappedBase64);
        $this->assertIsArray($fromWrappedBase64);
        $this->assertSame('portfolio-da88f', $fromWrappedBase64['project_id'] ?? null);
        $this->assertStringContainsString("\nTESTKEY\n", $fromWrappedBase64['private_key'] ?? '');

        $fromQuotedJson = FirebaseCredentialsResolver::parseValue("  '" . $sampleJson . "'  ");
        $this->assertIsArray($fromQuotedJson);
        $this->assertSame('service_account', $fromQuotedJson['type'] ?? null);

        $missingPath = FirebaseCredentialsResolver::parseValue('storage/app/non-existent-credentials.json');
        $this->assertNull($missingPath);
    }

    public function test_home_page_falls_back_gracefully_when_firebase_throws(): void
    {
        $history = [];
        $request = new Request('GET', 'https://portfolio-da88f-default-rtdb.firebaseio.com/projects');
        $this->bindMockedFirebaseDatabase([
            new ConnectException('Simulated network failure', $request),
            new ConnectException('Simulated network failure', $request),
            new ConnectException('Simulated network failure', $request),
            new ConnectException('Simulated network failure', $request),
        ], $history);

        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('TK Tunas Mekar PGRI Kebumen');
    }
}
