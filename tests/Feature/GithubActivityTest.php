<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\Support\InMemoryFirebaseDatabase;
use Tests\TestCase;

class GithubActivityTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
        InMemoryFirebaseDatabase::bind($this->app);
        config(['ayrusdev.github.username' => 'Ayrus27']);
        config(['ayrusdev.github.token' => null]);
        config(['ayrusdev.github.cache_ttl' => 1800]);
    }

    public function test_github_api_returns_live_contributions_and_byte_weighted_languages_without_token(): void
    {
        $contribHtml = <<<'HTML'
        <div>
          <h2 id="js-contribution-activity-description">14 contributions in the last year</h2>
          <table>
            <tbody>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-06" data-level="0" id="day-1206"></td>
                <td class="ContributionCalendar-day" data-date="2026-11-29" data-level="1" id="day-1129"></td>
              </tr>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-11-30" data-level="2" id="day-1130"></td>
              </tr>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-01" data-level="4" id="day-1201"></td>
              </tr>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-02" data-level="1" id="day-1202"></td>
              </tr>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-03" data-level="0" id="day-1203"></td>
              </tr>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-04" data-level="3" id="day-1204"></td>
              </tr>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-05" data-level="2" id="day-1205"></td>
              </tr>
            </tbody>
          </table>
          <tool-tip for="day-1129">1 contribution on November 29.</tool-tip>
          <tool-tip for="day-1130">2 contributions on November 30.</tool-tip>
          <tool-tip for="day-1201">5 contributions on December 1.</tool-tip>
          <tool-tip for="day-1202">1 contribution on December 2.</tool-tip>
          <tool-tip for="day-1203">No contributions on December 3.</tool-tip>
          <tool-tip for="day-1204">3 contributions on December 4.</tool-tip>
          <tool-tip for="day-1205">2 contributions on December 5.</tool-tip>
          <tool-tip for="day-1206">No contributions on December 6.</tool-tip>
        </div>
        HTML;

        Http::fake([
            'https://api.github.com/users/Ayrus27' => Http::response([
                'login' => 'Ayrus27',
                'name' => 'Surya Subekti',
                'avatar_url' => 'https://avatars.githubusercontent.com/u/1?v=4',
                'html_url' => 'https://github.com/Ayrus27',
                'public_repos' => 8,
                'followers' => 4,
                'following' => 5,
            ], 200),
            'https://api.github.com/users/Ayrus27/repos*' => Http::response([
                [
                    'name' => 'portfolio',
                    'html_url' => 'https://github.com/Ayrus27/portfolio',
                    'description' => 'Web portofolio Laravel dan React.',
                    'language' => 'PHP',
                    'stargazers_count' => 3,
                    'forks_count' => 1,
                    'fork' => false,
                    'pushed_at' => '2026-12-05T10:00:00Z',
                ],
                [
                    'name' => 'kringpos',
                    'html_url' => 'https://github.com/Ayrus27/kringpos',
                    'description' => 'Aplikasi mobile POS Angkringan.',
                    'language' => 'Dart',
                    'stargazers_count' => 2,
                    'forks_count' => 0,
                    'fork' => false,
                    'pushed_at' => '2026-12-02T08:00:00Z',
                ],
                [
                    'name' => 'forked-template',
                    'html_url' => 'https://github.com/Ayrus27/forked-template',
                    'description' => 'Forked sample',
                    'language' => 'Python',
                    'stargazers_count' => 99,
                    'forks_count' => 10,
                    'fork' => true,
                    'pushed_at' => '2026-12-01T00:00:00Z',
                ],
            ], 200, ['X-RateLimit-Remaining' => '55']),
            'https://api.github.com/repos/Ayrus27/portfolio/languages' => Http::response([
                'PHP' => 60000,
                'JavaScript' => 40000,
            ], 200),
            'https://api.github.com/repos/Ayrus27/kringpos/languages' => Http::response([
                'Dart' => 50000,
                'PHP' => 50000,
            ], 200),
            'https://github.com/users/Ayrus27/contributions' => Http::response($contribHtml, 200),
        ]);

        $response = $this->getJson('/api/github');

        $response->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('source', 'rest')
            ->assertJsonPath('stale', false)
            ->assertJsonPath('username', 'Ayrus27')
            ->assertJsonPath('profile.public_repos', 8)
            ->assertJsonPath('profile.total_stars', 5)
            ->assertJsonPath('languages_metric', 'bytes')
            ->assertJsonPath('languages_needs_client_fallback', false)
            ->assertJsonPath('languages.0.name', 'PHP')
            ->assertJsonPath('languages.0.percentage', 55)
            ->assertJsonPath('languages.0.color', '#4F5D95')
            ->assertJsonPath('languages.1.name', 'Dart')
            ->assertJsonPath('languages.1.percentage', 25)
            ->assertJsonPath('languages.2.name', 'JavaScript')
            ->assertJsonPath('languages.2.percentage', 20)
            ->assertJsonPath('contributions.total', 14)
            ->assertJsonPath('contributions.active_days', 6)
            ->assertJsonPath('contributions.longest_streak', 4)
            ->assertJsonPath('contributions.current_streak', 2)
            ->assertJsonPath('contributions.busiest_day.date', '2026-12-01')
            ->assertJsonPath('contributions.busiest_day.count', 5)
            ->assertJsonPath('contributions.weeks.0.0.date', '2026-11-29')
            ->assertJsonPath('contributions.weeks.1.0.date', '2026-12-06')
            ->assertJsonCount(2, 'recent_repos')
            ->assertJsonPath('recent_repos.0.name', 'portfolio');

        $cacheControl = (string) $response->headers->get('Cache-Control');
        $this->assertStringContainsString('s-maxage=1800', $cacheControl);
    }

    public function test_github_api_uses_graphql_when_token_is_configured(): void
    {
        config(['ayrusdev.github.token' => 'ghp_test_token_123']);

        Http::fake([
            'https://api.github.com/graphql' => Http::response([
                'data' => [
                    'user' => [
                        'login' => 'Ayrus27',
                        'name' => 'Surya Subekti',
                        'avatarUrl' => 'https://avatars.githubusercontent.com/u/1?v=4',
                        'url' => 'https://github.com/Ayrus27',
                        'followers' => ['totalCount' => 6],
                        'following' => ['totalCount' => 4],
                        'repositories' => [
                            'totalCount' => 5,
                            'nodes' => [
                                [
                                    'name' => 'portfolio',
                                    'url' => 'https://github.com/Ayrus27/portfolio',
                                    'description' => 'Portofolio Laravel & Firebase.',
                                    'stargazerCount' => 4,
                                    'forkCount' => 1,
                                    'pushedAt' => '2026-12-06T01:00:00Z',
                                    'primaryLanguage' => ['name' => 'PHP', 'color' => '#4F5D95'],
                                    'languages' => [
                                        'edges' => [
                                            ['size' => 80000, 'node' => ['name' => 'PHP', 'color' => '#4F5D95']],
                                            ['size' => 20000, 'node' => ['name' => 'JavaScript', 'color' => '#F1E05A']],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                        'contributionsCollection' => [
                            'contributionCalendar' => [
                                'totalContributions' => 7,
                                'weeks' => [
                                    [
                                        'contributionDays' => [
                                            ['date' => '2026-12-01', 'contributionCount' => 3, 'contributionLevel' => 'SECOND_QUARTILE'],
                                            ['date' => '2026-12-02', 'contributionCount' => 4, 'contributionLevel' => 'FOURTH_QUARTILE'],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->getJson('/api/github');

        $response->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('source', 'graphql')
            ->assertJsonPath('languages_metric', 'bytes')
            ->assertJsonPath('languages.0.name', 'PHP')
            ->assertJsonPath('languages.0.percentage', 80)
            ->assertJsonPath('profile.total_stars', 4)
            ->assertJsonPath('contributions.total', 7)
            ->assertJsonPath('contributions.weeks.0.0', null)
            ->assertJsonPath('contributions.weeks.0.1', null)
            ->assertJsonPath('contributions.weeks.0.2.date', '2026-12-01');
    }

    public function test_github_api_handles_rest_rate_limit_gracefully_with_client_fallback_flag(): void
    {
        $contribHtml = <<<'HTML'
        <div>
          <h2 id="js-contribution-activity-description">3 contributions in the last year</h2>
          <table>
            <tbody>
              <tr>
                <td class="ContributionCalendar-day" data-date="2026-12-05" data-level="2" id="day-1205"></td>
              </tr>
            </tbody>
          </table>
          <tool-tip for="day-1205">3 contributions on December 5.</tool-tip>
        </div>
        HTML;

        Http::fake([
            'https://api.github.com/*' => Http::response(['message' => 'API rate limit exceeded'], 403),
            'https://github.com/users/Ayrus27/contributions' => Http::response($contribHtml, 200),
        ]);

        $response = $this->getJson('/api/github');

        $response->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('languages_needs_client_fallback', true)
            ->assertJsonPath('contributions.total', 3);

        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
    }

    public function test_vercel_entrypoint_normalizes_script_name_to_preserve_api_prefix(): void
    {
        $entrypoint = file_get_contents(base_path('api/index.php'));
        $this->assertIsString($entrypoint);
        $this->assertStringContainsString("\$_SERVER['SCRIPT_NAME'] = '/index.php'", $entrypoint);
        $this->assertStringContainsString("\$_SERVER['PHP_SELF'] = '/index.php'", $entrypoint);

        foreach (['/api/github', '/api/comments', '/api/comments/stream'] as $uri) {
            $request = \Illuminate\Http\Request::create($uri, 'GET', [], [], [], [
                'SCRIPT_NAME' => '/index.php',
                'PHP_SELF' => '/index.php',
                'SCRIPT_FILENAME' => public_path('index.php'),
                'REQUEST_URI' => $uri,
            ]);

            $this->assertSame('', $request->getBaseUrl());
            $this->assertSame($uri, $request->getPathInfo());
        }
    }
}
