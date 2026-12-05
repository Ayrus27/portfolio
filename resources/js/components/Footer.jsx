import { useTheme } from '../context/ThemeContext';
import { ArrowUpIcon } from './Icons';

export function Footer({ owner, social }) {
    const { theme } = useTheme();
    const scrollToTop = () => {
        window.scrollTo({ top: 0 });
    };

    const github = social?.github;
    const whatsapp = social?.whatsapp;
    const whatsappHref = whatsapp?.chat_url || whatsapp?.url;

    return (
        <footer
            className="py-10 sm:py-12"
            style={{ backgroundColor: 'var(--md-surface-container-low)' }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-8 border-b pb-8 md:flex-row md:items-center md:justify-between" style={{ borderColor: 'var(--md-outline-variant)' }}>
                    <div className="max-w-md">
                        <span
                            className="inline-flex items-center rounded-[var(--radius-sm)]"
                            style={{
                                backgroundColor: theme === 'dark' ? 'transparent' : '#141918',
                                padding: theme === 'dark' ? '0' : '6px 12px',
                            }}
                        >
                            <img
                                src="/images/ayrus-logo.png"
                                alt="Logo AyrusDev"
                                width="114"
                                height="32"
                                loading="lazy"
                                className="h-8 w-auto"
                            />
                        </span>
                        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                            Portofolio personal {owner.name}, {owner.program} {owner.university}.
                        </p>
                    </div>

                    <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <a
                            href="#home"
                            className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                            style={{ color: 'var(--md-on-surface-variant)' }}
                        >
                            Beranda
                        </a>
                        <a
                            href="#about"
                            className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                            style={{ color: 'var(--md-on-surface-variant)' }}
                        >
                            Tentang Saya
                        </a>
                        <a
                            href="#portfolio"
                            className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                            style={{ color: 'var(--md-on-surface-variant)' }}
                        >
                            Portofolio
                        </a>
                        <a
                            href="#contact"
                            className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                            style={{ color: 'var(--md-on-surface-variant)' }}
                        >
                            Kontak
                        </a>
                        {github?.url && (
                            <a
                                href={github.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                                style={{ color: 'var(--md-primary)' }}
                            >
                                GitHub
                            </a>
                        )}
                        {whatsappHref && (
                            <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                                style={{ color: 'var(--md-primary)' }}
                            >
                                WhatsApp
                            </a>
                        )}
                    </nav>
                </div>

                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                        &copy; 2026 AyrusDev. All rights reserved.
                    </p>

                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                        style={{
                            borderColor: 'var(--md-outline-variant)',
                            color: 'var(--md-on-surface)',
                        }}
                    >
                        <span>Kembali ke Atas</span>
                        <ArrowUpIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </footer>
    );
}
