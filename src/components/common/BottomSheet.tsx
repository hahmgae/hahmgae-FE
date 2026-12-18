import type { ComponentPropsWithRef } from 'react';

type BottomSheetProps = ComponentPropsWithRef<'section'> & {
    hasHandle?: boolean;
};

export default function BottomSheet({
    children,
    hasHandle = true,
    className,
    ...props
}: BottomSheetProps) {
    const classes = [
        'absolute inset-x-0 bottom-0 z-1 flex flex-col rounded-t-[25px] bg-(--white) px-5 pt-3.5 pb-5',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <section {...props} className={classes}>
            {hasHandle && (
                <div
                    className="mx-auto h-[7px] w-[65px] shrink-0 rounded-[20px] bg-(--border)"
                    aria-hidden="true"
                />
            )}
            {children}
        </section>
    );
}
