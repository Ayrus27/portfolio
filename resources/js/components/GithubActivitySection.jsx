import { useEffect, useMemo, useRef, useState } from 'react';
import { useGithubActivity } from '../hooks/useGithubActivity';
import {
    BookOpenIcon,
    ExternalLinkIcon,
    GithubIcon,
    RefreshIcon,
    StarIcon,
    UserCheckIcon,
    UsersIcon,
} from './Icons';

const SHORT_MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const WEEKDAY_LABELS = ['', 'Sen', '', 'Rab', '', 'Jum', ''];

function extractGithubUsername(social) {
    const handle = social?.github?.handle;
    if (typeof handle === 'string' && handle.trim() !== '') {
        return handle.trim().replace(/^@/, '');
    }

    const url = social?.github?.url;
    if (typeof url === 'string') {
        const match = url.match(/github\.com\/([A-Za-z0-9-]+)/i);
        if (match?.[1]) {
            return match[1];
        }
    }

    return 'Ayrus27';
}

function formatDateIndonesian(dateStr) {
    if (!dateStr) {
        return '';
    }

    try {
        const [year, month, day] = String(dateStr).split('-').map(Number);
        const date = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(date);
    } catch {
        return dateStr;
    }
}

function formatUpdatedTimestamp(isoString) {
    if (!isoString) {
        return '';
    }

    try {
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(isoString));
    } catch {
        return '';
    }
}

function formatLanguageVolume(lang) {
    if (typeof lang?.bytes === 'number' && lang.bytes > 0) {
        if (lang.bytes >= 1024 * 1024) {
            return `${(lang.bytes / (1024 * 1024)).toFixed(1)} MB`;
        }
        return `${Math.max(1, Math.round(lang.bytes / 1024))} KB`;
    }

    if (typeof lang?.repos_count === 'number' && lang.repos_count > 0) {
        return `${lang.repos_count} repo`;
    }

    return '';
}

function buildMonthHeaders(weeks) {
    if (!Array.isArray(weeks) || weeks.length === 0) {
        return [];
    }

    let lastMonth = -1;
    let lastLabelIndex = -3;

    return weeks.map((week, idx) => {
        const firstValidDay = Array.isArray(week) ? week.find(Boolean) : null;
        if (!firstValidDay?.date) {
            return '';
        }

        const parts = String(firstValidDay.date).split('-');
        const monthIdx = Number(parts[1]) - 1;
        if (Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
            return '';
        }

        if (monthIdx !== lastMonth && idx - lastLabelIndex >= 2) {
            lastMonth = monthIdx;
            lastLabelIndex = idx;
            return SHORT_MONTHS_ID[monthIdx];
        }

        lastMonth = monthIdx;
        return '';
    });
}

function GithubSkeleton() {
    return (
        <div className="mt-10 space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat aktivitas GitHub">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                    <div
                        key={idx}
                        className="h-36 rounded-[var(--radius-md)] border p-5"
                        style={{
                            backgroundColor: 'var(--md-surface-container-low)',
                            borderColor: 'var(--md-outline-variant)',
                        }}
                    />
                ))}
            </div>
            <div
                className="h-52 rounded-[var(--radius-lg)] border p-6"
                style={{
                    backgroundColor: 'var(--md-surface-container-low)',
                    borderColor: 'var(--md-outline-variant)',
                }}
            />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div
                    className="h-64 rounded-[var(--radius-lg)] border p-6 lg:col-span-7"
                    style={{
                        backgroundColor: 'var(--md-surface-container-low)',
                        borderColor: 'var(--md-outline-variant)',
                    }}
                />
                <div
                    className="h-64 rounded-[var(--radius-lg)] border p-6 lg:col-span-5"
                    style={{
                        backgroundColor: 'var(--md-surface-container-low)',
                        borderColor: 'var(--md-outline-variant)',
                    }}
                />
            </div>
        </div>
    );
}

