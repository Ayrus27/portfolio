import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { CloseIcon, MenuIcon, MoonIcon, SunIcon, WhatsAppIcon } from './Icons';

const NAV_ITEMS = [
    { id: 'home', label: 'Home', href: '#home' },
    { id: 'about', label: 'About', href: '#about' },
    { id: 'portfolio', label: 'Portfolio', href: '#portfolio' },
    { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Header({ social }) {
    const { theme, toggleTheme } = useTheme();
    const [activeId, setActiveId] = useState('home');
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const menuTriggerRef = useRef(null);
    const mobileCloseRef = useRef(null);

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 12);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
        if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    setActiveId(visible[0].target.id);
                }
            },
            { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4] },
        );

        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!mobileOpen) {
            return undefined;
        }

        mobileCloseRef.current?.focus();

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
                menuTriggerRef.current?.focus();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    const closeMobileMenu = () => {
        setMobileOpen(false);
        menuTriggerRef.current?.focus();
    };

    const nextThemeLabel = theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap';
    const whatsappHref = social?.whatsapp?.chat_url || social?.whatsapp?.url || '#contact';
    const isExternalWhatsapp = whatsappHref.startsWith('http') || whatsappHref.startsWith('/whatsapp');

    return (
        <>
            <a href="#main-content" className="skip-link">
                Lewati ke konten utama
            </a>

            <header
                className={`sticky top-0 z-40 border-b transition-colors ${
                    scrolled ? 'glass-nav' : ''
                }`}
                style={{
                    backgroundColor: scrolled ? undefined : 'var(--md-surface)',
                    borderColor: scrolled ? 'var(--md-outline-variant)' : 'transparent',
                    boxShadow: scrolled ? '0 1px 0 0 var(--md-outline-variant)' : 'none',
                }}
            >
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
                    <a
                        href="#home"
                        aria-label="AyrusDev Beranda"
                        className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] transition-opacity hover:opacity-90"
                        style={{
                            backgroundColor: theme === 'dark' ? 'transparent' : '#141918',
                            padding: theme === 'dark' ? '4px 6px' : '6px 12px',
                        }}
                    >
                        <img
                            src="/images/ayrus-logo.png"
                            alt="Logo AyrusDev"
                            width="114"
                            height="32"
                            className="h-7 w-auto sm:h-8"
                        />
                    </a>

                    <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
                        {NAV_ITEMS.map((item) => {
                            const isActive = activeId === item.id;
                            return (
                                <a
                                    key={item.id}
                                    href={item.href}
                                    aria-current={isActive ? 'location' : undefined}
                                    className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3.5 text-sm font-medium transition-colors"
                                    style={{
                                        color: isActive ? 'var(--md-primary)' : 'var(--md-on-surface-variant)',
                                        backgroundColor: isActive ? 'var(--md-primary-container)' : 'transparent',
                                    }}
                                >
                                    {item.label}
                                </a>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={nextThemeLabel}
                            title={nextThemeLabel}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] border transition-colors hover:bg-[var(--md-surface-container)] active:scale-95"
                            style={{
                                borderColor: 'var(--md-outline-variant)',
                                color: 'var(--md-on-surface)',
                                backgroundColor: 'var(--md-surface-container-low)',
                            }}
                        >
                            {theme === 'dark' ? (
                                <SunIcon className="w-5 h-5" />
                            ) : (
                                <MoonIcon className="w-5 h-5" />
                            )}
                        </button>

                        <a
                            href={whatsappHref}
                            target={isExternalWhatsapp ? '_blank' : undefined}
                            rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
                            className="hidden sm:inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                            style={{
                                backgroundColor: 'var(--md-primary)',
                                color: 'var(--md-on-primary)',
                            }}
                        >
                            <WhatsAppIcon className="w-4 h-4" />
                            <span>Hubungi Saya</span>
                        </a>

                        <button
                            ref={menuTriggerRef}
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-expanded={mobileOpen}
                            aria-controls="mobile-navigation-drawer"
                            className="inline-flex md:hidden min-h-11 min-w-11 items-center gap-2 rounded-[var(--radius-sm)] border px-3 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)] active:scale-95"
                            style={{
                                borderColor: 'var(--md-outline-variant)',
                                color: 'var(--md-on-surface)',
                                backgroundColor: 'var(--md-surface-container-low)',
                            }}
                        >
                            <MenuIcon className="w-4 h-4" />
                            <span>Menu</span>
                        </button>
                    </div>
                </div>
            </header>

            {mobileOpen && (
                <div
                    id="mobile-navigation-drawer"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu navigasi mobile"
                    className="fixed inset-0 z-50 md:hidden flex justify-end"
                >
                    <div
                        className="fixed inset-0"
                        style={{ backgroundColor: 'var(--md-scrim)' }}
                        onClick={closeMobileMenu}
                    />
                    <div
                        className="relative z-10 flex h-full w-full max-w-xs flex-col justify-between border-l p-6"
                        style={{
                            backgroundColor: 'var(--md-surface)',
                            borderColor: 'var(--md-outline-variant)',
                            boxShadow: 'var(--md-shadow-overlay)',
                        }}
                    >
                        <div>
                            <div className="flex items-center justify-between pb-6 border-b" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                <span
                                    className="inline-flex items-center rounded-[var(--radius-sm)]"
                                    style={{
                                        backgroundColor: theme === 'dark' ? 'transparent' : '#141918',
                                        padding: theme === 'dark' ? '2px 4px' : '6px 10px',
                                    }}
                                >
                                    <img
                                        src="/images/ayrus-logo.png"
                                        alt="Logo AyrusDev"
                                        width="107"
                                        height="30"
                                        className="h-7 w-auto"
                                    />
                                </span>
                                <button
                                    ref={mobileCloseRef}
                                    type="button"
                                    onClick={closeMobileMenu}
                                    aria-label="Tutup menu"
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] border transition-colors hover:bg-[var(--md-surface-container)]"
                                    style={{
                                        borderColor: 'var(--md-outline-variant)',
                                        color: 'var(--md-on-surface)',
                                    }}
                                >
                                    <CloseIcon className="w-5 h-5" />
                                </button>
                            </div>

                            <nav aria-label="Menu mobile" className="mt-6 flex flex-col gap-2">
                                {NAV_ITEMS.map((item) => {
                                    const isActive = activeId === item.id;
                                    return (
                                        <a
                                            key={item.id}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            aria-current={isActive ? 'location' : undefined}
                                            className="flex min-h-12 items-center justify-between rounded-[var(--radius-sm)] px-4 text-base font-medium transition-colors"
                                            style={{
                                                backgroundColor: isActive ? 'var(--md-primary-container)' : 'var(--md-surface-container-low)',
                                                color: isActive ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                                            }}
                                        >
                                            <span>{item.label}</span>
                                        </a>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="pt-6 border-t" style={{ borderColor: 'var(--md-outline-variant)' }}>
                            <a
                                href={whatsappHref}
                                target={isExternalWhatsapp ? '_blank' : undefined}
                                rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-semibold"
                                style={{
                                    backgroundColor: 'var(--md-primary)',
                                    color: 'var(--md-on-primary)',
                                }}
                            >
                                <WhatsAppIcon className="w-4 h-4" />
                                <span>Hubungi Saya</span>
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
