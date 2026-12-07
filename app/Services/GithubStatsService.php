<?php

namespace App\Services;

use Carbon\Carbon;
use DOMDocument;
use DOMElement;
use DOMXPath;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Kreait\Firebase\Contract\Database;
use Throwable;

class GithubStatsService
{
    /**
     * Official GitHub Linguist hex colors for common languages.
     *
     * @var array<string, string>
     */
    private const LANGUAGE_COLORS = [
        'PHP' => '#4F5D95',
        'Blade' => '#F7523F',
        'JavaScript' => '#F1E05A',
        'TypeScript' => '#3178C6',
        'HTML' => '#E34C26',
        'CSS' => '#563D7C',
        'SCSS' => '#C6538C',
        'C++' => '#F34B7D',
        'C' => '#555555',
        'Python' => '#3572A5',
        'Dart' => '#00B4AB',
        'Java' => '#B07219',
        'Kotlin' => '#A97BFF',
        'Vue' => '#41B883',
        'Shell' => '#89E051',
        'SQL' => '#E38C00',
        'Go' => '#00ADD8',
        'Rust' => '#DEA584',
        'Ruby' => '#701516',
        'Dockerfile' => '#384D54',
    ];

    /**
     * @return array<string, mixed>
     */
    public function getActivity(?string $username = null, bool $forceRefresh = false): array
    {
        $resolved = $this->sanitizeUsername($username);
        $ttl = max(300, (int) config('ayrusdev.github.cache_ttl', 1800));
        $cacheKey = "github_activity:{$resolved}";

        $laravelCached = Cache::get($cacheKey);
        if ($this->isValidSnapshot($laravelCached)) {
            if (! $forceRefresh) {
                return $laravelCached;
            }

            if (! app()->runningUnitTests() && $this->isWithinCooldown($laravelCached, 60)) {
                return $laravelCached;
            }
        }

        $firebaseCached = $this->readFirebaseCache($resolved);
        if (! $forceRefresh && $this->isValidSnapshot($firebaseCached) && $this->isWithinCooldown($firebaseCached, $ttl)) {
            Cache::put($cacheKey, $firebaseCached, $ttl);

            return $firebaseCached;
        }

        $token = trim((string) config('ayrusdev.github.token', ''));
        $live = null;

        if ($token !== '' && strtolower($token) !== 'null') {
            $live = $this->fetchViaGraphQl($resolved, $token);
        }

        if ($live === null) {
            $live = $this->fetchViaRestAndHtml($resolved);
        }

        if ($live !== null) {
            if (($live['status'] ?? '') === 'ok' && empty($live['languages_needs_client_fallback'])) {
                Cache::put($cacheKey, $live, $ttl);
                $this->writeFirebaseCache($resolved, $live);
            }

            return $live;
        }

        if ($this->isValidSnapshot($firebaseCached)) {
            return array_merge($firebaseCached, ['stale' => true]);
        }

        return $this->buildDegradedPayload($resolved);
    }

    private function sanitizeUsername(?string $username): string
    {
        $candidate = $username !== null && trim($username) !== ''
            ? $username
            : (string) config('ayrusdev.github.username', 'Ayrus27');

        $clean = ltrim(trim($candidate), '@');

        if ($clean === '' || preg_match('/^[A-Za-z0-9-]+$/', $clean) !== 1) {
            return 'Ayrus27';
        }

        return $clean;
    }

    private function isValidSnapshot(mixed $payload): bool
    {
        return is_array($payload)
            && ($payload['status'] ?? null) === 'ok'
            && isset($payload['contributions'], $payload['languages'], $payload['profile']);
    }

    /**
     * @param array<string, mixed> $payload
     */
    private function isWithinCooldown(array $payload, int $seconds): bool
    {
        $fetchedAt = $payload['fetched_at'] ?? null;
        if (! is_string($fetchedAt) || $fetchedAt === '') {
            return false;
        }

        try {
            $elapsed = Carbon::parse($fetchedAt)->diffInSeconds(now(), false);

            return $elapsed >= 0 && $elapsed < $seconds;
        } catch (Throwable) {
            return false;
        }
    }

