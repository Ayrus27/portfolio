function SvgBase({ children, className = 'w-5 h-5' }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {children}
        </svg>
    );
}

export function SunIcon({ className }) {
    return (
        <SvgBase className={className}>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5V5M12 19v2.5M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2.5 12H5M19 12h2.5M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
        </SvgBase>
    );
}

export function MoonIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z" />
        </SvgBase>
    );
}

export function MenuIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M4 7h16M4 12h16M4 17h10" />
        </SvgBase>
    );
}

export function CloseIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M6 6l12 12M18 6 6 18" />
        </SvgBase>
    );
}

export function ArrowUpIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M12 19V5M6 11l6-6 6 6" />
        </SvgBase>
    );
}

export function ExternalLinkIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M15 4h5v5M10 14 20 4M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
        </SvgBase>
    );
}

export function GithubIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </SvgBase>
    );
}

export function MailIcon({ className }) {
    return (
        <SvgBase className={className}>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m4 7 8 6 8-6" />
        </SvgBase>
    );
}

export function CheckCircleIcon({ className }) {
    return (
        <SvgBase className={className}>
            <circle cx="12" cy="12" r="9" />
            <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        </SvgBase>
    );
}

export function AlertIcon({ className }) {
    return (
        <SvgBase className={className}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16.5h.01" />
        </SvgBase>
    );
}

export function RefreshIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M20 6v5h-5M4 18v-5h5" />
            <path d="M5.6 9A7.5 7.5 0 0 1 18.7 7.3L20 11M18.4 15a7.5 7.5 0 0 1-13.1 1.7L4 13" />
        </SvgBase>
    );
}

export function UploadIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M12 15V4M7 9l5-5 5 5" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </SvgBase>
    );
}

export function MusicIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M9 18V5l11-2v13" />
            <circle cx="6.5" cy="18" r="2.5" />
            <circle cx="17.5" cy="16" r="2.5" />
        </SvgBase>
    );
}

export function LayersIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
            <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
        </SvgBase>
    );
}

export function WhatsAppIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.5L4 20l1.1-3.3A8.5 8.5 0 1 1 20 11.5Z" />
            <path d="M9.2 8.8c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.5-.1.7l-.5.6c-.1.2-.1.4 0 .6a5.8 5.8 0 0 0 2.6 2.6c.2.1.4.1.6 0l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.5-2.5.2-1.8-.5-4.3-2.5-5.3-4.6-.5-1.1-.6-2.2-.1-3.1Z" />
        </SvgBase>
    );
}

export function BookOpenIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M2 6a2 2 0 0 1 2-2h5a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4a2 2 0 0 1-2-2V6Z" />
            <path d="M22 6a2 2 0 0 0-2-2h-5a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h6a2 2 0 0 0 2-2V6Z" />
        </SvgBase>
    );
}

export function StarIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z" />
        </SvgBase>
    );
}

export function UsersIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </SvgBase>
    );
}

export function UserCheckIcon({ className }) {
    return (
        <SvgBase className={className}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="m16 11 2 2 4-4" />
        </SvgBase>
    );
}
