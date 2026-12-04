import { AlertIcon, CheckCircleIcon, CloseIcon } from './Icons';

export function Snackbar({ notification, onDismiss }) {
    if (!notification) {
        return null;
    }

    const isError = notification.type === 'error';

    return (
        <div
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-50"
        >
            <div
                className="flex items-start gap-3 px-4 py-3.5 rounded-[var(--radius-md)] border"
                style={{
                    backgroundColor: isError ? 'var(--md-error-container)' : 'var(--md-primary-container)',
                    color: isError ? 'var(--md-on-error-container)' : 'var(--md-on-primary-container)',
                    borderColor: isError ? 'var(--md-error)' : 'var(--md-primary)',
                    boxShadow: 'var(--md-shadow-overlay)',
                }}
            >
                {isError ? (
                    <AlertIcon className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                    <CheckCircleIcon className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <p className="text-sm font-medium leading-snug flex-1">
                    {notification.message}
                </p>
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Tutup notifikasi"
                    className="min-w-11 min-h-11 -mr-2 -my-2 inline-flex items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-black/10 active:scale-95"
                >
                    <CloseIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
