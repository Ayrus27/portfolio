import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { ExternalLinkIcon, GithubIcon } from './Icons';

const HeroCanvas3D = lazy(() => import('./HeroCanvas3D'));

const CORE_STACK = ['Laravel', 'React', 'Vite', 'Tailwind CSS', 'Three.js', 'ESP32'];

function CanvasLoadingFallback() {
    return (
        <div
            className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-lg)] border p-6"
            style={{
                backgroundColor: 'var(--md-surface-container-low)',
                borderColor: 'var(--md-outline-variant)',
                color: 'var(--md-on-surface-variant)',
            }}
        >
            <span className="font-mono text-xs">Memuat visual 3D...</span>
        </div>
    );
}

export function HeroSection({ owner, social }) {
    const { theme } = useTheme();
    const github = social?.github;

    return (
        <section
            id="home"
            className="border-b py-12 sm:py-16 lg:py-24"
            style={{ borderColor: 'var(--md-outline-variant)' }}
        >
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="min-w-0 lg:col-span-7"
                >
                    <p
                        className="font-mono text-xs uppercase tracking-wider"
                        style={{ color: 'var(--md-primary)' }}
                    >
                        01 / Welcome to AyrusDev
                    </p>

                    <h1 className="hero-display mt-3 font-bold">
                        {owner.name}, merancang aplikasi web full-stack dan sistem terstruktur.
                    </h1>

                    <p
                        className="mt-5 max-w-[62ch] text-base leading-relaxed sm:text-lg"
                        style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                        Mahasiswa {owner.program} di {owner.university}. Berfokus pada pengembangan backend Laravel, antarmuka React, prototipe IoT ESP32, dan eksplorasi 3D di browser.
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

                    <div className="mt-8 flex flex-wrap items-center gap-3">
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
                            href="#contact"
                            className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] border px-6 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-[0.98]"
                            style={{
                                borderColor: 'var(--md-outline)',
                                color: 'var(--md-on-surface)',
                            }}
                        >
                            Hubungi Saya
                        </a>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                        <span className="font-mono text-xs uppercase tracking-wider">Find me:</span>
                        {github?.url && (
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
                        )}
                    </div>
                </motion.div>

                <div className="min-w-0 lg:col-span-5">
                    <div className="mx-auto w-full max-w-md lg:max-w-none">
                        <Suspense fallback={<CanvasLoadingFallback />}>
                            <HeroCanvas3D theme={theme} />
                        </Suspense>
                    </div>
                </div>
            </div>
        </section>
    );
}
