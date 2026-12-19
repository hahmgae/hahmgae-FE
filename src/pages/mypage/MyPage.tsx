import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { memberApi } from '@/apis/member';
import { hasValidAuth } from '@/apis/axios';
import { walkError } from '@/apis/walk';
import Toast from '@/components/common/Toast';
import useLikedCourses from '@/hooks/useLikedCourses';
import useToast from '@/hooks/useToast';
import { ChevronIcon, RouteIcon } from '@/pages/popular/CourseIcons';
import { getDogSizeLabel } from '@/utils/dog';
import profileImage from '../../../assets/image/login_signup/default-dog-profile.svg';

const WALK_STATS = [
    { key: 'totalWalks', label: '총 산책', unit: '회' },
    { key: 'totalDistanceM', label: '총 거리', unit: 'km' },
    { key: 'totalDurationS', label: '총 시간', unit: '시간' },
] as const;

export default function MyPage() {
    const navigate = useNavigate();
    const { toast, showToast } = useToast();
    const authenticated = hasValidAuth();
    const myPageQuery = useQuery({
        queryKey: ['member', 'me'],
        queryFn: () => memberApi.me(),
        enabled: authenticated,
    });
    const likedCoursesQuery = useLikedCourses(authenticated);

    const walkStatsQuery = useQuery({
        queryKey: ['member', 'walk-stats'],
        queryFn: () => memberApi.walkStats(),
        staleTime: 0,
        refetchOnMount: 'always',
    });

    const walkStatsError = walkStatsQuery.error;

    useEffect(() => {
        if (walkStatsError) {
            showToast(walkError(walkStatsError));
        }
    }, [walkStatsError, showToast]);
    const myPageError = myPageQuery.error;
    const likedCoursesError = likedCoursesQuery.error;

    useEffect(() => {
        if (myPageError) {
            showToast(walkError(myPageError));
        }
    }, [myPageError, showToast]);

    useEffect(() => {
        if (likedCoursesError) {
            showToast(walkError(likedCoursesError));
        }
    }, [likedCoursesError, showToast]);

    const dog = authenticated ? myPageQuery.data?.dog : undefined;
    const likedCourses = authenticated ? (likedCoursesQuery.data ?? []) : [];

    const stats = walkStatsQuery.data;

    const statValues = {
        totalWalks: stats ? String(stats.totalWalks) : '-',
        totalDistanceM: stats ? (stats.totalDistanceM / 1000).toFixed(2) : '-',
        totalDurationS: stats ? (stats.totalDurationS / 3600).toFixed(2) : '-',
    };

    return (
        <section
            className="relative min-h-full overflow-hidden bg-(--background) px-5 pb-10"
            aria-labelledby="mypage-title"
        >
            <div
                className="pointer-events-none absolute -top-[294px] left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-[50%] bg-linear-to-b from-[#f3faf5] to-(--primary-light)"
                aria-hidden="true"
            />

            <h1
                id="mypage-title"
                className="relative m-0 pt-[50px] pl-1 text-lg leading-[22px] font-semibold text-(--black)"
            >
                마이페이지
            </h1>

            <button
                type="button"
                className="relative mt-7 flex h-[84px] w-full items-center gap-[18px] rounded-[15px] border border-[rgb(217_217_217/50%)] bg-[rgb(255_255_255/70%)] pr-6 pl-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) active:shadow-[inset_0_2px_10px_rgb(0_0_0/8%)] disabled:cursor-default"
                disabled={authenticated && !dog}
                onClick={() => {
                    if (!hasValidAuth()) {
                        navigate('/login');
                        return;
                    }

                    navigate('/mypage/dog');
                }}
            >
                <img className="size-[54px] shrink-0" src={profileImage} alt="" />

                <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg leading-[22px] font-semibold text-(--text-primary)">
                        {dog?.name ?? ''}
                    </span>
                    <span className="mt-1.5 block text-[13px] leading-4 text-(--text-caption)">
                        {dog ? getDogSizeLabel(dog.size) : ''}
                    </span>
                </span>

                <ChevronIcon direction="right" className="size-5 text-(--text-secondary)" />
                <span className="sr-only">반려견 정보 수정</span>
            </button>

            <h2 className="relative m-0 mt-[46px] text-base leading-[19px] font-medium text-(--black)">
                산책 기록
            </h2>

            <dl className="relative m-0 mt-[18px] grid grid-cols-3 gap-2.5">
                {WALK_STATS.map(({ key, label, unit }) => (
                    <div
                        key={label}
                        className="flex h-[70px] flex-col items-center justify-center rounded-xl border border-(--border) bg-(--white)"
                    >
                        <dt className="text-[13px] leading-4 text-(--text-secondary)">{label}</dt>
                        <dd className="m-0 mt-1.5 text-[22px] leading-[26px] font-semibold text-(--text-primary)">
                            {statValues[key]}
                            <span className="ml-1.5 text-[11px] font-normal text-(--text-caption)">
                                {unit}
                            </span>
                        </dd>
                    </div>
                ))}
            </dl>

            <section
                className="relative mt-[46px] rounded-[15px] bg-(--primary-light) px-3 pt-4 pb-4"
                aria-labelledby="liked-courses-title"
            >
                <h2
                    id="liked-courses-title"
                    className="m-0 pl-1 text-base leading-[19px] font-medium text-(--black)"
                >
                    내가 좋아한 발자국길
                </h2>

                {likedCoursesQuery.isSuccess && likedCourses.length === 0 ? (
                    <p className="m-0 mt-4 flex h-[46px] items-center rounded-xl border border-(--border) bg-(--white) px-4 text-[13px] leading-4 text-(--text-placeholder)">
                        아직 저장된 발자국길이 없어요.
                    </p>
                ) : (
                    <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                        {likedCourses.map((course) => (
                            <li key={course.courseId}>
                                <button
                                    type="button"
                                    className="flex h-20 w-full items-center gap-4 rounded-xl border border-(--border) bg-(--white) pr-5 pl-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) active:shadow-[inset_0_2px_10px_rgb(0_0_0/8%)]"
                                    onClick={() => navigate(`/popular/${course.courseId}`)}
                                >
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-(--primary-light) text-(--sniff)">
                                        <RouteIcon className="size-7 stroke-[1.4]" />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[11px] leading-[13px] text-(--text-caption)">
                                            {course.authorName}네 산책
                                        </span>
                                        <span className="mt-1.5 block truncate text-[15px] leading-[18px] font-medium text-(--text-primary)">
                                            {course.name}
                                        </span>
                                    </span>

                                    <ChevronIcon
                                        direction="right"
                                        className="size-5 text-(--text-secondary)"
                                    />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </section>
    );
}
