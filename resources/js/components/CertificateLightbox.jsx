import { useEffect, useRef } from 'react';
import { CloseIcon, ExternalLinkIcon } from './Icons';

export function CertificateLightbox({ certificate, onClose }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return undefined;
        }

        if (certificate) {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else if (dialog.open) {
            dialog.close();
        }

        return undefined;
    }, [certificate]);

    if (!certificate) {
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
            aria-labelledby="certificate-modal-title"
            className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-[var(--radius-lg)] border p-0 text-left"
            style={{
                backgroundColor: 'var(--md-surface)',
                color: 'var(--md-on-surface)',
                borderColor: 'var(--md-outline-variant)',
                boxShadow: 'var(--md-shadow-overlay)',
            }}
        >
            <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--md-outline-variant)' }}>
                    <div>
                        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--md-primary)' }}>
                            {certificate.issuer} {certificate.issued_at ? `· ${certificate.issued_at}` : ''}
                        </p>
                        <h3 id="certificate-modal-title" className="mt-1 font-display text-xl font-bold">
                            {certificate.title}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup pratinjau sertifikat"
                        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors hover:bg-[var(--md-surface-container)]"
                        style={{ borderColor: 'var(--md-outline-variant)' }}
                    >
                        <CloseIcon className="w-5 h-5" />
                    </button>
                </div>

                {certificate.image_url ? (
                    <img
                        src={certificate.image_url}
                        alt={`Sertifikat ${certificate.title}`}
                        width="800"
                        height="560"
                        className="mt-6 max-h-[60dvh] w-full rounded-[var(--radius-md)] border object-contain"
                        style={{
                            backgroundColor: 'var(--md-surface-container-low)',
                            borderColor: 'var(--md-outline-variant)',
                        }}
                    />
                ) : (
                    <div
                        className="mt-6 rounded-[var(--radius-md)] border p-8 text-center font-mono text-sm"
                        style={{
                            backgroundColor: 'var(--md-surface-container-low)',
                            borderColor: 'var(--md-outline-variant)',
                            color: 'var(--md-on-surface-variant)',
                        }}
                    >
                        Berkas gambar sertifikat belum dilampirkan.
                    </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    {certificate.credential_url ? (
                        <a
                            href={certificate.credential_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] px-4 text-sm font-semibold"
                            style={{
                                backgroundColor: 'var(--md-primary)',
                                color: 'var(--md-on-primary)',
                            }}
                        >
                            <span>
                                {certificate.credential_url.startsWith('http')
                                    ? 'Verifikasi Kredensial'
                                    : 'Buka Dokumen PDF'}
                            </span>
                            <ExternalLinkIcon className="w-4 h-4" />
                        </a>
                    ) : (
                        <span className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                            Tautan verifikasi tidak tersedia
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-5 text-sm font-semibold"
                        style={{ borderColor: 'var(--md-outline)' }}
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </dialog>
    );
}
