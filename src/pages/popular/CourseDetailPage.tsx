import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { courseApi } from '@/apis/course';
import { currentPosition, isFakeGps, setFakeRoute, walkApi, walkError } from '@/apis/walk';
import BottomSheet from '@/components/common/BottomSheet';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import LikeButton from '@/components/common/LikeButton';
import Toast from '@/components/common/Toast';
import useCourseLike from '@/hooks/useCourseLike';
import useToast from '@/hooks/useToast';
import useWalkSession from '@/hooks/useWalkSession';
import useWalkTypes from '@/hooks/useWalkTypes';
import ActiveWalkModal from '@/pages/map/ActiveWalkModal';
import NaverMap from '@/pages/map/NaverMap';
import WalkFlow from '@/pages/map/WalkFlow';
import backIcon from '../../../assets/image/common/뒤로가기.svg';
import profileImage from '../../../assets/image/login_signup/default-dog-profile.svg';
import { NavigationIcon, WalkerIcon } from './CourseIcons';
import CourseRating from './CourseRating';
import CourseStats from './CourseStats';
import WalkTypeTag from './WalkTypeTag';

type Stage = 'detail' | 'moving';

const START_POINT_INTERVAL_MS = 5000;
const SHEET_RADIUS_PX = 25;

export default function CourseDetailPage() {
    const { courseId = '' } = useParams();
    const navigate = useNavigate();
    const { toast, showToast, hideToast } = useToast();
    const walkTypes = useWalkTypes();
    const { toggleLike, pendingCourseId } = useCourseLike(showToast);
    const [stage, setStage] = useState<Stage>('detail');
    const [sheetHeight, setSheetHeight] = useState(0);

    const sheetRef = useCallback((element: HTMLElement | null) => {
        if (!element) return;

        const observer = new ResizeObserver(() => setSheetHeight(element.offsetHeight));

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const session = useWalkSession({
        mode: 'course',
        followedCourseId: courseId,
        onNotice: showToast,
    });

    const detailQuery = useQuery({
        queryKey: ['course', Number(courseId)],
        queryFn: () => courseApi.detail(courseId),
        enabled: Boolean(courseId),
    });

    const startPointQuery = useQuery({
        queryKey: ['course-start-point', courseId],
        queryFn: async () => {
            const position = await currentPosition();

            return courseApi.startPoint(
                courseId,
                position.coords.latitude,
                position.coords.longitude,
            );
        },
        enabled: Boolean(courseId) && !session.walk,
        retry: false,
        refetchInterval: (query) =>
            stage === 'moving' && !query.state.data?.arrived ? START_POINT_INTERVAL_MS : false,
    });

    useEffect(() => {
        if (!isFakeGps || !courseId) return;

        let isDisposed = false;

        walkApi
            .route(courseId)
            .then((response) => {
                if (!isDisposed) {
                    setFakeRoute(response.points);
                }
            })
            .catch(() => undefined);

        return () => {
            isDisposed = true;
            setFakeRoute(null);
        };
    }, [courseId]);

    const detailError = detailQuery.error;
    const startPointError = startPointQuery.error;

    useEffect(() => {
        if (detailError) {
            showToast(walkError(detailError));
        }
    }, [detailError, showToast]);

    useEffect(() => {
        if (startPointError) {
            showToast(walkError(startPointError));
        }
    }, [startPointError, showToast]);

    const toastView = <Toast message={toast?.message ?? null} messageId={toast?.id} />;

    function goHome() {
        navigate('/map');
    }

    if (session.walk) {
        return (
            <>
                <WalkFlow
                    mode="course"
                    courseId={courseId}
                    session={session}
                    endTitle={'추천 코스\n산책을 마칠까요?'}
                    completeView={
                        <CourseRating
                            courseId={courseId}
                            walkId={session.walk.walkId}
                            onHome={goHome}
                            onNotice={showToast}
                        />
                    }
                    onHome={goHome}
                />

                {toastView}
            </>
        );
    }

    const course = detailQuery.data;
    const startPoint = startPointQuery.data;
    const walkType =
        course && course.walkTypeId !== null ? walkTypes.get(String(course.walkTypeId)) : undefined;
    const isArrived = stage === 'moving' && Boolean(startPoint?.arrived);

    function handleBack() {
        if (stage === 'moving') {
            setStage('detail');
            return;
        }

        const historyState = window.history.state as { idx?: number } | null;

        if (historyState?.idx && historyState.idx > 0) {
            navigate(-1);
        } else {
            navigate('/popular');
        }
    }

    function renderSheet() {
        if (!course) return null;

        if (isArrived) {
            return (
                <BottomSheet ref={sheetRef} className="pb-5" aria-label="코스 시작점 도착">
                    <div className="mt-6 flex items-center gap-3 px-2">
                        <span className="text-[28px] leading-none" aria-hidden="true">
                            🎉
                        </span>

                        <div>
                            <h1 className="m-0 text-base leading-[19px] font-semibold text-(--black)">
                                코스 시작점에 도착했어요!
                            </h1>
                            <p className="m-0 mt-1 text-xs leading-[15px] text-(--text-secondary)">
                                이제 새로운 코스를 시작해볼까요?
                            </p>
                        </div>
                    </div>

                    <div className="mt-6">
                        <Button
                            loading={session.busy}
                            onClick={() => {
                                hideToast();
                                void session.start();
                            }}
                        >
                            산책 시작
                        </Button>
                    </div>
                </BottomSheet>
            );
        }

        if (stage === 'moving') {
            return (
                <BottomSheet ref={sheetRef} className="pb-5" aria-label="시작점으로 이동 중">
                    <div className="mt-6 flex items-center gap-3 px-2">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-(--primary-light) text-(--primary)">
                            <NavigationIcon />
                        </span>

                        <div className="min-w-0">
                            <p className="m-0 truncate text-[11px] leading-[13px] text-(--text-caption)">
                                {course.name}
                            </p>
                            <h1 className="m-0 mt-1 text-base leading-[19px] font-semibold text-(--black)">
                                시작점으로 이동 중
                            </h1>
                        </div>
                    </div>

                    <CourseStats
                        className="mt-5 border-t border-(--border) pt-4"
                        durationS={course.expectedDurationS}
                        distanceM={course.distanceM}
                    />

                    {startPoint && (
                        <p className="m-0 mt-4 flex items-center gap-1 px-2 text-xs text-(--text-caption)">
                            <WalkerIcon />
                            시작점까지 {startPoint.distanceM}m
                        </p>
                    )}
                </BottomSheet>
            );
        }

        return (
            <BottomSheet ref={sheetRef} className="pb-5" aria-label="코스 정보">
                <div className="mt-4 flex items-center justify-between border-b border-(--border) px-1 pb-3">
                    <div className="flex items-center gap-3">
                        <img className="size-9" src={profileImage} alt="" />
                        <span className="text-xs text-(--text-secondary)">
                            {course.authorName}네 산책
                        </span>
                    </div>

                    <LikeButton
                        isLiked={course.liked}
                        count={course.likeCount}
                        disabled={pendingCourseId === course.courseId}
                        onToggle={() =>
                            toggleLike({ courseId: course.courseId, liked: course.liked })
                        }
                    />
                </div>

                <div className="mt-5 flex min-w-0 items-center gap-2 px-6">
                    <h1 className="m-0 truncate text-lg leading-[22px] font-semibold text-(--black)">
                        {course.name}
                    </h1>

                    {walkType && <WalkTypeTag walkType={walkType} />}
                </div>

                <CourseStats
                    className="mt-4"
                    durationS={course.expectedDurationS}
                    distanceM={course.distanceM}
                />

                <p className="m-0 mt-5 flex min-h-[15px] items-center gap-1 px-4 text-xs text-(--text-caption)">
                    {startPoint && (
                        <>
                            <WalkerIcon />
                            시작점까지 {startPoint.distanceM}m · 도보{' '}
                            {Math.max(1, Math.ceil(startPoint.walkingDurationS / 60))}분
                        </>
                    )}
                </p>

                <div className="mt-3">
                    <Button
                        onClick={() => {
                            hideToast();
                            setStage('moving');
                        }}
                    >
                        시작점으로 이동하기 ▶
                    </Button>
                </div>
            </BottomSheet>
        );
    }

    return (
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
            <main className="content">
                <section
                    className="relative h-full min-h-[640px] overflow-hidden bg-(--gray-100)"
                    aria-label="코스 상세"
                >
                    <NaverMap
                        courseId={courseId}
                        onError={showToast}
                        style={{
                            position: 'absolute',
                            inset: `0 0 ${Math.max(sheetHeight - SHEET_RADIUS_PX, 0)}px`,
                        }}
                    />

                    <IconButton
                        src={backIcon}
                        label="뒤로 가기"
                        className="absolute top-[38px] left-3 z-2"
                        onClick={handleBack}
                    />

                    {renderSheet()}
                </section>
            </main>

            <ActiveWalkModal session={session} />

            {toastView}
        </div>
    );
}
