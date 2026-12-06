import { useRef, useState } from 'react';
import { useRealtimeComments } from '../hooks/useRealtimeComments';
import { AlertIcon, RefreshIcon, UploadIcon } from './Icons';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const TARGET_COMPRESSED_BYTES = 300 * 1024;

async function compressImageIfPossible(file) {
    if (typeof createImageBitmap !== 'function' && typeof Image === 'undefined') {
        return file;
    }

    try {
        const image = await new Promise((resolve, reject) => {
            const img = new Image();
            const objectUrl = URL.createObjectURL(file);
            img.onload = () => {
                URL.revokeObjectURL(objectUrl);
                resolve(img);
            };
            img.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                reject(new Error('Gagal membaca gambar'));
            };
            img.src = objectUrl;
        });

        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(image.width || 1, image.height || 1));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return file;
        }
        ctx.drawImage(image, 0, 0, width, height);

        const mimeType = 'image/webp';
        let quality = 0.82;
        let blob = await new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));

        if (!blob) {
            return file;
        }

        while (blob.size > TARGET_COMPRESSED_BYTES && quality > 0.45) {
            quality -= 0.12;
            const nextBlob = await new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));
            if (!nextBlob) {
                break;
            }
            blob = nextBlob;
        }

        return new File([blob], 'avatar.webp', { type: blob.type || 'image/webp' });
    } catch {
        return file;
    }
}

