export function ProjectSchematic({ variant, title }) {
    const label = `Diagram arsitektur ${title}`;

    if (variant === 'school-portal') {
        return (
            <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
                <rect width="400" height="250" fill="var(--md-surface-container-low)" />
                <rect x="28" y="28" width="344" height="194" rx="10" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-lowest)" />
                <line x1="28" y1="62" x2="372" y2="62" stroke="var(--md-outline-variant)" />
                <circle cx="48" cy="45" r="4.5" fill="var(--md-primary)" />
                <rect x="64" y="40" width="84" height="10" rx="3" fill="var(--md-surface-container-high)" />
                <rect x="48" y="80" width="136" height="122" rx="6" stroke="var(--md-primary)" strokeWidth="1.5" fill="var(--md-primary-container)" fillOpacity="0.45" />
                <rect x="64" y="96" width="80" height="10" rx="3" fill="var(--md-primary)" />
                <rect x="64" y="116" width="104" height="8" rx="3" fill="var(--md-on-primary-container)" fillOpacity="0.35" />
                <rect x="64" y="132" width="90" height="8" rx="3" fill="var(--md-on-primary-container)" fillOpacity="0.35" />
                <rect x="200" y="80" width="152" height="54" rx="6" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="200" y="148" width="152" height="54" rx="6" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <path d="M218 107h76M218 175h96" stroke="var(--md-primary)" strokeWidth="2" strokeLinecap="round" />
            </svg>
        );
    }

    if (variant === 'monitoring-matrix') {
        return (
            <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
                <rect width="400" height="250" fill="var(--md-surface-container-low)" />
                <rect x="28" y="28" width="344" height="194" rx="10" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-lowest)" />
                <path d="M56 178 122 142 186 154 256 98 334 78" stroke="var(--md-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="56" cy="178" r="5" fill="var(--md-primary)" />
                <circle cx="122" cy="142" r="5" fill="var(--md-primary)" />
                <circle cx="186" cy="154" r="5" fill="var(--md-primary)" />
                <circle cx="256" cy="98" r="5" fill="var(--md-primary)" />
                <circle cx="334" cy="78" r="6" fill="var(--md-primary-container)" stroke="var(--md-primary)" strokeWidth="2" />
                <line x1="48" y1="196" x2="352" y2="196" stroke="var(--md-outline-variant)" />
                <line x1="48" y1="64" x2="48" y2="196" stroke="var(--md-outline-variant)" />
            </svg>
        );
    }

    if (variant === 'asset-ledger') {
        return (
            <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
                <rect width="400" height="250" fill="var(--md-surface-container-low)" />
                <rect x="34" y="34" width="332" height="182" rx="10" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-lowest)" />
                <rect x="52" y="54" width="296" height="32" rx="5" fill="var(--md-primary-container)" />
                <rect x="52" y="98" width="296" height="28" rx="5" stroke="var(--md-outline-variant)" />
                <rect x="52" y="136" width="296" height="28" rx="5" stroke="var(--md-outline-variant)" />
                <rect x="52" y="174" width="296" height="28" rx="5" stroke="var(--md-outline-variant)" />
                <circle cx="72" cy="70" r="5" fill="var(--md-primary)" />
                <line x1="90" y1="70" x2="195" y2="70" stroke="var(--md-on-primary-container)" strokeWidth="2" strokeLinecap="round" />
                <line x1="68" y1="112" x2="210" y2="112" stroke="var(--md-outline)" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="68" y1="150" x2="175" y2="150" stroke="var(--md-outline)" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="68" y1="188" x2="230" y2="188" stroke="var(--md-outline)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    if (variant === 'mobile-pos') {
        return (
            <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
                <rect width="400" height="250" fill="var(--md-surface-container-low)" />
                <rect x="54" y="28" width="112" height="194" rx="14" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
                <rect x="92" y="38" width="36" height="5" rx="2.5" fill="var(--md-outline-variant)" />
                <rect x="68" y="54" width="84" height="22" rx="4" fill="var(--md-primary-container)" />
                <line x1="76" y1="65" x2="124" y2="65" stroke="var(--md-on-primary-container)" strokeWidth="2" strokeLinecap="round" />
                <rect x="68" y="86" width="38" height="34" rx="5" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="114" y="86" width="38" height="34" rx="5" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="68" y="128" width="38" height="34" rx="5" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="114" y="128" width="38" height="34" rx="5" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="68" y="174" width="84" height="30" rx="6" fill="var(--md-primary)" />
                <line x1="84" y1="189" x2="136" y2="189" stroke="var(--md-surface-container-lowest)" strokeWidth="2" strokeLinecap="round" />
                <line x1="166" y1="125" x2="208" y2="125" stroke="var(--md-primary)" strokeWidth="2" strokeDasharray="4 4" />
                <circle cx="187" cy="125" r="7" fill="var(--md-primary-container)" stroke="var(--md-primary)" strokeWidth="2" />
                <rect x="208" y="42" width="138" height="166" rx="10" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-lowest)" />
                <rect x="224" y="58" width="66" height="8" rx="3" fill="var(--md-primary)" />
                <circle cx="322" cy="62" r="4" fill="var(--md-primary)" />
                <rect x="226" y="106" width="18" height="26" rx="3" fill="var(--md-primary-container)" />
                <rect x="252" y="94" width="18" height="38" rx="3" fill="var(--md-primary-container)" />
                <rect x="278" y="100" width="18" height="32" rx="3" fill="var(--md-primary-container)" />
                <rect x="304" y="80" width="18" height="52" rx="3" fill="var(--md-primary)" />
                <line x1="224" y1="138" x2="330" y2="138" stroke="var(--md-outline-variant)" />
                <line x1="224" y1="156" x2="296" y2="156" stroke="var(--md-outline)" strokeWidth="2" strokeLinecap="round" />
                <line x1="224" y1="172" x2="318" y2="172" stroke="var(--md-outline-variant)" strokeWidth="2" strokeLinecap="round" />
                <line x1="224" y1="188" x2="278" y2="188" stroke="var(--md-outline-variant)" strokeWidth="2" strokeLinecap="round" />
            </svg>
        );
    }

    if (variant === 'grade-calculator') {
        return (
            <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
                <rect width="400" height="250" fill="var(--md-surface-container-low)" />
                <rect x="28" y="30" width="154" height="190" rx="10" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
                <rect x="44" y="46" width="122" height="34" rx="6" fill="var(--md-primary-container)" />
                <line x1="56" y1="63" x2="108" y2="63" stroke="var(--md-on-primary-container)" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="148" cy="63" r="6" fill="var(--md-primary)" />
                <rect x="44" y="92" width="56" height="24" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="110" y="92" width="56" height="24" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="44" y="124" width="56" height="24" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="110" y="124" width="56" height="24" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="44" y="160" width="122" height="42" rx="6" fill="var(--md-primary)" />
                <line x1="72" y1="181" x2="138" y2="181" stroke="var(--md-surface-container-lowest)" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="182" y1="125" x2="216" y2="125" stroke="var(--md-primary)" strokeWidth="2" strokeDasharray="4 4" />
                <circle cx="199" cy="125" r="7" fill="var(--md-primary-container)" stroke="var(--md-primary)" strokeWidth="2" />
                <rect x="216" y="30" width="156" height="190" rx="10" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-lowest)" />
                <rect x="230" y="46" width="128" height="26" rx="5" fill="var(--md-primary-container)" />
                <line x1="242" y1="59" x2="306" y2="59" stroke="var(--md-on-primary-container)" strokeWidth="2" strokeLinecap="round" />
                <rect x="322" y="53" width="24" height="12" rx="3" fill="var(--md-primary)" />
                <rect x="230" y="82" width="128" height="26" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <line x1="242" y1="95" x2="298" y2="95" stroke="var(--md-outline)" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="322" y1="95" x2="346" y2="95" stroke="var(--md-primary)" strokeWidth="2" strokeLinecap="round" />
                <rect x="230" y="116" width="128" height="26" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <line x1="242" y1="129" x2="308" y2="129" stroke="var(--md-outline)" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="322" y1="129" x2="346" y2="129" stroke="var(--md-primary)" strokeWidth="2" strokeLinecap="round" />
                <rect x="230" y="150" width="128" height="26" rx="4" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <line x1="242" y1="163" x2="290" y2="163" stroke="var(--md-outline)" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="322" y1="163" x2="346" y2="163" stroke="var(--md-primary)" strokeWidth="2" strokeLinecap="round" />
                <rect x="230" y="186" width="128" height="20" rx="4" fill="var(--md-primary-container)" fillOpacity="0.65" />
                <line x1="242" y1="196" x2="318" y2="196" stroke="var(--md-primary)" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
        );
    }

    if (variant === 'wordpress-catering') {
        return (
            <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
                <rect width="400" height="250" fill="var(--md-surface-container-low)" />
                <rect x="28" y="24" width="344" height="202" rx="10" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-lowest)" />
                <line x1="28" y1="56" x2="372" y2="56" stroke="var(--md-outline-variant)" />
                <circle cx="48" cy="40" r="5" fill="var(--md-primary)" />
                <rect x="62" y="35" width="76" height="10" rx="3" fill="var(--md-primary-container)" />
                <rect x="282" y="32" width="72" height="16" rx="8" fill="var(--md-primary)" />
                <line x1="296" y1="40" x2="340" y2="40" stroke="var(--md-surface-container-lowest)" strokeWidth="2" strokeLinecap="round" />
                <rect x="44" y="68" width="54" height="16" rx="8" fill="var(--md-primary-container)" />
                <rect x="106" y="68" width="58" height="16" rx="8" stroke="var(--md-outline-variant)" />
                <rect x="172" y="68" width="58" height="16" rx="8" stroke="var(--md-outline-variant)" />
                <rect x="238" y="68" width="62" height="16" rx="8" stroke="var(--md-outline-variant)" />
                <rect x="44" y="96" width="96" height="114" rx="7" stroke="var(--md-primary)" strokeWidth="1.5" fill="var(--md-surface-container-low)" />
                <rect x="52" y="104" width="80" height="48" rx="5" fill="var(--md-primary-container)" />
                <circle cx="92" cy="128" r="14" stroke="var(--md-primary)" strokeWidth="2" fill="var(--md-surface-container-lowest)" />
                <line x1="54" y1="166" x2="116" y2="166" stroke="var(--md-on-surface)" strokeWidth="2" strokeLinecap="round" />
                <line x1="54" y1="180" x2="96" y2="180" stroke="var(--md-outline)" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="54" y="192" width="76" height="10" rx="4" fill="var(--md-primary)" />
                <rect x="152" y="96" width="96" height="114" rx="7" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="160" y="104" width="80" height="48" rx="5" fill="var(--md-primary-container)" fillOpacity="0.65" />
                <circle cx="200" cy="128" r="14" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
                <line x1="162" y1="166" x2="224" y2="166" stroke="var(--md-on-surface)" strokeWidth="2" strokeLinecap="round" />
                <line x1="162" y1="180" x2="206" y2="180" stroke="var(--md-outline)" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="162" y="192" width="76" height="10" rx="4" fill="var(--md-primary-container)" />
                <rect x="260" y="96" width="96" height="114" rx="7" stroke="var(--md-outline-variant)" fill="var(--md-surface-container-low)" />
                <rect x="268" y="104" width="80" height="48" rx="5" fill="var(--md-primary-container)" fillOpacity="0.65" />
                <circle cx="308" cy="128" r="14" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
                <line x1="270" y1="166" x2="332" y2="166" stroke="var(--md-on-surface)" strokeWidth="2" strokeLinecap="round" />
                <line x1="270" y1="180" x2="314" y2="180" stroke="var(--md-outline)" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="270" y="192" width="76" height="10" rx="4" fill="var(--md-primary-container)" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 400 250" width="400" height="250" className="h-full w-full" fill="none" role="img" aria-label={label}>
            <rect width="400" height="250" fill="var(--md-surface-container-low)" />
            <rect x="145" y="72" width="110" height="106" rx="10" stroke="var(--md-primary)" strokeWidth="2" fill="var(--md-surface-container-lowest)" />
            <rect x="168" y="95" width="64" height="60" rx="6" fill="var(--md-primary-container)" />
            <circle cx="200" cy="125" r="11" fill="var(--md-primary)" />
            <path d="M92 92h53M92 125h53M92 158h53M255 92h53M255 125h53M255 158h53" stroke="var(--md-outline)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="76" cy="92" r="8" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
            <circle cx="76" cy="125" r="8" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
            <circle cx="76" cy="158" r="8" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
            <circle cx="324" cy="92" r="8" stroke="var(--md-outline)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
            <circle cx="324" cy="125" r="8" stroke="var(--md-primary)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
            <circle cx="324" cy="158" r="8" stroke="var(--md-outline)" strokeWidth="1.75" fill="var(--md-surface-container-lowest)" />
        </svg>
    );
}
