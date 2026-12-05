import { motion } from 'framer-motion';
import { WhatsAppIcon } from './Icons';

export function AboutSection({ owner, education, experience, stats, social }) {
    const whatsappHref = social?.whatsapp?.chat_url || social?.whatsapp?.url || '#contact';
    const isExternalWhatsapp = whatsappHref.startsWith('http') || whatsappHref.startsWith('/whatsapp');
    const statItems = [
        { label: 'Projects', sublabel: 'Karya yang dibuat', value: stats.projects_count },
        { label: 'Certificates', sublabel: 'Skill tervalidasi', value: stats.certificates_count },
        { label: 'Awards', sublabel: 'Pencapaian diraih', value: stats.achievements_count },
    ];

    return (
        <section
            id="about"
            className="border-b py-12 sm:py-16 lg:py-24"
            style={{
                backgroundColor: 'var(--md-surface-container-low)',
                borderColor: 'var(--md-outline-variant)',
            }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4 }}
                        className="min-w-0 lg:col-span-5"
                    >
                        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            02 / Tentang Saya
                        </p>
                        <h2 className="section-heading mt-2 font-bold">
                            Profil & Latar Belakang
                        </h2>

                        <div className="mt-6 flex items-center gap-4">
                            {owner.avatar_url ? (
                                <img
                                    src={owner.avatar_url}
                                    alt={`Foto profil ${owner.name}`}
                                    width="64"
                                    height="64"
                                    className="h-16 w-16 rounded-[var(--radius-md)] object-cover object-top border"
                                    style={{ borderColor: 'var(--md-outline-variant)' }}
                                />
                            ) : (
                                <div
                                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[var(--radius-md)] border font-display text-lg font-bold"
                                    style={{
                                        backgroundColor: 'var(--md-primary-container)',
                                        color: 'var(--md-on-primary-container)',
                                        borderColor: 'var(--md-outline-variant)',
                                    }}
                                    aria-label={`Monogram ${owner.name}`}
                                >
                                    {owner.initials}
                                </div>
                            )}

                            <div className="min-w-0">
                                <p className="font-display text-lg font-bold" style={{ color: 'var(--md-on-surface)' }}>
                                    {owner.name}
                                </p>
                                <p className="text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                                    {owner.role}
                                </p>
                                {!owner.avatar_url && (
                                    <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                        [Foto profil belum diunggah]
                                    </p>
                                )}
                            </div>
                        </div>

                        <p className="mt-5 max-w-[60ch] text-base leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                            {owner.bio}
                        </p>

                        <dl className="mt-8 grid grid-cols-3 gap-3 border-t pt-6" style={{ borderColor: 'var(--md-outline-variant)' }}>
                            {statItems.map((item) => (
                                <div key={item.label} className="min-w-0">
                                    <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-on-surface-variant)' }}>
                                        {item.label}
                                    </dt>
                                    <dd className="mt-1 font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--md-on-surface)' }}>
                                        {item.value}
                                    </dd>
                                    <dd className="mt-0.5 text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                        {item.sublabel}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <a
                                href="#portfolio"
                                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] px-5 text-sm font-semibold transition-opacity hover:opacity-90"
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
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-5 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                style={{
                                    borderColor: 'var(--md-outline)',
                                    color: 'var(--md-on-surface)',
                                }}
                            >
                                <WhatsAppIcon className="w-4 h-4" />
                                <span>Hubungi Saya</span>
                            </a>
                        </div>
                    </motion.div>

                    <div className="min-w-0 space-y-10 lg:col-span-7">
                        <div>
                            <h3 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Education
                            </h3>
                            <ul className="mt-4 divide-y border-y" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                {education.map((item) => (
                                    <li
                                        key={`${item.institution}-${item.degree}`}
                                        className="flex items-start gap-4 py-5"
                                        style={{ borderColor: 'var(--md-outline-variant)' }}
                                    >
                                        {item.logo_url ? (
                                            <img
                                                src={item.logo_url}
                                                alt={`Logo ${item.institution}`}
                                                width="48"
                                                height="48"
                                                className="h-12 w-12 shrink-0 rounded-[var(--radius-sm)] object-contain border p-1.5"
                                                style={{
                                                    backgroundColor: '#FFFFFF',
                                                    borderColor: 'var(--md-outline-variant)',
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border font-mono text-xs font-medium"
                                                style={{
                                                    backgroundColor: 'var(--md-surface-container-lowest)',
                                                    borderColor: 'var(--md-outline-variant)',
                                                    color: 'var(--md-primary)',
                                                }}
                                                title="Logo institusi belum diunggah"
                                            >
                                                [{item.short_code}]
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <h4 className="font-display text-base font-bold sm:text-lg">
                                                    {item.institution}
                                                </h4>
                                                <span className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                    {item.period}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-sm font-semibold" style={{ color: 'var(--md-primary)' }}>
                                                {item.degree}
                                            </p>
                                            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                {item.summary}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Experience
                            </h3>
                            <ul className="mt-4 divide-y border-y" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                {experience.map((item) => (
                                    <li
                                        key={`${item.organization}-${item.role}`}
                                        className="flex items-start gap-4 py-5"
                                        style={{ borderColor: 'var(--md-outline-variant)' }}
                                    >
                                        {item.logo_url ? (
                                            <img
                                                src={item.logo_url}
                                                alt={`Logo ${item.organization}`}
                                                width="48"
                                                height="48"
                                                loading="lazy"
                                                className="h-12 w-12 shrink-0 rounded-[var(--radius-sm)] object-contain border p-1.5"
                                                style={{
                                                    backgroundColor: '#FFFFFF',
                                                    borderColor: 'var(--md-outline-variant)',
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border font-mono text-[11px] font-medium text-center leading-tight px-1"
                                                style={{
                                                    backgroundColor: 'var(--md-surface-container-lowest)',
                                                    borderColor: 'var(--md-outline-variant)',
                                                    color: 'var(--md-on-surface-variant)',
                                                }}
                                            >
                                                {item.short_code}
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <h4 className="font-display text-base font-bold sm:text-lg">
                                                    {item.role}
                                                </h4>
                                                <span className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                    {item.period}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-sm font-medium" style={{ color: 'var(--md-primary)' }}>
                                                {item.organization}
                                            </p>
                                            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                                {item.summary}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
