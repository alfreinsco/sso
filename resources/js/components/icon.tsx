import type { SVGProps } from 'react';

export type IconName =
    | 'activity'
    | 'alert'
    | 'apps'
    | 'arrow-up-right'
    | 'check'
    | 'chevron-down'
    | 'chevron-left'
    | 'chevron-right'
    | 'columns'
    | 'copy'
    | 'dashboard'
    | 'download'
    | 'eye'
    | 'eye-off'
    | 'filter'
    | 'fingerprint'
    | 'first-page'
    | 'globe'
    | 'key'
    | 'last-page'
    | 'lock'
    | 'logout'
    | 'menu'
    | 'plus'
    | 'search'
    | 'settings'
    | 'shield'
    | 'smartphone'
    | 'sort'
    | 'users'
    | 'x';

const paths: Record<IconName, React.ReactNode> = {
    activity: <path d="M3 12h4l2.5-7 5 14 2.5-7H21" />,
    alert: (
        <>
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
            <path d="M10.3 3.3 2.7 16.5A2 2 0 0 0 4.4 19.5h15.2a2 2 0 0 0 1.7-3L13.7 3.3a2 2 0 0 0-3.4 0Z" />
        </>
    ),
    apps: (
        <>
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
        </>
    ),
    'arrow-up-right': (
        <>
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
        </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    'chevron-down': <path d="m6 9 6 6 6-6" />,
    'chevron-left': <path d="m15 18-6-6 6-6" />,
    'chevron-right': <path d="m9 18 6-6-6-6" />,
    columns: (
        <>
            <rect width="18" height="16" x="3" y="4" rx="2" />
            <path d="M9 4v16M15 4v16" />
        </>
    ),
    copy: (
        <>
            <rect width="13" height="13" x="9" y="9" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </>
    ),
    dashboard: (
        <>
            <rect width="7" height="9" x="3" y="3" rx="1" />
            <rect width="7" height="5" x="14" y="3" rx="1" />
            <rect width="7" height="9" x="14" y="12" rx="1" />
            <rect width="7" height="5" x="3" y="16" rx="1" />
        </>
    ),
    download: (
        <>
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 21h14" />
        </>
    ),
    eye: (
        <>
            <path d="M2.1 12a10.6 10.6 0 0 1 19.8 0 10.6 10.6 0 0 1-19.8 0Z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
    'eye-off': (
        <>
            <path d="m3 3 18 18" />
            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 4.2A10.7 10.7 0 0 1 21.9 12a10 10 0 0 1-2.3 3.5" />
            <path d="M6.6 6.6A10.8 10.8 0 0 0 2.1 12a10.6 10.6 0 0 0 14.1 5.2" />
        </>
    ),
    filter: (
        <>
            <path d="M4 5h16" />
            <path d="M7 12h10" />
            <path d="M10 19h4" />
        </>
    ),
    fingerprint: (
        <>
            <path d="M12 11a2 2 0 0 0-2 2c0 2.4-.5 4.7-1.5 6.8" />
            <path d="M14 13c0 3.1-.5 6.1-1.7 8.8" />
            <path d="M18 13a6 6 0 0 0-12 0c0 2.1-.3 4.1-1 6" />
            <path d="M21 13a9 9 0 0 0-18 0" />
        </>
    ),
    'first-page': (
        <>
            <path d="M11 17 6 12l5-5" />
            <path d="m18 17-5-5 5-5" />
        </>
    ),
    globe: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
        </>
    ),
    key: (
        <>
            <circle cx="8" cy="15" r="4" />
            <path d="m11 12 9-9M15 8l3 3M17 6l2 2" />
        </>
    ),
    'last-page': (
        <>
            <path d="m6 17 5-5-5-5" />
            <path d="m13 17 5-5-5-5" />
        </>
    ),
    lock: (
        <>
            <rect width="16" height="11" x="4" y="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </>
    ),
    logout: (
        <>
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
        </>
    ),
    settings: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
        </>
    ),
    shield: (
        <>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
            <path d="m9 12 2 2 4-4" />
        </>
    ),
    smartphone: (
        <>
            <rect width="12" height="20" x="6" y="2" rx="2" />
            <path d="M11 18h2" />
        </>
    ),
    sort: <path d="m8 9 4-4 4 4M16 15l-4 4-4-4" />,
    users: (
        <>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
        </>
    ),
    x: <path d="M6 6l12 12M18 6 6 18" />,
};

type IconProps = SVGProps<SVGSVGElement> & {
    name: IconName;
    size?: number;
};

export function Icon({ name, size = 20, ...props }: IconProps) {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height={size}
            viewBox="0 0 24 24"
            width={size}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            {...props}
        >
            {paths[name]}
        </svg>
    );
}