function getInitials(name) {
    const parts = String(name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) {
        return '?';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function GuestbookPanel({ initialComments, onNotify }) {
    const {
        items,
        total,
        hasMore,
        loading,
        loadingMore,
        fetchError,
        connectionStatus,
        loadMore,
        refresh,
        mergeIncomingComment,
    } = useRealtimeComments(initialComments);

    const [authorName, setAuthorName] = useState('');
    const [body, setBody] = useState('');
    const [honeypot, setHoneypot] = useState('');
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(null);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const nameInputRef = useRef(null);
    const bodyInputRef = useRef(null);
    const fileInputRef = useRef(null);

    const handleAvatarChange = async (event) => {
        const selected = event.target.files?.[0];
        if (!selected) {
            return;
        }

        if (!ALLOWED_IMAGE_TYPES.includes(selected.type)) {
            setErrors((prev) => ({
                ...prev,
                avatar: 'Format foto tidak didukung. Pilih gambar JPG, PNG, atau WebP.',
            }));
            event.target.value = '';
            return;
        }

        if (selected.size > MAX_UPLOAD_BYTES) {
            setErrors((prev) => ({
                ...prev,
                avatar: 'Ukuran gambar melebihi batas maksimal 5 MB.',
            }));
            event.target.value = '';
            return;
        }

        setErrors((prev) => {
            const next = { ...prev };
            delete next.avatar;
            return next;
        });

        const processedFile = await compressImageIfPossible(selected);
        if (avatarPreviewUrl) {
            URL.revokeObjectURL(avatarPreviewUrl);
        }
        setAvatarFile(processedFile);
        setAvatarPreviewUrl(URL.createObjectURL(processedFile));
    };

    const clearAvatar = () => {
        if (avatarPreviewUrl) {
            URL.revokeObjectURL(avatarPreviewUrl);
        }
        setAvatarFile(null);
        setAvatarPreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) {
            return;
        }

        const nextErrors = {};
        if (authorName.trim().length < 2) {
            nextErrors.author_name = 'Nama pengirim minimal 2 karakter.';
        }
        if (body.trim().length < 3) {
            nextErrors.body = 'Komentar minimal 3 karakter.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            if (nextErrors.author_name) {
                nameInputRef.current?.focus();
            } else if (nextErrors.body) {
                bodyInputRef.current?.focus();
            }
            return;
        }

        setSubmitting(true);
        setErrors({});

        try {
            const formData = new FormData();
            formData.append('author_name', authorName.trim());
            formData.append('body', body.trim());
            if (honeypot) {
                formData.append('website', honeypot);
            }
            if (avatarFile) {
                formData.append('avatar', avatarFile);
            }

            const response = await fetch('/api/comments', {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: formData,
            });

            const payload = await response.json();

            if (!response.ok) {
                if (response.status === 422 && payload.errors) {
                    const mapped = {};
                    Object.entries(payload.errors).forEach(([key, messages]) => {
                        mapped[key] = messages[0];
                    });
                    setErrors(mapped);
                    if (mapped.author_name) {
                        nameInputRef.current?.focus();
                    } else if (mapped.body) {
                        bodyInputRef.current?.focus();
                    }
                    return;
                }
                throw new Error(payload.message || 'Gagal mengirim komentar.');
            }

            mergeIncomingComment(payload.data, payload.total);
            setAuthorName('');
            setBody('');
            clearAvatar();
            onNotify?.({
                type: 'success',
                message: payload.message || 'Komentar Anda berhasil dipublikasikan.',
            });
        } catch (error) {
            onNotify?.({
                type: 'error',
                message: error.message || 'Terjadi kendala saat mengirim komentar. Silakan coba lagi.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const isReconnecting = connectionStatus === 'reconnecting';

    return (
        <div
            className="flex flex-col rounded-[var(--radius-lg)] border p-6 sm:p-8"
            style={{
                backgroundColor: 'var(--md-surface-container-lowest)',
                borderColor: 'var(--md-outline-variant)',
            }}
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--md-outline-variant)' }}>
                <div>
                    <h3 className="font-display text-xl font-bold">
                        Komentar ({total})
                    </h3>
                    <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                        {isReconnecting
                            ? 'Koneksi realtime komentar terputus. Mencoba menghubungkan ulang...'
                            : connectionStatus === 'polling'
                                ? 'Sinkronisasi otomatis komentar aktif'
                                : connectionStatus === 'disconnected'
                                    ? 'Mode sinkronisasi manual'
                                    : 'Kanal realtime komentar aktif'}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refresh}
                    disabled={loading}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)] disabled:opacity-50"
                    style={{
                        borderColor: 'var(--md-outline-variant)',
                        color: 'var(--md-on-surface)',
                    }}
                >
                    <RefreshIcon className="w-4 h-4" />
                    <span>{loading ? 'Memuat...' : 'Muat ulang'}</span>
                </button>
            </div>

            {isReconnecting && (
                <div
                    role="status"
                    className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-3 text-sm"
                    style={{
                        backgroundColor: 'var(--md-error-container)',
                        color: 'var(--md-on-error-container)',
                        borderColor: 'var(--md-error)',
                    }}
                >
                    <div className="flex items-center gap-2">
                        <AlertIcon className="w-4 h-4 shrink-0" />
                        <span>Koneksi realtime komentar terputus. Mencoba menghubungkan ulang...</span>
                    </div>
                    <button
                        type="button"
                        onClick={refresh}
                        className="min-h-11 shrink-0 rounded-[var(--radius-xs)] px-3 font-semibold underline"
                    >
                        Coba lagi
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="hidden" aria-hidden="true">
                    <label htmlFor="comment-website">Situs web</label>
                    <input
                        id="comment-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                    />
                </div>

                <div>
                    <label htmlFor="comment-author" className="block text-sm font-semibold">
                        Nama <span style={{ color: 'var(--md-error)' }}>*</span>
                    </label>
                    <input
                        ref={nameInputRef}
                        id="comment-author"
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="Nama Anda"
                        aria-invalid={Boolean(errors.author_name)}
                        aria-describedby={errors.author_name ? 'comment-author-error' : undefined}
                        className="mt-1.5 w-full min-h-11 rounded-[var(--radius-sm)] border px-3.5 py-2 text-sm"
                        style={{
                            backgroundColor: 'var(--md-surface)',
                            borderColor: errors.author_name ? 'var(--md-error)' : 'var(--md-outline)',
                            color: 'var(--md-on-surface)',
                        }}
                    />
                    {errors.author_name && (
                        <p id="comment-author-error" role="alert" className="mt-1.5 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                            {errors.author_name}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor="comment-body" className="block text-sm font-semibold">
                        Komentar <span style={{ color: 'var(--md-error)' }}>*</span>
                    </label>
                    <textarea
                        ref={bodyInputRef}
                        id="comment-body"
                        rows={3}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Tulis tanggapan, masukan, atau sapaan Anda..."
                        aria-invalid={Boolean(errors.body)}
                        aria-describedby={errors.body ? 'comment-body-error' : undefined}
                        className="mt-1.5 w-full rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-sm"
                        style={{
                            backgroundColor: 'var(--md-surface)',
                            borderColor: errors.body ? 'var(--md-error)' : 'var(--md-outline)',
                            color: 'var(--md-on-surface)',
                        }}
                    />
                    {errors.body && (
                        <p id="comment-body-error" role="alert" className="mt-1.5 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                            {errors.body}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor="comment-avatar" className="block text-sm font-semibold">
                        Foto Profil (Opsional, JPG/PNG/WebP maks. 5 MB)
                    </label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                        <label
                            htmlFor="comment-avatar"
                            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border px-4 text-sm font-medium transition-colors hover:bg-[var(--md-surface-container)]"
                            style={{
                                borderColor: 'var(--md-outline)',
                                backgroundColor: 'var(--md-surface-container-low)',
                                color: 'var(--md-on-surface)',
                            }}
                        >
                            <UploadIcon className="w-4 h-4" />
                            <span>{avatarFile ? 'Ganti Foto' : 'Pilih Foto'}</span>
                        </label>
                        <input
                            ref={fileInputRef}
                            id="comment-avatar"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarChange}
                            className="sr-only"
                        />

                        {avatarPreviewUrl && (
                            <div className="flex items-center gap-2.5">
                                <img
                                    src={avatarPreviewUrl}
                                    alt="Pratinjau foto profil"
                                    width="40"
                                    height="40"
                                    className="h-10 w-10 rounded-[var(--radius-sm)] object-cover border"
                                    style={{ borderColor: 'var(--md-outline-variant)' }}
                                />
                                <button
                                    type="button"
                                    onClick={clearAvatar}
                                    className="min-h-11 px-2 text-xs font-semibold underline"
                                    style={{ color: 'var(--md-error)' }}
                                >
                                    Hapus foto
                                </button>
                            </div>
                        )}
                    </div>
                    {errors.avatar && (
                        <p role="alert" className="mt-1.5 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                            {errors.avatar}
                        </p>
                    )}
                </div>

                <div className="pt-1">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-sm)] px-5 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                        style={{
                            backgroundColor: 'var(--md-primary)',
                            color: 'var(--md-on-primary)',
                        }}
                    >
                        {submitting ? 'Mengirim Komentar...' : 'Kirim Komentar'}
                    </button>
                </div>
            </form>

            <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--md-outline-variant)' }}>
                {loading && items.length === 0 ? (
                    <p className="py-6 text-center text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                        Memuat komentar...
                    </p>
                ) : fetchError && items.length === 0 ? (
                    <div
                        role="alert"
                        className="rounded-[var(--radius-md)] border p-4 text-sm"
                        style={{
                            backgroundColor: 'var(--md-error-container)',
                            color: 'var(--md-on-error-container)',
                            borderColor: 'var(--md-error)',
                        }}
                    >
                        <p className="font-semibold">Gagal memuat komentar</p>
                        <p className="mt-1">{fetchError}</p>
                        <button
                            type="button"
                            onClick={refresh}
                            className="mt-3 inline-flex min-h-11 items-center rounded-[var(--radius-xs)] border px-3 text-xs font-semibold"
                            style={{ borderColor: 'currentColor' }}
                        >
                            Coba lagi
                        </button>
                    </div>
                ) : items.length === 0 ? (
                    <div
                        className="rounded-[var(--radius-md)] border p-6 text-center"
                        style={{
                            backgroundColor: 'var(--md-surface-container-low)',
                            borderColor: 'var(--md-outline-variant)',
                        }}
                    >
                        <p className="font-display text-base font-bold">Belum ada komentar</p>
                        <p className="mt-1 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                            Tinggalkan komentar atau umpan balik pertama Anda menggunakan formulir di atas.
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {items.map((comment) => (
                            <li
                                key={comment.id}
                                className="flex items-start gap-3.5 rounded-[var(--radius-md)] border p-4"
                                style={{
                                    backgroundColor: 'var(--md-surface-container-low)',
                                    borderColor: 'var(--md-outline-variant)',
                                }}
                            >
                                {comment.avatar_url ? (
                                    <img
                                        src={comment.avatar_url}
                                        alt={`Avatar ${comment.author_name}`}
                                        width="40"
                                        height="40"
                                        loading="lazy"
                                        className="h-10 w-10 shrink-0 rounded-[var(--radius-sm)] object-cover border"
                                        style={{ borderColor: 'var(--md-outline-variant)' }}
                                    />
                                ) : (
                                    <div
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] font-display text-xs font-bold"
                                        style={{
                                            backgroundColor: 'var(--md-secondary-container)',
                                            color: 'var(--md-on-secondary-container)',
                                        }}
                                        aria-hidden="true"
                                    >
                                        {getInitials(comment.author_name)}
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-semibold text-sm">{comment.author_name}</p>
                                            {comment.is_owner && (
                                                <span
                                                    className="rounded-[var(--radius-xs)] px-2 py-0.5 font-mono text-[11px] font-medium"
                                                    style={{
                                                        backgroundColor: 'var(--md-primary-container)',
                                                        color: 'var(--md-on-primary-container)',
                                                    }}
                                                >
                                                    AyrusDev Owner
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-mono text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                                            {comment.created_at_human}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                                        {comment.body}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {hasMore && (
                    <div className="mt-5">
                        <button
                            type="button"
                            onClick={loadMore}
                            disabled={loadingMore}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)] disabled:opacity-50"
                            style={{ borderColor: 'var(--md-outline)' }}
                        >
                            {loadingMore ? 'Memuat komentar lainnya...' : 'Lihat komentar lainnya'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
