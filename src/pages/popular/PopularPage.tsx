import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { courseApi } from '@/apis/course';
import type { CourseSort } from '@/apis/course';
import { walkError } from '@/apis/walk';
import Toast from '@/components/common/Toast';
import useCourseLike from '@/hooks/useCourseLike';
import useToast from '@/hooks/useToast';
import useWalkTypes from '@/hooks/useWalkTypes';
import footprintImage from '../../../assets/image/map/발자국.svg';
import CourseCard from './CourseCard';
import Pagination from './Pagination';
import SortDropdown from './SortDropdown';

const PAGE_SIZE = 5;

const SORT_TITLES: Record<CourseSort, string> = {
    POPULAR: '동네 강아지들이 좋아하는\n발자국을 모아봤어요',
    LATEST: '동네 강아지들이 남긴\n새 발자국을 모아봤어요',
};

export default function PopularPage() {
    const navigate = useNavigate();
    const { toast, showToast } = useToast();
    const walkTypes = useWalkTypes();
    const { toggleLike, pendingCourseId } = useCourseLike(showToast);

    const [sort, setSort] = useState<CourseSort>('POPULAR');
    const [cursors, setCursors] = useState<(string | null)[]>([null]);

    const page = cursors.length;
    const cursor = cursors[page - 1];

    const { data, isPending, isError, error } = useQuery({
        queryKey: ['courses', sort, cursor],
        queryFn: () => courseApi.feed(sort, cursor, PAGE_SIZE),
        placeholderData: keepPreviousData,
    });

    useEffect(() => {
        if (isError) {
            showToast(walkError(error));
        }
    }, [isError, error, showToast]);

    const courses = data?.courses ?? [];
    const isEmpty = !isPending && !isError && page === 1 && courses.length === 0;

    function handleSortChange(nextSort: CourseSort) {
        setSort(nextSort);
        setCursors([null]);
    }

    function handleNext() {
        const nextCursor = data?.nextCursor;

        if (data?.hasNext && nextCursor) {
            setCursors((current) => [...current, nextCursor]);
        }
    }

    function handlePrev() {
        setCursors((current) => (current.length > 1 ? current.slice(0, -1) : current));
    }

    return (
        <section
            className="relative flex min-h-full flex-col bg-(--background) pb-8"
            aria-labelledby="popular-title"
        >
            <header className="border-b border-(--border) px-5 pt-[50px] pb-[22px]">
                <h1
                    id="popular-title"
                    className="m-0 text-xl leading-[26px] font-semibold whitespace-pre-line text-(--black)"
                >
                    {isEmpty ? '아직 등록된 발자국이 없어요' : SORT_TITLES[sort]}
                </h1>
            </header>

            {isEmpty ? (
                <div className="relative flex-1 overflow-hidden" aria-hidden="true">
                    <img
                        className="absolute top-[70px] left-[40px] w-[130px]"
                        src={footprintImage}
                        alt=""
                    />
                    <img
                        className="absolute top-[230px] left-[150px] w-[100px]"
                        src={footprintImage}
                        alt=""
                    />
                    <img
                        className="absolute top-[380px] left-[190px] w-[90px]"
                        src={footprintImage}
                        alt=""
                    />
                </div>
            ) : (
                <>
                    <div className="flex items-center justify-between px-5 pt-[22px] pb-3">
                        <h2 className="m-0 text-base leading-[19px] font-medium text-(--black)">
                            이번 주 인기 코스
                        </h2>

                        <SortDropdown value={sort} onChange={handleSortChange} />
                    </div>

                    <ul className="m-0 flex list-none flex-col gap-[18px] px-5 py-0">
                        {courses.map((course) => (
                            <CourseCard
                                key={course.courseId}
                                course={course}
                                walkType={
                                    course.walkTypeId === null
                                        ? undefined
                                        : walkTypes.get(String(course.walkTypeId))
                                }
                                isLikePending={pendingCourseId === course.courseId}
                                onOpen={() => navigate(`/popular/${course.courseId}`)}
                                onToggleLike={() =>
                                    toggleLike({ courseId: course.courseId, liked: course.liked })
                                }
                            />
                        ))}
                    </ul>

                    {courses.length > 0 && (
                        <Pagination
                            page={page}
                            hasPrev={page > 1}
                            hasNext={Boolean(data?.hasNext)}
                            onPrev={handlePrev}
                            onNext={handleNext}
                        />
                    )}
                </>
            )}

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </section>
    );
}
