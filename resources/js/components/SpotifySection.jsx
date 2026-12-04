import { MusicIcon } from './Icons';

export function SpotifySection({ spotify }) {
    const embedUrl = spotify?.embed_url;

    return (
        <section
            aria-labelledby="spotify-heading"
            className="border-b py-12 sm:py-16"
            style={{ borderColor: 'var(--md-outline-variant)' }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div
                    className="grid grid-cols-1 gap-8 rounded-[var(--radius-lg)] border p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
                    style={{
                        backgroundColor: 'var(--md-surface-container-lowest)',
                        borderColor: 'var(--md-outline-variant)',
                    }}
                >
                    <div className="min-w-0 lg:col-span-5">
                        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            03 / Daily Rotation di Spotify
                        </p>
                        <h2 id="spotify-heading" className="section-heading mt-2 font-bold">
                            {spotify?.title || 'A little music. A lot of ideas.'}
                        </h2>
                        <p className="mt-3 max-w-[46ch] text-sm leading-relaxed sm:text-base" style={{ color: 'var(--md-on-surface-variant)' }}>
                            {spotify?.subtitle || 'Playlist pengiring saat menulis kode dan merancang sistem.'}
                        </p>
                    </div>

                    <div className="min-w-0 lg:col-span-7">
                        {embedUrl ? (
                            <div
                                className="overflow-hidden rounded-[var(--radius-md)] border"
                                style={{
                                    minHeight: '352px',
                                    borderColor: 'var(--md-outline-variant)',
                                    backgroundColor: 'var(--md-surface-container-low)',
                                }}
                            >
                                <iframe
                                    src={embedUrl}
                                    width="100%"
                                    height="352"
                                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                    loading="lazy"
                                    title="Playlist Spotify Daily Rotation AyrusDev"
                                    className="block w-full border-0"
                                />
                            </div>
                        ) : (
                            <div
                                className="flex flex-col justify-center rounded-[var(--radius-md)] border p-6 sm:p-8"
                                style={{
                                    minHeight: '196px',
                                    backgroundColor: 'var(--md-surface-container-low)',
                                    borderColor: 'var(--md-outline-variant)',
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)]"
                                        style={{
                                            backgroundColor: 'var(--md-secondary-container)',
                                            color: 'var(--md-on-secondary-container)',
                                        }}
                                    >
                                        <MusicIcon className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <p className="font-display text-base font-bold">
                                            Playlist Spotify belum ditautkan
                                        </p>
                                        <p className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                            Status: Placeholder konfigurasi
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                    Tambahkan variabel lingkungan <code className="rounded px-1.5 py-0.5 font-mono text-xs" style={{ backgroundColor: 'var(--md-surface-container)' }}>AYRUSDEV_SPOTIFY_EMBED_URL</code> untuk menampilkan pemutar playlist Spotify asli di bagian ini.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
