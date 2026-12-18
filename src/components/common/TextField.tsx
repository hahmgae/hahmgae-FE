import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';

type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'children'> & {
    label: string;
    hideLabel?: boolean;
    variant?: 'default' | 'login' | 'result';
    containerClassName?: string;
};

const INPUT_CLASS =
    'block w-full min-w-0 bg-transparent text-lg leading-normal font-medium text-(--text-primary) disabled:cursor-not-allowed disabled:opacity-40';

const OUTLINED_CLASS =
    'rounded-[15px] border border-(--border) px-5 placeholder:text-(--text-placeholder) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)';

const VARIANT_CLASSES = {
    default: `${OUTLINED_CLASS} h-[58px]`,
    login: `${OUTLINED_CLASS} h-16`,
    result: 'h-[66px] rounded-t-[15px] border-0 px-2.5 text-center outline-none placeholder:text-[rgb(45_45_45/30%)] placeholder:underline placeholder:[text-underline-position:from-font]',
};

export default function TextField({
    id,
    label,
    hideLabel = false,
    variant = 'default',
    required = false,
    type = 'text',
    className,
    containerClassName,
    ...props
}: TextFieldProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const fieldClasses = ['flex w-full min-w-0 flex-col gap-3', containerClassName]
        .filter(Boolean)
        .join(' ');

    const inputClasses = [INPUT_CLASS, VARIANT_CLASSES[variant], className]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={fieldClasses}>
            <label
                htmlFor={inputId}
                className={
                    hideLabel
                        ? 'sr-only'
                        : 'text-lg leading-normal font-medium text-(--text-secondary)'
                }
            >
                {label}

                {required && (
                    <span className="text-(--required)" aria-hidden="true">
                        *
                    </span>
                )}
            </label>

            <input
                {...props}
                id={inputId}
                type={type}
                required={required}
                className={inputClasses}
            />
        </div>
    );
}
