import type { KeyboardEvent } from 'react';
import type { CourseCard as CourseCardData } from '@/apis/course';
import LikeButton from '@/components/common/LikeButton';
import useCourseImage from '@/hooks/useCourseImage';
import type { WalkTypeInfo } from '@/hooks/useWalkTypes';
import { formatKilometers, formatMinutes } from '@/utils/format';
import profileImage from '../../../assets/image/login_signup/default-dog-profile.svg';
import { ClockIcon, RouteIcon } from './CourseIcons';
import WalkTypeTag from './WalkTypeTag';

type CourseCardProps = {
    course: CourseCardData;
    walkType?: WalkTypeInfo;
    isLikePending: boolean;
    onOpen: () => void;
    onToggleLike: () => void;
};

export default function CourseCard({
    course,
    walkType,
    isLikePending,
    onOpen,
    onToggleLike,
}: CourseCardProps) {
    const imageUrl = useCourseImage(course.coverImageUrl);

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.target !== event.currentTarget) return;

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpen();
        }
    }

    return (
        <li>
            <article
                role="link"
                tabIndex={0}
                aria-label={`${course.name} 상세 보기`}
                className="cursor-pointer overflow-hidden rounded-[15px] border border-(--border) bg-(--white) transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) active:shadow-[inset_0_2px_10px_rgb(0_0_0/12%)]"
                onClick={onOpen}
                onKeyDown={handleKeyDown}
            >
                {imageUrl ? (
                    <img
                        className="block h-[109px] w-full object-cover"
                        src={imageUrl}
                        alt=""
                        draggable={false}
                    />
                ) : (
                    <div className="h-[109px] w-full bg-(--gray-100)" aria-hidden="true" />
                )}

                <div className="flex gap-3 px-4 pt-3 pb-3.5">
                    <img className="size-8 shrink-0" src={profileImage} alt="" />

                    <div className="min-w-0 flex-1">
                        <p className="m-0 text-[10px] leading-3 text-(--text-secondary)">
                            {course.authorName}네 산책
                        </p>

                        <div className="mt-1 flex min-w-0 items-center gap-2">
                            <h3 className="m-0 truncate text-sm leading-[17px] font-medium text-(--text-primary)">
                                {course.name}
                            </h3>

                            {walkType && <WalkTypeTag walkType={walkType} />}
                        </div>

                        <dl className="m-0 mt-2 flex gap-3 text-[11px] leading-[13px] text-(--text-caption)">
                            <div className="flex items-center gap-1">
                                <dt>
                                    <ClockIcon />
                                    <span className="sr-only">산책 시간</span>
                                </dt>
                                <dd className="m-0">{formatMinutes(course.expectedDurationS)}</dd>
                            </div>

                            <div className="flex items-center gap-1">
                                <dt>
                                    <RouteIcon />
                                    <span className="sr-only">이동 거리</span>
                                </dt>
                                <dd className="m-0">{formatKilometers(course.distanceM)}km</dd>
                            </div>
                        </dl>
                    </div>

                    <LikeButton
                        className="-mt-1 self-start"
                        isLiked={course.liked}
                        count={course.likeCount}
                        disabled={isLikePending}
                        onToggle={onToggleLike}
                    />
                </div>
            </article>
        </li>
    );
}
