import type { ComponentPropsWithRef } from 'react';

type LikeButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'onClick'> & {
    isLiked: boolean;
    count: number;
    onToggle: () => void;
};

export default function LikeButton({
    isLiked,
    count,
    onToggle,
    type = 'button',
    className,
    ...props
}: LikeButtonProps) {
    const classes = [
        'inline-flex items-center gap-1 border-0 bg-transparent p-1 text-sm leading-[17px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) disabled:opacity-40',
        isLiked ? 'text-(--required)' : 'text-(--gray-400)',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            {...props}
            type={type}
            className={classes}
            aria-pressed={isLiked}
            aria-label={`좋아요 ${count}개`}
            onClick={(event) => {
                // 카드 안에서 사용될 때 상세 화면 이동이 함께 일어나지 않도록 막습니다.
                event.stopPropagation();
                onToggle();
            }}
        >
            <svg
                className="size-[18px] shrink-0 fill-none stroke-current stroke-[1.6]"
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <path
                    strokeLinejoin="round"
                    d="M12 20.25s-8.25-4.97-8.25-10.6A4.65 4.65 0 0 1 12 6.73a4.65 4.65 0 0 1 8.25 2.92c0 5.63-8.25 10.6-8.25 10.6Z"
                />
            </svg>

            {count > 0 && <span className="text-(--text-secondary)">{count}</span>}
        </button>
    );
}
