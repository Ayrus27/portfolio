import { useEffect, useRef } from 'react';
import { CloseIcon, ExternalLinkIcon, GithubIcon } from './Icons';
import { ProjectSchematic } from './ProjectSchematic';

export function ProjectDetailModal({ project, onClose }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return undefined;
        }

        if (project) {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else if (dialog.open) {
            dialog.close();
        }

        return undefined;
    }, [project]);

    if (!project) {
        return <dialog ref={dialogRef} className="hidden" />;
    }

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === dialogRef.current) {
                    onClose();
                }
            }}
            aria-labelledby="project-modal-title"
            className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-[var(--radius-lg)] border p-0 text-left"
            style={{
                backgroundColor: 'var(--md-surface)',
                color: 'var(--md-on-surface)',
                borderColor: 'var(--md-outline-variant)',
                boxShadow: 'var(--md-shadow-overlay)',
            }}
        >
            <div className="max-h-[85dvh] overflow-y-auto p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--md-outline-variant)' }}>
                    <div className="min-w-0">
                        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            {project.category} · {project.year}
                        </p>
                        <h3 id="project-modal-title" className="mt-1 font-display text-xl font-bold sm:text-2xl">
                            {project.title}
                        </h3>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup detail proyek"
                        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors hover:bg-[var(--md-surface-container)]"
                        style={{
                            borderColor: 'var(--md-outline-variant)',
                            color: 'var(--md-on-surface)',
                        }}
                    >
                        <CloseIcon className="w-5 h-5" />
                    </button>
                </div>

                <div
                    className={`mt-6 ${project.image_url ? 'aspect-video' : 'aspect-[16/10]'} w-full overflow-hidden rounded-[var(--radius-md)] border`}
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
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <ProjectSchematic variant={project.thumbnail_variant} title={project.title} />
                    )}
                </div>

                <div className="mt-6 space-y-6">
                    <div>
                        <h4 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            Latar Belakang
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--md-on-surface-variant)' }}>
                            {project.description}
                        </p>
                    </div>

                    {project.features?.length > 0 && (
                        <div>
                            <h4 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Fitur Utama
                            </h4>
                            <ul className="mt-2 space-y-2 text-sm" style={{ color: 'var(--md-on-surface)' }}>
                                {project.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-2.5">
                                        <span
                                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                                            style={{ backgroundColor: 'var(--md-primary)' }}
                                            aria-hidden="true"
                                        />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {project.architecture_notes && (
                        <div
                            className="rounded-[var(--radius-md)] border p-4"
                            style={{
                                backgroundColor: 'var(--md-surface-container-low)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <h4 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Catatan Arsitektur
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                {project.architecture_notes}
                            </p>
                        </div>
                    )}

                    <div>
                        <h4 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            Tech Stack
                        </h4>
                        <ul className="mt-2 flex flex-wrap gap-2">
                            {project.tech_stack?.map((tech) => (
                                <li
                                    key={tech}
                                    className="rounded-[var(--radius-xs)] px-2.5 py-1 font-mono text-xs font-medium"
                                    style={{
                                        backgroundColor: 'var(--md-secondary-container)',
                                        color: 'var(--md-on-secondary-container)',
                                    }}
                                >
                                    {tech}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {project.team_members?.length > 0 && (
                        <div>
                            <h4 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Anggota Kelompok ({project.team_members.length} Orang)
                            </h4>
                            <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                {project.team_members.map((member) => {
                                    const isOwner = member.name === 'Surya Subekti';
                                    return (
                                        <li
                                            key={`${member.nim ?? member.name}-${member.name}`}
                                            className="rounded-[var(--radius-sm)] border px-3.5 py-2.5"
                                            style={{
                                                backgroundColor: 'var(--md-surface-container-low)',
                                                borderColor: isOwner ? 'var(--md-primary)' : 'var(--md-outline-variant)',
                                            }}
                                        >
                                            <p className="text-sm font-semibold leading-snug" style={{ color: 'var(--md-on-surface)' }}>
                                                {member.name}
                                            </p>
                                            {member.nim && (
                                                <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--md-primary)' }}>
                                                    NIM {member.nim}
                                                </p>
                                            )}
                                            {member.role && (
                                                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                    {member.role}
                                                </p>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'var(--md-outline-variant)' }}>
                        <div className="flex flex-wrap gap-3">
                            {project.live_url ? (
                                <a
                                    href={project.live_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-semibold"
                                    style={{
                                        backgroundColor: 'var(--md-primary)',
                                        color: 'var(--md-on-primary)',
                                    }}
                                >
                                    <span>Kunjungi Live Demo</span>
                                    <ExternalLinkIcon className="w-4 h-4" />
                                </a>
                            ) : (
                                <span
                                    className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] border px-4 font-mono text-xs"
                                    style={{
                                        borderColor: 'var(--md-outline-variant)',
                                        color: 'var(--md-on-surface-variant)',
                                    }}
                                >
                                    Tautan live demo belum dipublikasikan
                                </span>
                            )}

                            {project.repo_url && (
                                <a
                                    href={project.repo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                    style={{
                                        borderColor: 'var(--md-outline)',
                                        color: 'var(--md-on-surface)',
                                    }}
                                >
                                    <GithubIcon className="w-4 h-4" />
                                    <span>Repositori GitHub</span>
                                </a>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-5 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                            style={{
                                borderColor: 'var(--md-outline)',
                                color: 'var(--md-on-surface)',
                            }}
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        </dialog>
    );
}
