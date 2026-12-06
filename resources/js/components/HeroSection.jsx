import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { ExternalLinkIcon, GithubIcon, WhatsAppIcon } from './Icons';

const HeroCanvas3D = lazy(() => import('./HeroCanvas3D'));

const CORE_STACK = ['Laravel', 'WordPress', 'Tailwind CSS', 'Figma', 'MySQL', 'ESP32'];
const HERO_ROLES = [
    'Junior Web Developer',
    'UI/UX',
    'WordPress',
    'Laravel & IoT',
];

function CanvasLoadingFallback() {
    return (
        <div
            className="mx-auto flex h-[390px] w-full max-w-2xl items-center justify-center sm:h-[450px] lg:h-[490px]"
            style={{ color: 'var(--md-on-surface-variant)' }}
        >
            <span className="font-mono text-xs">Memuat kartu 3D...</span>
        </div>
    );
}

function useReducedMotionPreference() {
    const [reduced, setReduced] = useState(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return false;
        }
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return undefined;
        }
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = (event) => setReduced(event.matches);
        mediaQuery.addEventListener('change', onChange);
        return () => mediaQuery.removeEventListener('change', onChange);
    }, []);

    return reduced;
}

export function HeroSection({ owner, social }) {
    const { theme } = useTheme();
    const github = social?.github;
    const whatsappHref = social?.whatsapp?.chat_url || social?.whatsapp?.url || '#contact';
    const isExternalWhatsapp = whatsappHref.startsWith('http') || whatsappHref.startsWith('/whatsapp');
    const prefersReducedMotion = useReducedMotionPreference();

    const [roleIndex, setRoleIndex] = useState(0);
    const [charCount, setCharCount] = useState(HERO_ROLES[0].length);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (prefersReducedMotion) {
            return undefined;
        }

        const currentRole = HERO_ROLES[roleIndex];
        let delay = isDeleting ? 38 : 68;

        if (!isDeleting && charCount === currentRole.length) {
            delay = 1900;
        } else if (isDeleting && charCount === 0) {
            delay = 280;
        }

        const timer = setTimeout(() => {
            if (!isDeleting && charCount < currentRole.length) {
                setCharCount((prev) => prev + 1);
            } else if (!isDeleting && charCount === currentRole.length) {
                setIsDeleting(true);
            } else if (isDeleting && charCount > 0) {
                setCharCount((prev) => prev - 1);
            } else {
                setIsDeleting(false);
                setRoleIndex((prev) => (prev + 1) % HERO_ROLES.length);
            }
        }, delay);

        return () => clearTimeout(timer);
    }, [charCount, isDeleting, prefersReducedMotion, roleIndex]);

    const displayedRole = prefersReducedMotion
        ? HERO_ROLES.join(' · ')
        : HERO_ROLES[roleIndex].slice(0, charCount);

    return (
        <section
            id="home"
            className="border-b pt-0 pb-12 sm:pb-16 lg:pb-20"
            style={{ borderColor: 'var(--md-outline-variant)' }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center">
                    <div className="w-full">
                        <Suspense fallback={<CanvasLoadingFallback />}>
                            <HeroCanvas3D theme={theme} owner={owner} />
                        </Suspense>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="mt-6 flex flex-col items-center text-center sm:mt-8"
                    >
                        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                            <span className="block" style={{ color: 'var(--md-primary)' }}>
                                Welcome to
                            </span>
                            <span className="block" style={{ color: 'var(--md-on-surface)' }}>
                                My Portfolio
                            </span>
                        </h1>

                        <p
                            className="mt-4 min-h-[1.75rem] font-sans text-base font-medium sm:text-lg"
                            style={{ color: 'var(--md-on-surface-variant)' }}
                            aria-live="off"
                        >
                            {displayedRole || '\u00A0'}
                            {!prefersReducedMotion && (
                                <span
                                    className="ml-0.5 inline-block h-4 w-0.5 align-middle"
                                    style={{ backgroundColor: 'var(--md-primary)' }}
                                    aria-hidden="true"
                                />
                            )}
                        </p>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-10 border-t pt-10 sm:mt-12 sm:pt-12"
                    style={{ borderColor: 'var(--md-outline-variant)' }}
                >
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
                        <div className="min-w-0 lg:col-span-8">
                            <p
                                className="font-mono text-xs uppercase tracking-wider"
                                style={{ color: 'var(--md-primary)' }}
                            >
                                01 / Welcome to AyrusDev
                            </p>

                            <h2 className="section-heading mt-3 max-w-3xl font-bold">
                                {owner.name}, Junior Web Developer yang terus belajar membangun web, UI/UX, dan proyek IoT.
                            </h2>

                            <p
                                className="mt-4 max-w-[62ch] text-base leading-relaxed sm:text-lg"
                                style={{ color: 'var(--md-on-surface-variant)' }}
                            >
                                Mahasiswa aktif {owner.program} di {owner.university}. Saat ini saya mendalami pembuatan website dengan Laravel, desain antarmuka UI/UX, pengelolaan WordPress, serta eksperimen proyek IoT sederhana menggunakan ESP32.
                            </p>

                            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Teknologi inti">
                                {CORE_STACK.map((tech) => (
                                    <li
                                        key={tech}
                                        className="rounded-[var(--radius-xs)] border px-3 py-1 font-mono text-xs"
                                        style={{
                                            backgroundColor: 'var(--md-surface-container-low)',
                                            borderColor: 'var(--md-outline-variant)',
                                            color: 'var(--md-on-surface-variant)',
                                        }}
                                    >
                                        {tech}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
                            <div className="flex flex-wrap items-center gap-3">
                                <a
                                    href="#portfolio"
                                    className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] px-6 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                                    style={{
                                        backgroundColor: 'var(--md-primary)',
                                        color: 'var(--md-on-primary)',
                                    }}
                                >
                                    Lihat Projek
                                </a>

                                <a
                                    href={whatsappHref}
                                    target={isExternalWhatsapp ? '_blank' : undefined}
                                    rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-6 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-[0.98]"
                                    style={{
                                        borderColor: 'var(--md-outline)',
                                        color: 'var(--md-on-surface)',
                                    }}
                                >
                                    <WhatsAppIcon className="w-4 h-4" />
                                    <span>Hubungi Saya</span>
                                </a>
                            </div>

                            {github?.url && (
                                <div className="flex flex-wrap items-center gap-3 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                                    <span className="font-mono text-xs uppercase tracking-wider">Find me:</span>
                                    <a
                                        href={github.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                                        style={{
                                            borderColor: 'var(--md-outline-variant)',
                                            color: 'var(--md-on-surface)',
                                        }}
                                    >
                                        <GithubIcon className="w-4 h-4" />
                                        <span>GitHub {github.handle}</span>
                                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
