import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { memberApi } from '@/apis/member';
import { walkError } from '@/apis/walk';
import Toast from '@/components/common/Toast';
import useLikedCourses from '@/hooks/useLikedCourses';
import useToast from '@/hooks/useToast';
import { ChevronIcon, RouteIcon } from '@/pages/popular/CourseIcons';
import { getDogSizeLabel } from '@/utils/dog';
import profileImage from '../../../assets/image/login_signup/로그인_기본 프로필.svg';

const WALK_STATS = [
    { label: '총 산책', unit: '회' },
    { label: '총 거리', unit: 'km' },
    { label: '총 시간', unit: '시간' },
];

export default function MyPage() {
    const navigate = useNavigate();
    const { toast, showToast } = useToast();

    const myPageQuery = useQuery({
        queryKey: ['member', 'me'],
        queryFn: () => memberApi.me(),
    });
    const likedCoursesQuery = useLikedCourses();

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

    const dog = myPageQuery.data?.dog;
    const likedCourses = likedCoursesQuery.data ?? [];

    return (
        <section
            className="relative min-h-full overflow-hidden bg-(--background) px-5 pb-8"
            aria-labelledby="mypage-title"
        >
            <div
                className="pointer-events-none absolute -top-[300px] left-1/2 h-[540px] w-[640px] -translate-x-1/2 rounded-[50%] bg-(--primary-light)"
                aria-hidden="true"
            />

            <h1
                id="mypage-title"
                className="relative m-0 pt-[50px] text-base leading-[19px] font-semibold text-(--black)"
            >
                마이페이지
            </h1>

            <button
                type="button"
                className="relative mt-5 flex h-16 w-full items-center gap-3 rounded-[15px] border border-(--border) bg-(--white) px-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) active:shadow-[inset_0_2px_10px_rgb(0_0_0/8%)] disabled:cursor-default"
                disabled={!dog}
                onClick={() => navigate('/mypage/dog')}
            >
                <img className="size-10 shrink-0" src={profileImage} alt="" />

                <span className="min-w-0 flex-1">
                    <span className="block truncate text-base leading-[19px] font-semibold text-(--text-primary)">
                        {dog?.name ?? ''}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-[13px] text-(--text-caption)">
                        {dog ? getDogSizeLabel(dog.size) : ''}
                    </span>
                </span>

                <ChevronIcon direction="right" className="size-4 text-(--text-secondary)" />
                <span className="sr-only">반려견 정보 수정</span>
            </button>

            <h2 className="relative m-0 mt-[52px] text-sm leading-[17px] font-semibold text-(--black)">
                산책 기록
            </h2>

            <dl className="relative m-0 mt-3 grid grid-cols-3 gap-2">
                {WALK_STATS.map(({ label, unit }) => (
                    <div
                        key={label}
                        className="flex h-[58px] flex-col items-center justify-center rounded-[10px] border border-(--border) bg-(--white)"
                    >
                        <dt className="text-[11px] leading-[13px] text-(--text-secondary)">
                            {label}
                        </dt>
                        <dd className="m-0 mt-1 text-lg leading-[22px] font-semibold text-(--text-primary)">
                            -
                            <span className="ml-1 text-[9px] font-normal text-(--text-caption)">
                                {unit}
                            </span>
                        </dd>
                    </div>
                ))}
            </dl>

            <section
                className="relative mt-8 rounded-[15px] bg-(--primary-light) p-3"
                aria-labelledby="liked-courses-title"
            >
                <h2
                    id="liked-courses-title"
                    className="m-0 px-1 py-1 text-sm leading-[17px] font-semibold text-(--black)"
                >
                    내가 좋아한 발자국길
                </h2>

                {likedCoursesQuery.isSuccess && likedCourses.length === 0 ? (
                    <p className="m-0 mt-3 rounded-[10px] border border-(--border) bg-(--white) px-3 py-2.5 text-[11px] leading-[13px] text-(--text-placeholder)">
                        아직 저장된 발자국길이 없어요.
                    </p>
                ) : (
                    <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
                        {likedCourses.map((course) => (
                            <li key={course.courseId}>
                                <button
                                    type="button"
                                    className="flex w-full items-center gap-3 rounded-[12px] border border-(--border) bg-(--white) px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary) active:shadow-[inset_0_2px_10px_rgb(0_0_0/8%)]"
                                    onClick={() => navigate(`/popular/${course.courseId}`)}
                                >
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--primary-light) text-(--primary)">
                                        <RouteIcon className="size-4" />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[9px] leading-[11px] text-(--text-caption)">
                                            {course.authorName}네 산책
                                        </span>
                                        <span className="mt-0.5 block truncate text-[13px] leading-4 font-medium text-(--text-primary)">
                                            {course.name}
                                        </span>
                                    </span>

                                    <ChevronIcon
                                        direction="right"
                                        className="size-4 text-(--text-secondary)"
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
