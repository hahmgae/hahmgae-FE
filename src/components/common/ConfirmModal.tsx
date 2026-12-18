import { useEffect, useId, useRef } from 'react';
import type { KeyboardEvent } from 'react';

type ConfirmModalProps = {
    isOpen: boolean;
    title: string;
    description?: string;
    cancelLabel?: string;
    confirmLabel?: string;
    isBusy?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
};

const ACTION_BUTTON_CLASS =
    'h-[41px] w-[110px] rounded-lg border border-[rgb(217_217_217/30%)] px-5 py-2.5 text-base leading-[19px] font-normal active:brightness-96 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--text-primary) disabled:opacity-40';

export default function ConfirmModal({
    isOpen,
    title,
    description,
    cancelLabel = '계속하기',
    confirmLabel = '그만하기',
    isBusy = false,
    onCancel,
    onConfirm,
}: ConfirmModalProps) {
    const titleId = useId();
    const descriptionId = useId();
    const dialogRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const previous = document.activeElement;

        dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();

        return () => {
            if (previous instanceof HTMLElement && previous.isConnected) {
                previous.focus();
            }
        };
    }, [isOpen]);

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.key === 'Escape' && !isBusy) {
            event.preventDefault();
            onCancel();
            return;
        }

        if (event.key !== 'Tab') return;

        const buttons =
            dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');

        if (!buttons?.length) {
            event.preventDefault();
            return;
        }

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden bg-(--overlay) backdrop-blur-[3px]">
            <section
                ref={dialogRef}
                className="relative m-0 w-[244px] max-w-[calc(100%-40px)] -translate-y-[31px] rounded-[15px] bg-(--white) px-2.5 pt-5 pb-2 text-(--black) outline-none"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
                tabIndex={-1}
                onKeyDown={handleKeyDown}
            >
                <h2
                    id={titleId}
                    className="m-0 mb-4 text-center text-lg leading-[21px] font-medium whitespace-pre-line"
                >
                    {title}
                </h2>

                {description && (
                    <p
                        id={descriptionId}
                        className="m-0 -mt-2 mb-4 px-2 text-center text-[13px] leading-[17px] break-keep whitespace-pre-line text-(--required)"
                    >
                        {description}
                    </p>
                )}

                <div className="flex gap-1">
                    <button
                        type="button"
                        className={`${ACTION_BUTTON_CLASS} bg-(--primary-light) text-(--black)`}
                        disabled={isBusy}
                        onClick={onCancel}
                    >
                        {cancelLabel}
                    </button>

                    <button
                        type="button"
                        className={`${ACTION_BUTTON_CLASS} bg-[rgb(217_217_217/40%)] text-(--text-secondary)`}
                        disabled={isBusy}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </section>
        </div>
    );
}