    /**
     * @return array<string, mixed>|null
     */
    private function fetchViaGraphQl(string $username, string $token): ?array
    {
        $query = <<<'GRAPHQL'
        query ($login: String!) {
          user(login: $login) {
            login
            name
            avatarUrl
            url
            followers { totalCount }
            following { totalCount }
            allPublicRepos: repositories(ownerAffiliations: OWNER, privacy: PUBLIC) {
              totalCount
            }
            repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: {field: PUSHED_AT, direction: DESC}) {
              totalCount
              nodes {
                name
                url
                description
                stargazerCount
                forkCount
                pushedAt
                primaryLanguage { name color }
                languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
                  edges {
                    size
                    node { name color }
                  }
                }
              }
            }
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                  }
                }
              }
            }
          }
        }
        GRAPHQL;

        try {
            $response = Http::timeout(10)
                ->withHeaders([
                    'Authorization' => "Bearer {$token}",
                    'Accept' => 'application/vnd.github+json',
                    'User-Agent' => 'AyrusDev-Portfolio',
                ])
                ->post('https://api.github.com/graphql', [
                    'query' => $query,
                    'variables' => ['login' => $username],
                ]);
        } catch (Throwable $exception) {
            Log::warning('Permintaan GitHub GraphQL gagal.', ['message' => $exception->getMessage()]);

            return null;
        }

        if (! $response->successful()) {
            return null;
        }

        $user = $response->json('data.user');
        if (! is_array($user)) {
            return null;
        }

        $reposData = $user['repositories'] ?? [];
        $repoNodes = is_array($reposData['nodes'] ?? null) ? $reposData['nodes'] : [];

        $byteTotals = [];
        $repoCountByLang = [];
        $colorOverrides = [];
        $totalStars = 0;
        $recentRepos = [];

        foreach ($repoNodes as $node) {
            if (! is_array($node)) {
                continue;
            }

            $stars = (int) ($node['stargazerCount'] ?? 0);
            $totalStars += $stars;

            $primaryName = $node['primaryLanguage']['name'] ?? null;
            $primaryColor = $node['primaryLanguage']['color'] ?? null;
            if (is_string($primaryName) && is_string($primaryColor) && $primaryColor !== '') {
                $colorOverrides[$primaryName] = $primaryColor;
            }

            if (count($recentRepos) < 4) {
                $recentRepos[] = [
                    'name' => (string) ($node['name'] ?? ''),
                    'url' => (string) ($node['url'] ?? "https://github.com/{$username}"),
                    'description' => $node['description'] ?? null,
                    'language' => is_string($primaryName) ? $primaryName : null,
                    'language_color' => is_string($primaryName)
                        ? $this->colorForLanguage($primaryName, $colorOverrides)
                        : null,
                    'stars' => $stars,
                    'forks' => (int) ($node['forkCount'] ?? 0),
                    'pushed_at' => $node['pushedAt'] ?? null,
                ];
            }

            $edges = $node['languages']['edges'] ?? [];
            $seenInRepo = [];
            if (is_array($edges)) {
                foreach ($edges as $edge) {
                    $langName = $edge['node']['name'] ?? null;
                    $size = (int) ($edge['size'] ?? 0);
                    $langColor = $edge['node']['color'] ?? null;
                    if (! is_string($langName) || $langName === '' || $size <= 0) {
                        continue;
                    }
                    if (is_string($langColor) && $langColor !== '') {
                        $colorOverrides[$langName] = $langColor;
                    }
                    $byteTotals[$langName] = ($byteTotals[$langName] ?? 0) + $size;
                    $seenInRepo[$langName] = true;
                }
            }

            foreach (array_keys($seenInRepo) as $langName) {
                $repoCountByLang[$langName] = ($repoCountByLang[$langName] ?? 0) + 1;
            }
        }

        $calendar = $user['contributionsCollection']['contributionCalendar'] ?? [];
        $levelMap = [
            'NONE' => 0,
            'FIRST_QUARTILE' => 1,
            'SECOND_QUARTILE' => 2,
            'THIRD_QUARTILE' => 3,
            'FOURTH_QUARTILE' => 4,
        ];

        $days = [];
        foreach ((array) ($calendar['weeks'] ?? []) as $week) {
            foreach ((array) ($week['contributionDays'] ?? []) as $day) {
                if (! is_array($day) || empty($day['date'])) {
                    continue;
                }
                $levelName = (string) ($day['contributionLevel'] ?? 'NONE');
                $days[] = [
                    'date' => (string) $day['date'],
                    'count' => max(0, (int) ($day['contributionCount'] ?? 0)),
                    'level' => $levelMap[$levelName] ?? 0,
                ];
            }
        }

        $reportedTotal = isset($calendar['totalContributions']) ? (int) $calendar['totalContributions'] : null;

        return [
            'status' => 'ok',
            'source' => 'graphql',
            'stale' => false,
            'fetched_at' => now()->toIso8601String(),
            'username' => (string) ($user['login'] ?? $username),
            'profile' => [
                'login' => (string) ($user['login'] ?? $username),
                'name' => $user['name'] ?? null,
                'avatar_url' => $user['avatarUrl'] ?? null,
                'html_url' => (string) ($user['url'] ?? "https://github.com/{$username}"),
                'public_repos' => (int) ($user['allPublicRepos']['totalCount'] ?? $reposData['totalCount'] ?? count($repoNodes)),
                'followers' => (int) ($user['followers']['totalCount'] ?? 0),
                'following' => (int) ($user['following']['totalCount'] ?? 0),
                'total_stars' => $totalStars,
            ],
            'contributions' => $this->buildContributionStats($days, $reportedTotal),
            'languages' => $this->buildLanguageBreakdown($byteTotals, 'bytes', $repoCountByLang, $colorOverrides),
            'languages_metric' => 'bytes',
            'languages_needs_client_fallback' => false,
            'recent_repos' => $recentRepos,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function fetchViaRestAndHtml(string $username): ?array
    {
        try {
            $responses = Http::pool(static fn (Pool $pool): array => [
                $pool->as('profile')
                    ->timeout(8)
                    ->withHeaders([
                        'Accept' => 'application/vnd.github+json',
                        'User-Agent' => 'AyrusDev-Portfolio',
                    ])
                    ->get("https://api.github.com/users/{$username}"),
                $pool->as('repos')
                    ->timeout(8)
                    ->withHeaders([
                        'Accept' => 'application/vnd.github+json',
                        'User-Agent' => 'AyrusDev-Portfolio',
                    ])
                    ->get("https://api.github.com/users/{$username}/repos", [
                        'per_page' => 100,
                        'sort' => 'pushed',
                        'type' => 'owner',
                    ]),
                $pool->as('contributions')
                    ->timeout(8)
                    ->withHeaders([
                        'Accept' => 'text/html',
                        'X-Requested-With' => 'XMLHttpRequest',
                        'User-Agent' => 'AyrusDev-Portfolio',
                    ])
                    ->get("https://github.com/users/{$username}/contributions"),
            ]);
        } catch (Throwable $exception) {
            Log::warning('Permintaan pool GitHub gagal.', ['message' => $exception->getMessage()]);

            return null;
        }

        $profileRes = $responses['profile'] ?? null;
        $reposRes = $responses['repos'] ?? null;
        $contribRes = $responses['contributions'] ?? null;

        $profileJson = ($profileRes instanceof Response && $profileRes->successful()) ? $profileRes->json() : null;
        $reposOk = $reposRes instanceof Response && $reposRes->successful() && is_array($reposRes->json());
        $contribOk = $contribRes instanceof Response && $contribRes->successful();

        $contributionsData = ['total' => 0, 'active_days' => 0, 'longest_streak' => 0, 'current_streak' => 0, 'busiest_day' => null, 'range_label' => '12 bulan terakhir', 'weeks' => []];
        $hasContribDays = false;

        if ($contribOk) {
            try {
                $parsed = $this->parseContributionsHtml($contribRes->body());
                if ($parsed['has_days']) {
                    $contributionsData = $parsed['stats'];
                    $hasContribDays = true;
                }
            } catch (Throwable $exception) {
                Log::warning('Gagal mem-parsing HTML kontribusi GitHub.', ['message' => $exception->getMessage()]);
            }
        }

        if (! $reposOk && ! $hasContribDays) {
            return null;
        }

        $languages = [];
        $languagesMetric = 'bytes';
        $languagesNeedsClientFallback = ! $reposOk;
        $totalStars = 0;
        $recentRepos = [];
        $ownedCount = 0;

        if ($reposOk) {
            /** @var list<array<string, mixed>> $ownedRepos */
            $ownedRepos = array_values(array_filter(
                $reposRes->json(),
                static fn (mixed $repo): bool => is_array($repo) && empty($repo['fork']),
            ));

            usort($ownedRepos, static function (array $a, array $b): int {
                return strcmp((string) ($b['pushed_at'] ?? ''), (string) ($a['pushed_at'] ?? ''));
            });

            $ownedCount = count($ownedRepos);
            foreach ($ownedRepos as $repo) {
                $totalStars += (int) ($repo['stargazers_count'] ?? 0);
            }

            foreach (array_slice($ownedRepos, 0, 4) as $repo) {
                $langName = is_string($repo['language'] ?? null) && $repo['language'] !== '' ? $repo['language'] : null;
                $recentRepos[] = [
                    'name' => (string) ($repo['name'] ?? ''),
                    'url' => (string) ($repo['html_url'] ?? "https://github.com/{$username}"),
                    'description' => $repo['description'] ?? null,
                    'language' => $langName,
                    'language_color' => $langName !== null ? $this->colorForLanguage($langName) : null,
                    'stars' => (int) ($repo['stargazers_count'] ?? 0),
                    'forks' => (int) ($repo['forks_count'] ?? 0),
                    'pushed_at' => $repo['pushed_at'] ?? null,
                ];
            }

            $remainingHeader = $reposRes->header('X-RateLimit-Remaining');
            $hasQuotaForLanguages = $remainingHeader === '' || $remainingHeader === null || (int) $remainingHeader >= 15;

            $byteTotals = [];
            $repoCountsByLang = [];

            if ($hasQuotaForLanguages && $ownedRepos !== []) {
                $reposForLanguageBytes = array_values(array_filter(
                    array_slice($ownedRepos, 0, 10),
                    static fn (array $repo): bool => ! empty($repo['name']),
                ));

                if ($reposForLanguageBytes !== []) {
                    try {
                        $langResponses = Http::pool(static function (Pool $pool) use ($username, $reposForLanguageBytes): array {
                            $calls = [];
                            foreach ($reposForLanguageBytes as $repo) {
                                $repoName = (string) $repo['name'];
                                $calls[] = $pool->as($repoName)
                                    ->timeout(6)
                                    ->withHeaders([
                                        'Accept' => 'application/vnd.github+json',
                                        'User-Agent' => 'AyrusDev-Portfolio',
                                    ])
                                    ->get("https://api.github.com/repos/{$username}/{$repoName}/languages");
                            }

                            return $calls;
                        });

                        foreach ($langResponses as $langRes) {
                            if (! ($langRes instanceof Response) || ! $langRes->successful()) {
                                continue;
                            }
                            $map = $langRes->json();
                            if (! is_array($map)) {
                                continue;
                            }
                            foreach ($map as $langName => $bytes) {
                                $size = (int) $bytes;
                                if (! is_string($langName) || $langName === '' || $size <= 0) {
                                    continue;
                                }
                                $byteTotals[$langName] = ($byteTotals[$langName] ?? 0) + $size;
                                $repoCountsByLang[$langName] = ($repoCountsByLang[$langName] ?? 0) + 1;
                            }
                        }
                    } catch (Throwable) {
                        // Fall through cleanly to primary language counts.
                    }
                }
            }

            if ($byteTotals !== []) {
                $languages = $this->buildLanguageBreakdown($byteTotals, 'bytes', $repoCountsByLang);
                $languagesMetric = 'bytes';
            } else {
                $primaryCounts = [];
                foreach ($ownedRepos as $repo) {
                    $langName = $repo['language'] ?? null;
                    if (! is_string($langName) || $langName === '') {
                        continue;
                    }
                    $primaryCounts[$langName] = ($primaryCounts[$langName] ?? 0) + 1;
                }
                $languages = $this->buildLanguageBreakdown($primaryCounts, 'repos', $primaryCounts);
                $languagesMetric = 'repos';
            }
        }

        $publicRepos = is_array($profileJson) && isset($profileJson['public_repos'])
            ? (int) $profileJson['public_repos']
            : $ownedCount;

        return [
            'status' => 'ok',
            'source' => 'rest',
            'stale' => false,
            'fetched_at' => now()->toIso8601String(),
            'username' => (string) ($profileJson['login'] ?? $username),
            'profile' => [
                'login' => (string) ($profileJson['login'] ?? $username),
                'name' => $profileJson['name'] ?? null,
                'avatar_url' => $profileJson['avatar_url'] ?? null,
                'html_url' => (string) ($profileJson['html_url'] ?? "https://github.com/{$username}"),
                'public_repos' => $publicRepos,
                'followers' => (int) ($profileJson['followers'] ?? 0),
                'following' => (int) ($profileJson['following'] ?? 0),
                'total_stars' => $totalStars,
            ],
            'contributions' => $contributionsData,
            'languages' => $languages,
            'languages_metric' => $languagesMetric,
            'languages_needs_client_fallback' => $languagesNeedsClientFallback,
            'recent_repos' => $recentRepos,
        ];
    }

    /**
     * Parse GitHub's contribution calendar HTML table (row-major order) cleanly into chronologically sorted weeks.
     *
     * @return array{has_days: bool, stats: array<string, mixed>}
     */
    public function parseContributionsHtml(string $html): array
    {
        if (! class_exists(DOMDocument::class) || ! class_exists(DOMXPath::class)) {
            return $this->parseContributionsWithRegex($html);
        }

        $dom = new DOMDocument('1.0', 'UTF-8');
        $prevLibxml = libxml_use_internal_errors(true);
        $dom->loadHTML('<?xml encoding="utf-8" ?>' . $html, LIBXML_NOERROR | LIBXML_NOWARNING);
        libxml_clear_errors();
        libxml_use_internal_errors($prevLibxml);

        $xpath = new DOMXPath($dom);

        $tooltips = [];
        $tooltipNodes = $xpath->query('//tool-tip[@for]');
        if ($tooltipNodes !== false) {
            foreach ($tooltipNodes as $node) {
                if ($node instanceof DOMElement) {
                    $forId = trim($node->getAttribute('for'));
                    if ($forId !== '') {
                        $tooltips[$forId] = trim($node->textContent);
                    }
                }
            }
        }

        if ($tooltips === []) {
            $tooltips = $this->extractTooltipTextsFromHtml($html);
        }

        $daysByDate = [];
        $dayNodes = $xpath->query('//td[@data-date]');
        if ($dayNodes !== false) {
            foreach ($dayNodes as $td) {
                if (! ($td instanceof DOMElement)) {
                    continue;
                }
                $date = trim($td->getAttribute('data-date'));
                if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) !== 1) {
                    continue;
                }

                $level = max(0, min(4, (int) $td->getAttribute('data-level')));
                $id = trim($td->getAttribute('id'));

                if ($id !== '' && isset($tooltips[$id])) {
                    $count = $this->parseTooltipCount($tooltips[$id]);
                } elseif (trim($td->getAttribute('aria-label')) !== '') {
                    $count = $this->parseTooltipCount($td->getAttribute('aria-label'));
                } else {
                    $count = $level > 0 ? $level : 0;
                }

                $daysByDate[$date] = [
                    'date' => $date,
                    'count' => $count,
                    'level' => $level,
                ];
            }
        }

        $reportedTotal = null;
        $headingNodes = $xpath->query('//*[@id="js-contribution-activity-description"]');
        if ($headingNodes !== false && $headingNodes->length > 0) {
            $headingText = trim((string) $headingNodes->item(0)?->textContent);
            if (preg_match('/(\d[\d,]*)\s+contributions?/i', $headingText, $match) === 1) {
                $reportedTotal = (int) str_replace(',', '', $match[1]);
            }
        }

        $days = array_values($daysByDate);

        return [
            'has_days' => $days !== [],
            'stats' => $this->buildContributionStats($days, $reportedTotal),
        ];
    }

    /**
     * Pure-PHP fallback parser when ext-dom / ext-xml is unavailable in constrained PHP runtimes.
     *
     * @return array{has_days: bool, stats: array<string, mixed>}
     */
    private function parseContributionsWithRegex(string $html): array
    {
        $tooltips = $this->extractTooltipTextsFromHtml($html);
        $daysByDate = [];

        if (preg_match_all('/<td\b([^>]*)>/is', $html, $tdMatches)) {
            foreach ($tdMatches[1] as $attrs) {
                if (preg_match('/\bdata-date=["\'](\d{4}-\d{2}-\d{2})["\']/i', $attrs, $dateMatch) !== 1) {
                    continue;
                }

                $date = $dateMatch[1];
                $level = preg_match('/\bdata-level=["\'](\d+)["\']/i', $attrs, $levelMatch) === 1
                    ? max(0, min(4, (int) $levelMatch[1]))
                    : 0;
                $id = preg_match('/\bid=["\']([^"\']+)["\']/i', $attrs, $idMatch) === 1
                    ? trim($idMatch[1])
                    : '';
                $ariaLabel = preg_match('/\baria-label=["\']([^"\']+)["\']/i', $attrs, $ariaMatch) === 1
                    ? html_entity_decode($ariaMatch[1], ENT_QUOTES | ENT_HTML5, 'UTF-8')
                    : '';

                if ($id !== '' && isset($tooltips[$id])) {
                    $count = $this->parseTooltipCount($tooltips[$id]);
                } elseif (trim($ariaLabel) !== '') {
                    $count = $this->parseTooltipCount($ariaLabel);
                } else {
                    $count = $level > 0 ? $level : 0;
                }

                $daysByDate[$date] = [
                    'date' => $date,
                    'count' => $count,
                    'level' => $level,
                ];
            }
        }

        $reportedTotal = null;
        if (preg_match('/id=["\']js-contribution-activity-description["\'][^>]*>(.*?)<\/h2>/is', $html, $headingMatch) === 1) {
            $headingText = trim(strip_tags(html_entity_decode($headingMatch[1], ENT_QUOTES | ENT_HTML5, 'UTF-8')));
            if (preg_match('/(\d[\d,]*)\s+contributions?/i', $headingText, $match) === 1) {
                $reportedTotal = (int) str_replace(',', '', $match[1]);
            }
        }

        $days = array_values($daysByDate);

        return [
            'has_days' => $days !== [],
            'stats' => $this->buildContributionStats($days, $reportedTotal),
        ];
    }

    /**
     * @return array<string, string>
     */
    private function extractTooltipTextsFromHtml(string $html): array
    {
        $tooltips = [];
        if (preg_match_all('/<tool-tip\b[^>]*\bfor=["\']([^"\']+)["\'][^>]*>(.*?)<\/tool-tip>/is', $html, $matches, PREG_SET_ORDER)) {
            foreach ($matches as $match) {
                $forId = trim($match[1]);
                if ($forId !== '') {
                    $tooltips[$forId] = trim(strip_tags(html_entity_decode($match[2], ENT_QUOTES | ENT_HTML5, 'UTF-8')));
                }
            }
        }

        return $tooltips;
    }

    private function parseTooltipCount(string $text): int
    {
        if (stripos($text, 'no contributions') !== false) {
            return 0;
        }

        if (preg_match('/(\d[\d,]*)\s+contributions?/i', $text, $match) === 1) {
            return max(0, (int) str_replace(',', '', $match[1]));
        }

        return 0;
    }

    /**
     * Sort days chronologically, calculate active/streak metrics, and group into Sunday-to-Saturday week columns.
     *
     * @param list<array{date: string, count: int, level: int}> $days
     * @return array<string, mixed>
     */
    private function buildContributionStats(array $days, ?int $reportedTotal = null): array
    {
        if ($days === []) {
            return [
                'total' => (int) ($reportedTotal ?? 0),
                'active_days' => 0,
                'longest_streak' => 0,
                'current_streak' => 0,
                'busiest_day' => null,
                'range_label' => '12 bulan terakhir',
                'weeks' => [],
            ];
        }

        usort($days, static fn (array $a, array $b): int => strcmp($a['date'], $b['date']));

        $sumCounts = 0;
        $activeDays = 0;
        $longestStreak = 0;
        $runningStreak = 0;
        $busiestDay = null;

        foreach ($days as $day) {
            $count = (int) $day['count'];
            $sumCounts += $count;

            if ($count > 0) {
                $activeDays++;
                $runningStreak++;
                if ($runningStreak > $longestStreak) {
                    $longestStreak = $runningStreak;
                }
                if ($busiestDay === null || $count > $busiestDay['count']) {
                    $busiestDay = [
                        'date' => $day['date'],
                        'count' => $count,
                    ];
                }
            } else {
                $runningStreak = 0;
            }
        }

        $currentStreak = 0;
        $lastIdx = count($days) - 1;
        for ($i = $lastIdx; $i >= 0; $i--) {
            $count = (int) $days[$i]['count'];
            if ($i === $lastIdx && $count === 0) {
                continue;
            }
            if ($count > 0) {
                $currentStreak++;
            } else {
                break;
            }
        }

        $weeks = [];
        $firstDayOfWeek = Carbon::parse($days[0]['date'])->dayOfWeek;
        $currentWeek = array_fill(0, $firstDayOfWeek, null);

        foreach ($days as $day) {
            $currentWeek[] = $day;
            if (count($currentWeek) === 7) {
                $weeks[] = $currentWeek;
                $currentWeek = [];
            }
        }

        if ($currentWeek !== []) {
            while (count($currentWeek) < 7) {
                $currentWeek[] = null;
            }
            $weeks[] = $currentWeek;
        }

        return [
            'total' => $reportedTotal !== null ? max($reportedTotal, $sumCounts) : $sumCounts,
            'active_days' => $activeDays,
            'longest_streak' => $longestStreak,
            'current_streak' => $currentStreak,
            'busiest_day' => $busiestDay,
            'range_label' => '12 bulan terakhir',
            'weeks' => $weeks,
        ];
    }

    /**
     * @param array<string, int> $weights
     * @param array<string, int> $repoCounts
     * @param array<string, string> $colorOverrides
     * @return list<array<string, mixed>>
     */
    private function buildLanguageBreakdown(
        array $weights,
        string $metric,
        array $repoCounts = [],
        array $colorOverrides = [],
    ): array {
        if ($weights === []) {
            return [];
        }

        arsort($weights);
        $totalWeight = array_sum($weights);
        if ($totalWeight <= 0) {
            return [];
        }

        $result = [];
        foreach (array_slice($weights, 0, 8, true) as $name => $weight) {
            $result[] = [
                'name' => $name,
                'color' => $this->colorForLanguage($name, $colorOverrides),
                'bytes' => $metric === 'bytes' ? (int) $weight : null,
                'repos_count' => (int) ($repoCounts[$name] ?? 0),
                'percentage' => round(($weight / $totalWeight) * 100, 1),
            ];
        }

        return $result;
    }

    /**
     * @param array<string, string> $overrides
     */
    private function colorForLanguage(string $name, array $overrides = []): string
    {
        if (isset($overrides[$name]) && $overrides[$name] !== '') {
            return $overrides[$name];
        }

        return self::LANGUAGE_COLORS[$name] ?? '#0E6B64';
    }

    /**
     * @return array<string, mixed>|null
     */
    private function readFirebaseCache(string $username): ?array
    {
        try {
            $snapshot = app(Database::class)
                ->getReference("github_cache/{$username}")
                ->getSnapshot();

            if (! $snapshot->exists()) {
                return null;
            }

            $value = $snapshot->getValue();

            return is_array($value) ? $value : null;
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * @param array<string, mixed> $payload
     */
    private function writeFirebaseCache(string $username, array $payload): void
    {
        try {
            app(Database::class)
                ->getReference("github_cache/{$username}")
                ->set($payload);
        } catch (Throwable) {
            // Firebase snapshot persistence is best-effort only.
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function buildDegradedPayload(string $username): array
    {
        return [
            'status' => 'degraded',
            'source' => 'fallback',
            'stale' => true,
            'fetched_at' => now()->toIso8601String(),
            'username' => $username,
            'profile' => [
                'login' => $username,
                'name' => null,
                'avatar_url' => null,
                'html_url' => "https://github.com/{$username}",
                'public_repos' => 0,
                'followers' => 0,
                'following' => 0,
                'total_stars' => 0,
            ],
            'contributions' => [
                'total' => 0,
                'active_days' => 0,
                'longest_streak' => 0,
                'current_streak' => 0,
                'busiest_day' => null,
                'range_label' => '12 bulan terakhir',
                'weeks' => [],
            ],
            'languages' => [],
            'languages_metric' => 'repos',
            'languages_needs_client_fallback' => true,
            'recent_repos' => [],
        ];
    }
}
