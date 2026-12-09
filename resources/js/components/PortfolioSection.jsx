import { useRef, useState } from 'react';
import { CertificateLightbox } from './CertificateLightbox';
import { ExternalLinkIcon, GithubIcon, LayersIcon } from './Icons';
import { ProjectDetailModal } from './ProjectDetailModal';
import { ProjectSchematic } from './ProjectSchematic';

const TABS = [
    { id: 'projects', label: 'Projects' },
    { id: 'certificates', label: 'Certificates' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'tech-stack', label: 'Tech Stack' },
];

export function PortfolioSection({ projects, certificates, achievements, techStack }) {
    const [activeTab, setActiveTab] = useState('projects');
    const [selectedProject, setSelectedProject] = useState(null);
    const [selectedCertificate, setSelectedCertificate] = useState(null);
    const tabRefs = useRef([]);

    const handleTabKeyDown = (event, index) => {
        let nextIndex = index;
        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % TABS.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + TABS.length) % TABS.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = TABS.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        setActiveTab(TABS[nextIndex].id);
        tabRefs.current[nextIndex]?.focus();
    };

    const featuredProject = projects.find((project) => project.is_featured) || projects[0] || null;
    const secondaryProjects = projects.filter((project) => project.id !== featuredProject?.id);

    return (
        <section
            id="portfolio"
            aria-labelledby="portfolio-heading"
            className="border-b py-12 sm:py-16 lg:py-24"
            style={{
                backgroundColor: 'var(--md-surface-container-low)',
                borderColor: 'var(--md-outline-variant)',
            }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            04 / Portofolio
                        </p>
                        <h2 id="portfolio-heading" className="section-heading mt-2 font-bold">
                            Karya, Kredensial & Keahlian
                        </h2>
                    </div>

                    <div
                        role="tablist"
                        aria-label="Kategori portofolio"
                        className="flex flex-wrap gap-2 rounded-[var(--radius-md)] border p-1.5"
                        style={{
                            backgroundColor: 'var(--md-surface-container-lowest)',
                            borderColor: 'var(--md-outline-variant)',
                        }}
                    >
                        {TABS.map((tab, index) => {
                            const isSelected = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    ref={(el) => {
                                        tabRefs.current[index] = el;
                                    }}
                                    type="button"
                                    role="tab"
                                    id={`tab-${tab.id}`}
                                    aria-selected={isSelected}
                                    aria-controls={`panel-${tab.id}`}
                                    tabIndex={isSelected ? 0 : -1}
                                    onClick={() => setActiveTab(tab.id)}
                                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                                    className="min-h-11 rounded-[var(--radius-sm)] px-4 text-sm font-semibold transition-colors"
                                    style={{
                                        backgroundColor: isSelected ? 'var(--md-primary)' : 'transparent',
                                        color: isSelected ? 'var(--md-on-primary)' : 'var(--md-on-surface-variant)',
                                    }}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div
                    role="tabpanel"
                    id="panel-projects"
                    aria-labelledby="tab-projects"
                    hidden={activeTab !== 'projects'}
                    className="mt-10"
                >
                    {projects.length === 0 ? (
                        <div
                            className="rounded-[var(--radius-lg)] border p-8 text-center"
                            style={{
                                backgroundColor: 'var(--md-surface-container-lowest)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <p className="font-display text-lg font-bold">Belum ada proyek dipublikasikan</p>
                            <p className="mt-2 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                                Daftar proyek akan tampil otomatis setelah ditambahkan ke basis data.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {featuredProject && (
                                <article
                                    className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-lg)] border lg:grid-cols-12"
                                    style={{
                                        backgroundColor: 'var(--md-surface-container-lowest)',
                                        borderColor: 'var(--md-outline-variant)',
                                    }}
                                >
                                    <div
                                        className="aspect-[16/10] w-full overflow-hidden border-b lg:col-span-6 lg:aspect-auto lg:border-b-0 lg:border-r"
                                        style={{
                                            backgroundColor: 'var(--md-surface-container-low)',
                                            borderColor: 'var(--md-outline-variant)',
                                        }}
                                    >
                                        {featuredProject.image_url ? (
                                            <img
                                                src={featuredProject.image_url}
                                                alt={featuredProject.title}
                                                width="1024"
                                                height="571"
                                                loading="lazy"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <ProjectSchematic variant={featuredProject.thumbnail_variant} title={featuredProject.title} />
                                        )}
                                    </div>

                                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className="rounded-[var(--radius-xs)] px-2.5 py-1 font-mono text-xs font-medium"
                                                    style={{
                                                        backgroundColor: 'var(--md-primary-container)',
                                                        color: 'var(--md-on-primary-container)',
                                                    }}
                                                >
                                                    Featured Case
                                                </span>
                                                <span className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                    {featuredProject.category} · {featuredProject.year}
                                                </span>
                                            </div>

                                            <h3 className="mt-3 font-display text-xl font-bold sm:text-2xl">
                                                {featuredProject.title}
                                            </h3>

                                            <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                {featuredProject.summary}
                                            </p>

                                            <ul className="mt-5 flex flex-wrap gap-2">
                                                {featuredProject.tech_stack?.map((tech) => (
                                                    <li
                                                        key={tech}
                                                        className="rounded-[var(--radius-xs)] px-2.5 py-1 font-mono text-xs"
                                                        style={{
                                                            backgroundColor: 'var(--md-surface-container-low)',
                                                            color: 'var(--md-on-surface-variant)',
                                                        }}
                                                    >
                                                        {tech}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedProject(featuredProject)}
                                                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] px-5 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                                                style={{
                                                    backgroundColor: 'var(--md-primary)',
                                                    color: 'var(--md-on-primary)',
                                                }}
                                            >
                                                Lihat Detail
                                            </button>

                                            {featuredProject.live_url && (
                                                <a
                                                    href={featuredProject.live_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    aria-label={`Live Demo ${featuredProject.title}`}
                                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-[0.98]"
                                                    style={{
                                                        borderColor: 'var(--md-primary)',
                                                        color: 'var(--md-primary)',
                                                    }}
                                                >
                                                    <span>Live Demo</span>
                                                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                                                </a>
                                            )}

                                            {featuredProject.repo_url && (
                                                <a
                                                    href={featuredProject.repo_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    aria-label={`Repositori GitHub ${featuredProject.title}`}
                                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-[0.98]"
                                                    style={{
                                                        borderColor: 'var(--md-outline)',
                                                        color: 'var(--md-on-surface)',
                                                    }}
                                                >
                                                    <GithubIcon className="w-4 h-4" />
                                                    <span>GitHub</span>
                                                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            )}

                            {secondaryProjects.length > 0 && (
                                <div
                                    className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${
                                        secondaryProjects.length >= 3 ? 'lg:grid-cols-3' : ''
                                    }`}
                                >
                                    {secondaryProjects.map((project) => (
                                        <article
                                            key={project.id}
                                            className="flex flex-col overflow-hidden rounded-[var(--radius-md)] border"
                                            style={{
                                                backgroundColor: 'var(--md-surface-container-lowest)',
                                                borderColor: 'var(--md-outline-variant)',
                                            }}
                                        >
                                            <div
                                                className="aspect-video w-full overflow-hidden border-b"
                                                style={{
                                                    backgroundColor: 'var(--md-surface-container-low)',
                                                    borderColor: 'var(--md-outline-variant)',
                                                }}
                                            >
                                                {project.image_url ? (
                                                    <img
                                                        src={project.image_url}
                                                        alt={project.title}
                                                        width="1024"
                                                        height="571"
                                                        loading="lazy"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <ProjectSchematic variant={project.thumbnail_variant} title={project.title} />
                                                )}
                                            </div>

                                            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                                                <div>
                                                    <p className="font-mono text-xs" style={{ color: 'var(--md-primary)' }}>
                                                        {project.category} · {project.year}
                                                    </p>
                                                    <h3 className="mt-2 font-display text-lg font-bold leading-snug">
                                                        {project.title}
                                                    </h3>
                                                    <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                        {project.summary}
                                                    </p>

                                                    <ul className="mt-4 flex flex-wrap gap-1.5">
                                                        {project.tech_stack?.map((tech) => (
                                                            <li
                                                                key={tech}
                                                                className="rounded-[var(--radius-xs)] px-2 py-0.5 font-mono text-xs"
                                                                style={{
                                                                    backgroundColor: 'var(--md-surface-container-low)',
                                                                    color: 'var(--md-on-surface-variant)',
                                                                }}
                                                            >
                                                                {tech}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t pt-4" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedProject(project)}
                                                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-[0.98]"
                                                        style={{
                                                            borderColor: 'var(--md-outline)',
                                                            color: 'var(--md-on-surface)',
                                                        }}
                                                    >
                                                        Lihat Detail
                                                    </button>

                                                    {project.live_url && (
                                                        <a
                                                            href={project.live_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={`Live Demo ${project.title}`}
                                                            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-3.5 text-sm font-semibold active:scale-[0.98] ${
                                                                project.repo_url
                                                                    ? 'border transition-colors hover:bg-[var(--md-surface-container)]'
                                                                    : 'transition-opacity hover:opacity-90'
                                                            }`}
                                                            style={
                                                                project.repo_url
                                                                    ? {
                                                                          borderColor: 'var(--md-primary)',
                                                                          color: 'var(--md-primary)',
                                                                      }
                                                                    : {
                                                                          backgroundColor: 'var(--md-primary)',
                                                                          color: 'var(--md-on-primary)',
                                                                      }
                                                            }
                                                        >
                                                            <span>Live Demo</span>
                                                            <ExternalLinkIcon className="w-3.5 h-3.5" />
                                                        </a>
                                                    )}

                                                    {project.repo_url && (
                                                        <a
                                                            href={project.repo_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={`Repositori GitHub ${project.title}`}
                                                            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                                                            style={{
                                                                backgroundColor: 'var(--md-primary)',
                                                                color: 'var(--md-on-primary)',
                                                            }}
                                                        >
                                                            <GithubIcon className="w-4 h-4" />
                                                            <span>GitHub</span>
                                                            <ExternalLinkIcon className="w-3.5 h-3.5" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div
                    role="tabpanel"
                    id="panel-certificates"
                    aria-labelledby="tab-certificates"
                    hidden={activeTab !== 'certificates'}
                    className="mt-10"
                >
                    {certificates.length === 0 ? (
                        <div
                            className="rounded-[var(--radius-lg)] border p-8 sm:p-10"
                            style={{
                                backgroundColor: 'var(--md-surface-container-lowest)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Status Data: Kosong (0 Entri)
                            </p>
                            <h3 className="mt-2 font-display text-xl font-bold">
                                Sertifikat kompetensi belum ditambahkan
                            </h3>
                            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                Hanya sertifikat resmi yang memiliki penerbit dan tautan verifikasi valid yang akan ditampilkan di bagian ini. Silakan periksa kembali daftar proyek atau hubungi Surya Subekti untuk meminta lampiran CV terbaru.
                            </p>
                            <div className="mt-5">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('projects')}
                                    className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                    style={{ borderColor: 'var(--md-outline)' }}
                                >
                                    Kembali ke Projects
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            {certificates.map((cert) => (
                                <article
                                    key={cert.id}
                                    className="flex flex-col overflow-hidden rounded-[var(--radius-md)] border"
                                    style={{
                                        backgroundColor: 'var(--md-surface-container-lowest)',
                                        borderColor: 'var(--md-outline-variant)',
                                    }}
                                >
                                    {cert.image_url && (
                                        <div
                                            className="aspect-[16/11] w-full overflow-hidden border-b p-2"
                                            style={{
                                                backgroundColor: 'var(--md-surface-container-low)',
                                                borderColor: 'var(--md-outline-variant)',
                                            }}
                                        >
                                            <img
                                                src={cert.image_url}
                                                alt={`Pratinjau ${cert.title}`}
                                                width="640"
                                                height="440"
                                                loading="lazy"
                                                className="h-full w-full rounded-[var(--radius-xs)] object-contain"
                                            />
                                        </div>
                                    )}

                                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                                        <div>
                                            <p className="font-mono text-xs" style={{ color: 'var(--md-primary)' }}>
                                                {cert.issuer} {cert.issued_at ? `· ${cert.issued_at}` : ''}
                                            </p>
                                            <h3 className="mt-2 font-display text-lg font-bold leading-snug">
                                                {cert.title}
                                            </h3>
                                        </div>
                                        <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedCertificate(cert)}
                                                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                                style={{ borderColor: 'var(--md-outline)' }}
                                            >
                                                Lihat Sertifikat
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>

                <div
                    role="tabpanel"
                    id="panel-achievements"
                    aria-labelledby="tab-achievements"
                    hidden={activeTab !== 'achievements'}
                    className="mt-10"
                >
                    {achievements.length === 0 ? (
                        <div
                            className="rounded-[var(--radius-lg)] border p-8 sm:p-10"
                            style={{
                                backgroundColor: 'var(--md-surface-container-lowest)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Status Data: Kosong (0 Entri)
                            </p>
                            <h3 className="mt-2 font-display text-xl font-bold">
                                Daftar pencapaian resmi belum ditambahkan
                            </h3>
                            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                Pencapaian akademik, kompetisi, atau kontribusi organisasi akan ditampilkan di sini setelah catatan terverifikasi dimasukkan ke basis data.
                            </p>
                            <div className="mt-5">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('tech-stack')}
                                    className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                    style={{ borderColor: 'var(--md-outline)' }}
                                >
                                    Lihat Tech Stack
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6">
                            {achievements.map((item) => (
                                <article
                                    key={item.id}
                                    className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-lg)] border md:grid-cols-12"
                                    style={{
                                        backgroundColor: 'var(--md-surface-container-lowest)',
                                        borderColor: 'var(--md-outline-variant)',
                                    }}
                                >
                                    {item.image_url && (
                                        <div
                                            className="aspect-[16/11] w-full overflow-hidden border-b p-3 md:col-span-5 md:border-b-0 md:border-r"
                                            style={{
                                                backgroundColor: 'var(--md-surface-container-low)',
                                                borderColor: 'var(--md-outline-variant)',
                                            }}
                                        >
                                            <img
                                                src={item.image_url}
                                                alt={`Sertifikat ${item.title}`}
                                                width="640"
                                                height="440"
                                                loading="lazy"
                                                className="h-full w-full rounded-[var(--radius-xs)] object-contain"
                                            />
                                        </div>
                                    )}

                                    <div className={`flex flex-col justify-between p-6 ${item.image_url ? 'md:col-span-7' : 'md:col-span-12'}`}>
                                        <div>
                                            <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                                {item.organizer} · {item.year}
                                            </p>
                                            <h3 className="mt-2 font-display text-xl font-bold leading-snug">
                                                {item.title}
                                            </h3>
                                            {item.description && (
                                                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>

                                        {(item.image_url || item.credential_url) && (
                                            <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedCertificate({
                                                            title: item.title,
                                                            issuer: item.organizer,
                                                            issued_at: item.year,
                                                            image_url: item.image_url,
                                                            credential_url: item.credential_url,
                                                        })
                                                    }
                                                    className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                                    style={{ borderColor: 'var(--md-outline)' }}
                                                >
                                                    Lihat Sertifikat
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>

                <div
                    role="tabpanel"
                    id="panel-tech-stack"
                    aria-labelledby="tab-tech-stack"
                    hidden={activeTab !== 'tech-stack'}
                    className="mt-10"
                >
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {techStack.map((group) => (
                            <section
                                key={group.category}
                                className="rounded-[var(--radius-md)] border p-6"
                                style={{
                                    backgroundColor: 'var(--md-surface-container-lowest)',
                                    borderColor: 'var(--md-outline-variant)',
                                }}
                            >
                                <div className="flex items-center gap-2.5">
                                    <span
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)]"
                                        style={{
                                            backgroundColor: 'var(--md-primary-container)',
                                            color: 'var(--md-on-primary-container)',
                                        }}
                                    >
                                        <LayersIcon className="w-4 h-4" />
                                    </span>
                                    <h3 className="font-display text-lg font-bold">{group.category}</h3>
                                </div>
                                <p className="mt-2 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                                    {group.description}
                                </p>

                                <ul className="mt-5 divide-y border-t" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                    {group.items.map((tech) => (
                                        <li
                                            key={tech.name}
                                            className="flex items-center justify-between gap-4 py-3 text-sm"
                                            style={{ borderColor: 'var(--md-outline-variant)' }}
                                        >
                                            <span className="font-semibold">{tech.name}</span>
                                            <span className="font-mono text-xs text-right" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                {tech.role}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                </div>
            </div>

            <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
            <CertificateLightbox certificate={selectedCertificate} onClose={() => setSelectedCertificate(null)} />
        </section>
    );
}
