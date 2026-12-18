type IconProps = {
    className?: string;
};

type ChevronIconProps = IconProps & {
    direction: 'up' | 'down' | 'left' | 'right';
};

const CHEVRON_ROTATION = {
    down: '',
    up: 'rotate-180',
    left: 'rotate-90',
    right: '-rotate-90',
};

export function ChevronIcon({ direction, className = '' }: ChevronIconProps) {
    return (
        <svg
            className={`size-3 fill-none stroke-current stroke-[1.5] ${CHEVRON_ROTATION[direction]} ${className}`}
            viewBox="0 0 12 12"
            aria-hidden="true"
        >
            <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function ClockIcon({ className = '' }: IconProps) {
    return (
        <svg
            className={`size-3.5 fill-none stroke-current stroke-[1.3] ${className}`}
            viewBox="0 0 16 16"
            aria-hidden="true"
        >
            <circle cx="8" cy="8" r="6.25" />
            <path d="M8 4.75V8l2.25 1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function RouteIcon({ className = '' }: IconProps) {
    return (
        <svg
            className={`size-3.5 fill-none stroke-current stroke-[1.3] ${className}`}
            viewBox="0 0 16 16"
            aria-hidden="true"
        >
            <circle cx="3.5" cy="4" r="1.75" />
            <circle cx="12.5" cy="12" r="1.75" />
            <path
                d="M5.25 4H11a2 2 0 0 1 0 4H5a2 2 0 0 0 0 4h5.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function WalkerIcon({ className = '' }: IconProps) {
    return (
        <svg
            className={`size-3.5 fill-current ${className}`}
            viewBox="0 0 16 16"
            aria-hidden="true"
        >
            <circle cx="8.5" cy="2.25" r="1.5" />
            <path d="M7.4 4.6 5.1 6.1a.9.9 0 0 0-.4.6l-.4 2a.6.6 0 0 0 1.2.2l.35-1.75 1.05-.7-.75 3.6-1.9 4.3a.7.7 0 0 0 1.3.55l1.75-3.95.95 1.35.4 2.95a.7.7 0 0 0 1.4-.2l-.45-3.2a.9.9 0 0 0-.15-.4L8.9 9.6l.4-2.05.55.95a.8.8 0 0 0 .5.35l1.5.35a.6.6 0 0 0 .3-1.15l-1.2-.3-1.1-1.95a1.7 1.7 0 0 0-2.45-.2Z" />
        </svg>
    );
}

export function NavigationIcon({ className = '' }: IconProps) {
    return (
        <svg className={`size-4 fill-current ${className}`} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M14.2 1.8 1.9 6.9c-.6.25-.55 1.1.07 1.27l4.9 1.2 1.2 4.9c.17.62 1.02.67 1.27.07l5.1-12.3c.2-.5-.3-1-.8-.8Z" />
        </svg>
    );
}

export function StarIcon({ isFilled, className = '' }: IconProps & { isFilled: boolean }) {
    return (
        <svg
            className={`size-7 stroke-[1.4] ${isFilled ? 'fill-(--primary) stroke-(--primary)' : 'fill-none stroke-(--gray-400)'} ${className}`}
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                d="m12 3.5 2.6 5.27 5.82.85-4.21 4.1.99 5.8L12 16.78l-5.2 2.74.99-5.8-4.21-4.1 5.82-.85L12 3.5Z"
                strokeLinejoin="round"
            />
        </svg>
    );
}
