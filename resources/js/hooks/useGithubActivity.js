import { useCallback, useEffect, useState } from 'react';

const LANGUAGE_COLORS = {
    PHP: '#4F5D95',
    Blade: '#F7523F',
    JavaScript: '#F1E05A',
    TypeScript: '#3178C6',
    HTML: '#E34C26',
    CSS: '#563D7C',
    SCSS: '#C6538C',
    'C++': '#F34B7D',
    C: '#555555',
    Python: '#3572A5',
    Dart: '#00B4AB',
    Java: '#B07219',
    Kotlin: '#A97BFF',
    Vue: '#41B883',
    Shell: '#89E051',
    SQL: '#E38C00',
    Go: '#00ADD8',
    Rust: '#DEA584',
    Ruby: '#701516',
    Dockerfile: '#384D54',
};

function colorForLanguage(name) {
    return LANGUAGE_COLORS[name] || '#0E6B64';
}

function buildFallbackLanguagesAndRepos(reposJson, username) {
    const owned = (Array.isArray(reposJson) ? reposJson : [])
        .filter((repo) => repo && !repo.fork)
        .sort((a, b) => String(b.pushed_at || '').localeCompare(String(a.pushed_at || '')));

    let totalStars = 0;
    const langCounts = {};

    owned.forEach((repo) => {
        totalStars += Number(repo.stargazers_count || 0);
        if (repo.language) {
            langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
        }
    });

    const totalLangRepos = Object.values(langCounts).reduce((sum, count) => sum + count, 0);
    const languages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, count]) => ({
            name,
            color: colorForLanguage(name),
            bytes: null,
            repos_count: count,
            percentage: totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 1000) / 10 : 0,
        }));

    const recentRepos = owned.slice(0, 4).map((repo) => ({
        name: repo.name || '',
        url: repo.html_url || `https://github.com/${username}`,
        description: repo.description || null,
        language: repo.language || null,
        language_color: repo.language ? colorForLanguage(repo.language) : null,
        stars: Number(repo.stargazers_count || 0),
        forks: Number(repo.forks_count || 0),
        pushed_at: repo.pushed_at || null,
    }));

    return {
        ownedCount: owned.length,
        totalStars,
        languages,
        recentRepos,
    };
}

async function supplementLanguagesFromBrowser(basePayload, username, signal) {
    const cleanUser = String(basePayload?.username || username || 'Ayrus27').replace(/^@/, '');
    const reposPromise = fetch(
        `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=100&sort=pushed&type=owner`,
        {
            headers: { Accept: 'application/vnd.github+json' },
            signal,
        },
    );

    const needsProfile = !basePayload?.profile?.public_repos;
    const profilePromise = needsProfile
        ? fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, {
              headers: { Accept: 'application/vnd.github+json' },
              signal,
          })
        : Promise.resolve(null);

    const [reposRes, profileRes] = await Promise.all([reposPromise, profilePromise]);
    if (!reposRes.ok) {
        return basePayload;
    }

    const reposJson = await reposRes.json();
    const profileJson = profileRes && profileRes.ok ? await profileRes.json() : null;
    const derived = buildFallbackLanguagesAndRepos(reposJson, cleanUser);

    return {
        ...basePayload,
        status: 'ok',
        languages: derived.languages.length > 0 ? derived.languages : (basePayload?.languages || []),
        languages_metric: derived.languages.length > 0 ? 'repos' : (basePayload?.languages_metric || 'repos'),
        languages_needs_client_fallback: false,
        recent_repos: derived.recentRepos.length > 0 ? derived.recentRepos : (basePayload?.recent_repos || []),
        profile: {
            ...(basePayload?.profile || {}),
            login: profileJson?.login || basePayload?.profile?.login || cleanUser,
            name: profileJson?.name ?? basePayload?.profile?.name ?? null,
            avatar_url: profileJson?.avatar_url ?? basePayload?.profile?.avatar_url ?? null,
            html_url: profileJson?.html_url || basePayload?.profile?.html_url || `https://github.com/${cleanUser}`,
            public_repos:
                typeof profileJson?.public_repos === 'number'
                    ? profileJson.public_repos
                    : (basePayload?.profile?.public_repos || derived.ownedCount),
            followers:
                typeof profileJson?.followers === 'number'
                    ? profileJson.followers
                    : (basePayload?.profile?.followers || 0),
            following:
                typeof profileJson?.following === 'number'
                    ? profileJson.following
                    : (basePayload?.profile?.following || 0),
            total_stars: derived.totalStars,
        },
    };
}

export function useGithubActivity(username = 'Ayrus27') {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const loadActivity = useCallback(
        async ({ isRefresh = false, signal } = {}) => {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            setError(null);

            try {
                const endpoint = isRefresh ? '/api/github?refresh=1' : '/api/github';
                const response = await fetch(endpoint, {
                    cache: isRefresh ? 'no-store' : 'default',
                    headers: { Accept: 'application/json' },
                    signal,
                });

                if (!response.ok) {
                    throw new Error('Gagal memuat data aktivitas GitHub.');
                }

                let payload = await response.json();
                if (signal?.aborted) {
                    return;
                }

                setData(payload);

                const shouldFallbackToClient =
                    Boolean(payload?.languages_needs_client_fallback) ||
                    (Array.isArray(payload?.languages) &&
                        payload.languages.length === 0 &&
                        payload?.status === 'degraded');

                if (shouldFallbackToClient) {
                    try {
                        const enriched = await supplementLanguagesFromBrowser(payload, username, signal);
                        if (!signal?.aborted) {
                            setData(enriched);
                        }
                    } catch {
                        // Ignore secondary browser fallback failures silently.
                    }
                }
            } catch (err) {
                if (signal?.aborted || err?.name === 'AbortError') {
                    return;
                }
                setError(err?.message || 'Tidak dapat terhubung ke layanan GitHub saat ini.');
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        },
        [username],
    );

    useEffect(() => {
        if (typeof window === 'undefined') {
            setLoading(false);
            return undefined;
        }

        const controller = new AbortController();
        loadActivity({ isRefresh: false, signal: controller.signal });

        return () => {
            controller.abort();
        };
    }, [loadActivity]);

    const refresh = useCallback(() => {
        loadActivity({ isRefresh: true });
    }, [loadActivity]);

    return {
        data,
        loading,
        refreshing,
        error,
        refresh,
    };
}
