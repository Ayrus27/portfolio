import { useRef, useState } from 'react';
import { GuestbookPanel } from './GuestbookPanel';
import { ExternalLinkIcon, GithubIcon, MailIcon, WhatsAppIcon } from './Icons';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ social, initialComments, onNotify }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [honeypot, setHoneypot] = useState('');
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [lastWhatsappUrl, setLastWhatsappUrl] = useState(null);

    const whatsapp = social?.whatsapp;
    const whatsappEndpoint = whatsapp?.url || '/whatsapp';
    const directWhatsappUrl = whatsapp?.chat_url || whatsappEndpoint;

    const nameRef = useRef(null);
    const emailRef = useRef(null);
    const messageRef = useRef(null);

    const focusFirstError = (mappedErrors) => {
        if (mappedErrors.name) {
            nameRef.current?.focus();
        } else if (mappedErrors.email) {
            emailRef.current?.focus();
        } else if (mappedErrors.message) {
            messageRef.current?.focus();
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) {
            return;
        }

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const trimmedMessage = message.trim();
        const plainName = trimmedName.replace(/<[^>]*>/g, '').trim();
        const plainMessage = trimmedMessage.replace(/<[^>]*>/g, '').trim();

        const nextErrors = {};
        if (plainName.length < 2) {
            nextErrors.name = 'Nama lengkap minimal 2 karakter.';
        }
        if (!EMAIL_PATTERN.test(trimmedEmail)) {
            nextErrors.email = 'Masukkan alamat email yang valid (contoh: nama@domain.com).';
        }
        if (plainMessage.length < 10) {
            nextErrors.message = 'Pesan minimal 10 karakter agar maksud Anda jelas.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            focusFirstError(nextErrors);
            return;
        }

        const whatsappText = [
            'Halo Surya Subekti (AyrusDev),',
            '',
            `Nama: ${plainName}`,
            `Email: ${trimmedEmail}`,
            `Pesan: ${plainMessage}`,
        ].join('\n');
        const whatsappUrl = `${whatsappEndpoint}${whatsappEndpoint.includes('?') ? '&' : '?'}text=${encodeURIComponent(whatsappText)}`;
        const openedWindow = !honeypot ? window.open(whatsappUrl, '_blank', 'noopener,noreferrer') : null;

        setSubmitting(true);
        setErrors({});

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                keepalive: true,
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    name: trimmedName,
                    email: trimmedEmail,
                    message: trimmedMessage,
                    website: honeypot || null,
                }),
            });

            const payload = await response.json();

            if (!response.ok) {
                if (response.status === 422 && payload.errors) {
                    const mapped = {};
                    Object.entries(payload.errors).forEach(([key, messages]) => {
                        mapped[key] = messages[0];
                    });
                    setErrors(mapped);
                    focusFirstError(mapped);
                    return;
                }
                throw new Error(payload.message || 'Pesan gagal dikirim.');
            }

            setName('');
            setEmail('');
            setMessage('');
            setLastWhatsappUrl(whatsappUrl);
            onNotify?.({
                type: 'success',
                message: openedWindow
                    ? 'Pesan tersimpan dan dialihkan ke WhatsApp Surya Subekti.'
                    : 'Pesan tersimpan. Klik tombol Buka Chat WhatsApp di bawah untuk melanjutkan ke WhatsApp.',
            });
        } catch (error) {
            onNotify?.({
                type: 'error',
                message: error.message || 'Gagal mengirim pesan. Periksa koneksi Anda lalu coba lagi.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const socialEntries = [
        social?.whatsapp ? { key: 'whatsapp', ...social.whatsapp } : null,
        social?.github ? { key: 'github', ...social.github } : null,
        social?.instagram ? { key: 'instagram', ...social.instagram } : null,
        social?.linkedin ? { key: 'linkedin', ...social.linkedin } : null,
    ].filter(Boolean);

    const errorList = Object.values(errors);

    return (
        <section
            id="contact"
            aria-labelledby="contact-heading"
            className="border-b py-12 sm:py-16 lg:py-24"
            style={{ borderColor: 'var(--md-outline-variant)' }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                        05 / Kontak & Komunitas
                    </p>
                    <h2 id="contact-heading" className="section-heading mt-2 font-bold">
                        Hubungi Saya atau Tinggalkan Komentar
                    </h2>
                    <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                        Terbuka untuk peluang kerja, kolaborasi proyek aplikasi web, maupun diskusi teknis seputar sistem informasi dan IoT.
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="min-w-0 space-y-6 lg:col-span-5">
                        <div
                            className="rounded-[var(--radius-lg)] border p-6 sm:p-8"
                            style={{
                                backgroundColor: 'var(--md-surface-container-lowest)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <div className="flex items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                <div className="flex items-center gap-2.5">
                                    <WhatsAppIcon className="w-5 h-5" />
                                    <h3 className="font-display text-xl font-bold">Hubungi Saya</h3>
                                </div>
                                <span className="font-mono text-xs" style={{ color: 'var(--md-primary)' }}>
                                    Terkoneksi WhatsApp
                                </span>
                            </div>

                            {errorList.length > 0 && (
                                <div
                                    role="alert"
                                    className="mt-4 rounded-[var(--radius-sm)] border px-4 py-3 text-xs font-medium"
                                    style={{
                                        backgroundColor: 'var(--md-error-container)',
                                        color: 'var(--md-on-error-container)',
                                        borderColor: 'var(--md-error)',
                                    }}
                                >
                                    Terdapat {errorList.length} kolom yang perlu diperbaiki sebelum pesan dikirim.
                                </div>
                            )}

                            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                                <div className="hidden" aria-hidden="true">
                                    <label htmlFor="contact-website">Situs web</label>
                                    <input
                                        id="contact-website"
                                        type="text"
                                        tabIndex={-1}
                                        autoComplete="off"
                                        value={honeypot}
                                        onChange={(e) => setHoneypot(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="contact-name" className="block text-sm font-semibold">
                                        Nama <span style={{ color: 'var(--md-error)' }}>*</span>
                                    </label>
                                    <input
                                        ref={nameRef}
                                        id="contact-name"
                                        type="text"
                                        autoComplete="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Nama lengkap Anda"
                                        aria-invalid={Boolean(errors.name)}
                                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                                        className="mt-1.5 w-full min-h-11 rounded-[var(--radius-sm)] border px-3.5 py-2 text-sm"
                                        style={{
                                            backgroundColor: 'var(--md-surface)',
                                            borderColor: errors.name ? 'var(--md-error)' : 'var(--md-outline)',
                                            color: 'var(--md-on-surface)',
                                        }}
                                    />
                                    {errors.name && (
                                        <p id="contact-name-error" role="alert" className="mt-1.5 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="contact-email" className="block text-sm font-semibold">
                                        Email <span style={{ color: 'var(--md-error)' }}>*</span>
                                    </label>
                                    <input
                                        ref={emailRef}
                                        id="contact-email"
                                        type="email"
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="nama@email.com"
                                        aria-invalid={Boolean(errors.email)}
                                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                                        className="mt-1.5 w-full min-h-11 rounded-[var(--radius-sm)] border px-3.5 py-2 text-sm"
                                        style={{
                                            backgroundColor: 'var(--md-surface)',
                                            borderColor: errors.email ? 'var(--md-error)' : 'var(--md-outline)',
                                            color: 'var(--md-on-surface)',
                                        }}
                                    />
                                    {errors.email && (
                                        <p id="contact-email-error" role="alert" className="mt-1.5 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="contact-message" className="block text-sm font-semibold">
                                        Pesan <span style={{ color: 'var(--md-error)' }}>*</span>
                                    </label>
                                    <textarea
                                        ref={messageRef}
                                        id="contact-message"
                                        rows={4}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Tuliskan kebutuhan proyek, tawaran kerja, atau pertanyaan Anda..."
                                        aria-invalid={Boolean(errors.message)}
                                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                                        className="mt-1.5 w-full rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-sm"
                                        style={{
                                            backgroundColor: 'var(--md-surface)',
                                            borderColor: errors.message ? 'var(--md-error)' : 'var(--md-outline)',
                                            color: 'var(--md-on-surface)',
                                        }}
                                    />
                                    {errors.message && (
                                        <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                                            {errors.message}
                                        </p>
                                    )}
                                </div>

                                <div className="pt-1">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-5 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                                        style={{
                                            backgroundColor: 'var(--md-primary)',
                                            color: 'var(--md-on-primary)',
                                        }}
                                    >
                                        <WhatsAppIcon className="w-4 h-4" />
                                        <span>{submitting ? 'Menghubungkan ke WhatsApp...' : 'Kirim Pesan via WhatsApp'}</span>
                                    </button>
                                </div>

                                {lastWhatsappUrl && (
                                    <div
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-3 text-xs"
                                        style={{
                                            backgroundColor: 'var(--md-surface-container-low)',
                                            borderColor: 'var(--md-outline-variant)',
                                            color: 'var(--md-on-surface-variant)',
                                        }}
                                    >
                                        <span>Siap dikirim ke WhatsApp Surya Subekti.</span>
                                        <a
                                            href={lastWhatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-11 items-center gap-1.5 font-semibold"
                                            style={{ color: 'var(--md-primary)' }}
                                        >
                                            <span>Buka Chat WhatsApp</span>
                                            <ExternalLinkIcon className="w-3.5 h-3.5" />
                                        </a>
                                    </div>
                                )}
                            </form>

                            <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--md-outline-variant)' }}>
                                <a
                                    href={directWhatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                                    style={{
                                        borderColor: 'var(--md-outline)',
                                        color: 'var(--md-on-surface)',
                                    }}
                                >
                                    <WhatsAppIcon className="w-4 h-4" />
                                    <span>Chat Langsung via WhatsApp</span>
                                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                                </a>
                            </div>
                        </div>

                        <div
                            className="rounded-[var(--radius-lg)] border p-6"
                            style={{
                                backgroundColor: 'var(--md-surface-container-low)',
                                borderColor: 'var(--md-outline-variant)',
                            }}
                        >
                            <h3 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                                Find Me
                            </h3>
                            <ul className="mt-4 space-y-2.5">
                                {socialEntries.map((item) => (
                                    <li key={item.label}>
                                        {item.url ? (
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex min-h-11 items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                                                style={{
                                                    backgroundColor: 'var(--md-surface-container-lowest)',
                                                    borderColor: 'var(--md-outline-variant)',
                                                    color: 'var(--md-on-surface)',
                                                }}
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    {item.key === 'whatsapp' && <WhatsAppIcon className="w-4 h-4" />}
                                                    {item.key === 'github' && <GithubIcon className="w-4 h-4" />}
                                                    {item.key !== 'whatsapp' && item.key !== 'github' && <MailIcon className="w-4 h-4" />}
                                                    <span>{item.label}</span>
                                                </span>
                                                <span className="flex items-center gap-1.5 font-mono text-xs" style={{ color: 'var(--md-primary)' }}>
                                                    <span>{item.handle || 'Kunjungi'}</span>
                                                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                                                </span>
                                            </a>
                                        ) : (
                                            <div
                                                className="flex min-h-11 items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-2 text-sm"
                                                style={{
                                                    backgroundColor: 'var(--md-surface-container-lowest)',
                                                    borderColor: 'var(--md-outline-variant)',
                                                    color: 'var(--md-on-surface-variant)',
                                                }}
                                            >
                                                <span className="font-medium">{item.label}</span>
                                                <span className="font-mono text-xs">Tautan belum ditautkan</span>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="min-w-0 lg:col-span-7">
                        <GuestbookPanel initialComments={initialComments} onNotify={onNotify} />
                    </div>
                </div>
            </div>
        </section>
    );
}
