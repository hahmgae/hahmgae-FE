import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';

type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'children'> & {
    label: string;
    hideLabel?: boolean;
    variant?: 'default' | 'login';
    containerClassName?: string;
};

const INPUT_CLASS =
    'block w-full min-w-0 rounded-[15px] border border-(--border) bg-transparent px-5 text-lg leading-normal font-medium text-(--text-primary) placeholder:text-(--text-placeholder) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) disabled:cursor-not-allowed disabled:opacity-40';

const VARIANT_CLASSES = {
    default: 'h-[58px]',
    login: 'h-16',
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
