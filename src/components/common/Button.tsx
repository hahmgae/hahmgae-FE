import type { ComponentPropsWithRef } from 'react';

type ButtonProps = ComponentPropsWithRef<'button'> & {
    variant?: 'primary' | 'walk' | 'link';
    fullWidth?: boolean;
    loading?: boolean;
};

const BASE_CLASS =
    'inline-flex min-w-0 items-center justify-center border-0 leading-normal focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--text-primary) enabled:active:brightness-96 disabled:opacity-40';

const VARIANT_CLASSES = {
    primary:
        'h-[58px] rounded-[15px] bg-(--primary) px-5 py-2.5 text-2xl font-normal text-(--background)',
    walk: 'h-[58px] rounded-[15px] bg-(--primary) px-5 py-2.5 text-[22px] font-normal text-(--white)',
    link: 'h-auto rounded-none bg-transparent p-0 text-lg font-medium text-(--text-placeholder) underline [text-underline-position:from-font]',
};

export default function Button({
    children,
    variant = 'primary',
    fullWidth = true,
    loading = false,
    disabled = false,
    type = 'button',
    className,
    ...props
}: ButtonProps) {
    const classes = [BASE_CLASS, VARIANT_CLASSES[variant], fullWidth ? 'w-full' : '', className]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            {...props}
            type={type}
            className={classes}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
        >
            {children}
        </button>
    );
}
