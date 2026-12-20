import { createPortal } from 'react-dom';

type ToastProps = {
    message: string | null;
    messageId?: number;
};

export default function Toast({ message, messageId }: ToastProps) {
    if (typeof document === 'undefined') {
        return null;
    }

    return createPortal(
        <div
            className="pointer-events-none fixed inset-x-0 bottom-[90px] z-1000 mx-auto flex w-full max-w-(--app-width) justify-center px-(--page-padding)"
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            {message && (
                <p
                    key={messageId}
                    className="m-0 w-max max-w-full min-w-[min(238px,100%)] rounded-[10px] bg-(--toast-background) px-[18px] py-3.5 text-center text-lg leading-normal font-normal [overflow-wrap:anywhere] text-(--text-caption)"
                >
                    {message}
                </p>
            )}
        </div>,
        document.body,
    );
}