export function GithubActivitySection({ social }) {
    const defaultUsername = extractGithubUsername(social);
    const { data, loading, refreshing, error, refresh } = useGithubActivity(defaultUsername);
    const [inspectedDay, setInspectedDay] = useState(null);
    const heatmapScrollRef = useRef(null);

    const contributions = data?.contributions || {};
    const weeks = useMemo(() => (Array.isArray(contributions.weeks) ? contributions.weeks : []), [contributions.weeks]);
    const monthHeaders = useMemo(() => buildMonthHeaders(weeks), [weeks]);
    const languages = Array.isArray(data?.languages) ? data.languages : [];
    const profile = data?.profile || {};
    const displayUsername = data?.username || profile.login || defaultUsername;
    const profileUrl = profile.html_url || social?.github?.url || `https://github.com/${displayUsername}`;

    useEffect(() => {
        if (!heatmapScrollRef.current || weeks.length === 0) {
            return;
        }
        heatmapScrollRef.current.scrollLeft = heatmapScrollRef.current.scrollWidth;
    }, [weeks]);

    useEffect(() => {
        setInspectedDay(null);
    }, [data?.fetched_at]);

    const busiestDay = contributions.busiest_day;
    const updatedLabel = formatUpdatedTimestamp(data?.fetched_at);

    const metricCards = [
        {
            label: 'Repositories',
            value: Number(profile.public_repos || 0).toLocaleString('id-ID'),
            Icon: BookOpenIcon,
        },
        {
            label: 'Total Stars',
            value: Number(profile.total_stars || 0).toLocaleString('id-ID'),
            Icon: StarIcon,
        },
        {
            label: 'Followers',
            value: Number(profile.followers || 0).toLocaleString('id-ID'),
            Icon: UsersIcon,
        },
        {
            label: 'Following',
            value: Number(profile.following || 0).toLocaleString('id-ID'),
            Icon: UserCheckIcon,
        },
    ];

    return (
        <section
            id="github"
            aria-labelledby="github-heading"
            className="border-b py-12 sm:py-16 lg:py-24"
            style={{
                backgroundColor: 'var(--md-surface-container-low)',
                borderColor: 'var(--md-outline-variant)',
            }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-3">
                            <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                02 / Aktivitas GitHub
                            </p>
                            <span
                                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium"
                                style={{
                                    backgroundColor: 'var(--md-primary-container)',
                                    borderColor: 'var(--md-outline-variant)',
                                    color: 'var(--md-on-primary-container)',
                                }}
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: 'var(--md-primary)' }}
                                    aria-hidden="true"
                                />
                                <span>Live dari GitHub @{displayUsername}</span>
                            </span>
                        </div>

                        <h2 id="github-heading" className="section-heading mt-2 font-bold">
                            Kontribusi & Bahasa Pemrograman
                        </h2>
                        <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                            Rekam aktivitas kode publik, riwayat kontribusi harian, dan distribusi bahasa pemrograman yang diambil langsung dari GitHub.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={refresh}
                            disabled={loading || refreshing}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] disabled:opacity-50"
                            style={{
                                borderColor: 'var(--md-outline)',
                                color: 'var(--md-on-surface)',
                            }}
                        >
                            <RefreshIcon className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                            <span>{refreshing ? 'Memuat ulang...' : loading ? 'Memuat...' : 'Muat ulang'}</span>
                        </button>

                        <a
                            href={profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-semibold transition-opacity hover:opacity-90"
                            style={{
                                backgroundColor: 'var(--md-primary)',
                                color: 'var(--md-on-primary)',
                            }}
                        >
                            <GithubIcon className="w-4 h-4" />
                            <span>Profil GitHub</span>
                            <ExternalLinkIcon className="w-3.5 h-3.5" />
                        </a>
                    </div>
                </div>

                {loading && !data ? (
                    <GithubSkeleton />
                ) : error && !data ? (
                    <div
                        role="alert"
                        className="mt-10 rounded-[var(--radius-lg)] border p-6 sm:p-8"
                        style={{
                            backgroundColor: 'var(--md-error-container)',
                            color: 'var(--md-on-error-container)',
                            borderColor: 'var(--md-error)',
                        }}
                    >
                        <p className="font-display text-lg font-bold">Gagal memuat data GitHub</p>
                        <p className="mt-1.5 text-sm">{error}</p>
                        <div className="mt-5 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={refresh}
                                className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold"
                                style={{ borderColor: 'currentColor' }}
                            >
                                Coba lagi
                            </button>
                            <a
                                href={profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-sm)] px-4 text-sm font-semibold underline"
                            >
                                <span>Buka Profil GitHub</span>
                                <ExternalLinkIcon className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    </div>
                ) : (
                    <div className="mt-10 space-y-6">
                        {data?.stale && (
                            <div
                                role="status"
                                className="rounded-[var(--radius-sm)] border px-4 py-2.5 text-xs font-medium"
                                style={{
                                    backgroundColor: 'var(--md-surface-container-low)',
                                    borderColor: 'var(--md-outline-variant)',
                                    color: 'var(--md-on-surface-variant)',
                                }}
                            >
                                Menampilkan snapshot terakhir dari GitHub sambil menunggu pembaruan berikutnya.
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {metricCards.map(({ label, value, Icon }) => (
                                <div
                                    key={label}
                                    className="group flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-[var(--md-outline-variant)] px-5 py-6 text-center transition-colors hover:border-[var(--md-on-surface)] sm:py-7"
                                    style={{
                                        backgroundColor: 'var(--md-surface-container-lowest)',
                                    }}
                                >
                                    <span
                                        className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--md-on-surface)] transition-colors group-hover:bg-[var(--md-on-surface)] group-hover:text-[var(--md-surface)]"
                                        aria-hidden="true"
                                    >
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <p
                                        className="font-display text-3xl font-medium tabular-nums sm:text-4xl"
                                        style={{ color: 'var(--md-on-surface)' }}
                                    >
                                        {value}
                                    </p>
                                    <p
                                        className="mt-1.5 text-sm font-semibold"
                                        style={{ color: 'var(--md-on-surface-variant)' }}
                                    >
                                        {label}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div
                            className="rounded-[var(--radius-lg)] border p-5 sm:p-7"
                            style={{
                                backgroundColor: 'var(--md-surface-container-lowest)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="font-display text-lg font-bold sm:text-xl">
                                        Aktivitas Kontribusi
                                    </h3>
                                    <p className="mt-0.5 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                                        {Number(contributions.total || 0).toLocaleString('id-ID')} kontribusi dalam {contributions.range_label || '12 bulan terakhir'}
                                    </p>
                                </div>

                                <div
                                    aria-live="polite"
                                    className="rounded-[var(--radius-sm)] border px-3 py-1.5 font-mono text-xs"
                                    style={{
                                        backgroundColor: 'var(--md-surface-container-low)',
                                        borderColor: 'var(--md-outline-variant)',
                                        color: 'var(--md-on-surface)',
                                    }}
                                >
                                    {inspectedDay ? (
                                        <span>
                                            {inspectedDay.count} kontribusi pada {formatDateIndonesian(inspectedDay.date)}
                                        </span>
                                    ) : busiestDay ? (
                                        <span>
                                            Hari tersibuk: {busiestDay.count} kontribusi pada {formatDateIndonesian(busiestDay.date)}
                                        </span>
                                    ) : (
                                        <span>Arahkan atau ketuk kotak tanggal untuk detail</span>
                                    )}
                                </div>
                            </div>

                            {weeks.length === 0 ? (
                                <div
                                    className="mt-5 rounded-[var(--radius-md)] border p-6 text-center text-sm"
                                    style={{
                                        backgroundColor: 'var(--md-surface-container-low)',
                                        borderColor: 'var(--md-outline-variant)',
                                        color: 'var(--md-on-surface-variant)',
                                    }}
                                >
                                    Grafik kontribusi belum tersedia saat ini. Silakan coba muat ulang atau kunjungi profil GitHub secara langsung.
                                </div>
                            ) : (
                                <div className="mt-5">
                                    <div ref={heatmapScrollRef} className="overflow-x-auto pb-2">
                                        <div className="inline-flex min-w-max items-start gap-2">
                                            <div className="flex flex-col gap-[3px] pt-5 pr-1 select-none" aria-hidden="true">
                                                {WEEKDAY_LABELS.map((label, rowIdx) => (
                                                    <span
                                                        key={rowIdx}
                                                        className="flex h-3 sm:h-[13px] items-center font-mono text-[10px] leading-none"
                                                        style={{ color: 'var(--md-on-surface-variant)' }}
                                                    >
                                                        {label}
                                                    </span>
                                                ))}
                                            </div>

                                            <div>
                                                <div className="mb-1.5 flex gap-[3px]" aria-hidden="true">
                                                    {weeks.map((_, colIdx) => (
                                                        <span
                                                            key={colIdx}
                                                            className="w-3 sm:w-[13px] font-mono text-[10px] leading-none whitespace-nowrap"
                                                            style={{ color: 'var(--md-on-surface-variant)' }}
                                                        >
                                                            {monthHeaders[colIdx] || ''}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div
                                                    className="flex gap-[3px]"
                                                    role="grid"
                                                    aria-label={`Kalender kontribusi GitHub ${displayUsername}`}
                                                >
                                                    {weeks.map((week, colIdx) => (
                                                        <div key={colIdx} className="flex flex-col gap-[3px]" role="row">
                                                            {week.map((day, rowIdx) => {
                                                                if (!day) {
                                                                    return (
                                                                        <span
                                                                            key={rowIdx}
                                                                            className="h-3 w-3 sm:h-[13px] sm:w-[13px]"
                                                                            aria-hidden="true"
                                                                        />
                                                                    );
                                                                }

                                                                const level = Math.max(0, Math.min(4, Number(day.level || 0)));
                                                                const isInspected = inspectedDay?.date === day.date;

                                                                return (
                                                                    <button
                                                                        key={day.date}
                                                                        type="button"
                                                                        role="gridcell"
                                                                        aria-label={`${day.count} kontribusi pada ${formatDateIndonesian(day.date)}`}
                                                                        title={`${day.count} kontribusi pada ${formatDateIndonesian(day.date)}`}
                                                                        onMouseEnter={() => setInspectedDay(day)}
                                                                        onFocus={() => setInspectedDay(day)}
                                                                        onClick={() => setInspectedDay(day)}
                                                                        className="h-3 w-3 sm:h-[13px] sm:w-[13px] rounded-[3px] transition-transform focus-visible:scale-125 hover:scale-125"
                                                                        style={{
                                                                            backgroundColor: `var(--gh-level-${level})`,
                                                                            outline: isInspected ? '2px solid var(--md-primary)' : 'none',
                                                                            outlineOffset: isInspected ? '1px' : '0px',
                                                                        }}
                                                                    />
                                                                );
                                                            })}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                        <span className="font-mono text-[11px]">
                                            {updatedLabel ? `Diperbarui ${updatedLabel}` : 'Sinkronisasi otomatis GitHub'}
                                        </span>

                                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                                            <span>Sedikit</span>
                                            {[0, 1, 2, 3, 4].map((level) => (
                                                <span
                                                    key={level}
                                                    className="inline-block h-3 w-3 rounded-[3px]"
                                                    style={{ backgroundColor: `var(--gh-level-${level})` }}
                                                    aria-hidden="true"
                                                />
                                            ))}
                                            <span>Banyak</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div
                            className="rounded-[var(--radius-lg)] border p-5 sm:p-7"
                            style={{
                                backgroundColor: 'var(--md-surface-container-lowest)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-display text-lg font-bold sm:text-xl">
                                    Bahasa Pemrograman
                                </h3>
                                <span className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                    {data?.languages_metric === 'repos'
                                        ? 'Berdasarkan bahasa utama repositori'
                                        : 'Berdasarkan volume kode repositori'}
                                </span>
                            </div>

                            {languages.length === 0 ? (
                                <p className="mt-5 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                                    Statistik bahasa pemrograman sedang tidak dapat dimuat dari GitHub API.
                                </p>
                            ) : (
                                <div className="mt-5">
                                    <div
                                        className="flex h-3 w-full overflow-hidden rounded-full gap-0.5"
                                        style={{ backgroundColor: 'var(--md-surface-container-high)' }}
                                        aria-label="Proporsi bahasa pemrograman"
                                    >
                                        {languages.map((lang) => (
                                            <div
                                                key={lang.name}
                                                title={`${lang.name}: ${lang.percentage}%`}
                                                style={{
                                                    width: `${Math.max(lang.percentage, 1)}%`,
                                                    backgroundColor: lang.color,
                                                }}
                                            />
                                        ))}
                                    </div>

                                    <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
                                        {languages.map((lang) => {
                                            const volumeText = formatLanguageVolume(lang);
                                            return (
                                                <li key={lang.name}>
                                                    <div className="flex items-center justify-between gap-3 text-sm">
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <span
                                                                className="h-3 w-3 shrink-0 rounded-full"
                                                                style={{ backgroundColor: lang.color }}
                                                                aria-hidden="true"
                                                            />
                                                            <span className="font-semibold truncate">{lang.name}</span>
                                                            {volumeText && (
                                                                <span
                                                                    className="font-mono text-xs shrink-0"
                                                                    style={{ color: 'var(--md-on-surface-variant)' }}
                                                                >
                                                                    ({volumeText})
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span
                                                            className="font-mono text-xs font-medium shrink-0"
                                                            style={{ color: 'var(--md-on-surface)' }}
                                                        >
                                                            {lang.percentage}%
                                                        </span>
                                                    </div>
                                                    <div
                                                        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                                                        style={{ backgroundColor: 'var(--md-surface-container)' }}
                                                    >
                                                        <div
                                                            className="h-full rounded-full"
                                                            style={{
                                                                width: `${Math.min(100, Math.max(lang.percentage, 2))}%`,
                                                                backgroundColor: lang.color,
                                                            }}
                                                        />
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
