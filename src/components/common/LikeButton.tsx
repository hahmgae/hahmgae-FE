import type { ComponentPropsWithRef } from 'react';

type LikeButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'onClick'> & {
    isLiked: boolean;
    count: number;
    onToggle: () => void;
};

function HeartIcon({ isLiked, hasLikes }: { isLiked: boolean; hasLikes: boolean }) {
    if (isLiked) {
        return (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                    d="M1.92585 9.73913C5.76215 14.6087 8 16 8 16C8 16 10.2378 14.6087 14.0742 9.73913C17.9105 4.86957 15.3529 0 12.156 0C8.95908 0 8 4.17391 8 4.17391C8 4.17391 7.04092 0 3.844 0C0.647076 0 -1.91046 4.86957 1.92585 9.73913Z"
                    fill="#FF7777"
                    fillOpacity="0.7"
                />
            </svg>
        );
    }

    if (hasLikes) {
        return (
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
                <path
                    d="M2.42585 10.2391C6.26215 15.1087 8.5 16.5 8.5 16.5C8.5 16.5 10.7378 15.1087 14.5742 10.2391C18.4105 5.36957 15.8529 0.5 12.656 0.5C9.45908 0.5 8.5 4.67391 8.5 4.67391C8.5 4.67391 7.54092 0.5 4.344 0.5C1.14708 0.5 -1.41046 5.36957 2.42585 10.2391Z"
                    stroke="#FF7777"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        );
    }

    return (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path
                d="M2.18511 9.02174C5.54188 13.2826 7.5 14.5 7.5 14.5C7.5 14.5 9.45812 13.2826 12.8149 9.02174C16.1717 4.76087 13.9338 0.5 11.1365 0.5C8.33919 0.5 7.5 4.15217 7.5 4.15217C7.5 4.15217 6.66081 0.5 3.8635 0.5C1.06619 0.5 -1.17166 4.76087 2.18511 9.02174Z"
                stroke="#2D2D2D"
                strokeOpacity="0.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function LikeButton({
    isLiked,
    count,
    onToggle,
    type = 'button',
    className,
    ...props
}: LikeButtonProps) {
    const classes = [
        'inline-flex items-center gap-1 border-0 bg-transparent p-1 text-sm leading-[17px] font-normal text-(--text-secondary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) disabled:opacity-40',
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
                event.stopPropagation();
                onToggle();
            }}
        >
            <span className="flex size-[17px] shrink-0 items-center justify-center">
                <HeartIcon isLiked={isLiked} hasLikes={count > 0} />
            </span>

            {count > 0 && <span>{count}</span>}
        </button>
    );
}
