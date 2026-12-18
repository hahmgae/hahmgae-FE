import type { ComponentPropsWithRef } from 'react';

type IconButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'aria-label'> & {
    src: string;
    label: string;
    variant?: 'default' | 'round';
};

const BASE_CLASS =
    'inline-flex shrink-0 items-center justify-center border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--text-primary) enabled:active:brightness-96 disabled:opacity-40';

const VARIANT_CLASSES = {
    default: 'size-11 p-1.5',
    round: 'size-[58px] rounded-full p-0',
};

export default function IconButton({
    src,
    label,
    variant = 'default',
    type = 'button',
    className,
    ...props
}: IconButtonProps) {
    const classes = [BASE_CLASS, VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');

    return (
        <button {...props} type={type} className={classes} aria-label={label}>
            <img
                className="block size-full object-contain"
                src={src}
                alt=""
                aria-hidden="true"
                draggable={false}
            />
        </button>
    );
}
