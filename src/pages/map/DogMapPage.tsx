import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { walkApi, walkError } from '@/apis/walk';
import type { Course, WalkType } from '@/apis/walk';
import BottomSheet from '@/components/common/BottomSheet';
import Button from '@/components/common/Button';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import useWalkSession from '@/hooks/useWalkSession';
import ActiveWalkModal from './ActiveWalkModal';
import NaverMap from './NaverMap';
import MapTypeToggle from './MapTypeToggle';
import WalkFlow from './WalkFlow';
import { dogCourses } from './dogMapData';

const appearanceIndex: Record<string, number> = {
    SNIFF: 0,
    EASY: 1,
    COMFORT: 2,
    FOOTPRINT: 3,
};

function appearance(code: string) {
    return dogCourses[appearanceIndex[code] ?? 0];
}

export default function DogMapPage() {
    const navigate = useNavigate();
    const { toast, showToast, hideToast } = useToast();

    const [items, setItems] = useState<WalkType[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [course, setCourse] = useState<Course | null>(null);
    const [stage, setStage] = useState<'select' | 'recommend'>('select');
    const [busy, setBusy] = useState(false);
    const [recommendedAgain, setRecommendedAgain] = useState(false);

    const lock = useRef(false);

    const selected = items.find((item) => item.walkTypeId === selectedId);
    const visual = selected ? appearance(selected.code) : null;

    const session = useWalkSession({
        mode: 'dog',
        walkTypeId: selected?.walkTypeId,
        followedCourseId: course?.courseId,
        onNotice: showToast,
    });

    useEffect(() => {
        let disposed = false;

        walkApi
            .types()
            .then((response) => {
                if (!disposed) {
                    setItems(response.items);
                }
            })
            .catch((error: unknown) => {
                if (!disposed) {
                    showToast(walkError(error));
                }
            });

        return () => {
            disposed = true;
        };
    }, [showToast]);

    async function recommendAgain() {
        if (!selected || !course || lock.current || recommendedAgain) {
            return;
        }

        lock.current = true;
        setBusy(true);
        hideToast();

        try {
            const response = await walkApi.recommend(selected.walkTypeId, course.courseId);

            setCourse(response.course);
            setRecommendedAgain(true);
        } catch (error) {
            showToast(walkError(error));
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    const toastView = <Toast message={toast?.message ?? null} messageId={toast?.id} />;

    if (session.walk) {
        return (
            <>
                <WalkFlow
                    mode="dog"
                    courseId={
                        course?.courseId ??
                        (session.walk.followedCourseId != null
                            ? String(session.walk.followedCourseId)
                            : undefined)
                    }
                    session={session}
                    onHome={() => navigate('/map')}
                />

                {toastView}
            </>
        );
    }

    return (
        <div className="relative isolate flex min-h-0 min-w-0 flex-1 overflow-hidden">
            <main className="content">
                <section
                    className="relative h-full min-h-[740px] overflow-hidden bg-(--gray-100)"
                    aria-label="멍지도"
                >
                    <NaverMap
                        courseId={
                            stage === 'recommend'
                                ? course?.courseId
                                : selected?.recommendedCourse?.courseId
                        }
                        onError={showToast}
                        style={{
                            position: 'absolute',
                            inset: stage === 'select' ? '0 0 343px' : '0 0 299px',
                        }}
                    />

                    <MapTypeToggle mode="dog" disabled={busy || session.busy} />

                    {stage === 'select' ? (
                        <section
                            className="absolute inset-x-0 bottom-0 h-[457px]"
                            aria-label="산책 유형 선택"
                        >
                            <div
                                className="absolute inset-x-0 bottom-0 h-[343px] bg-(--background)"
                                aria-hidden="true"
                            />

                            <div className="relative mt-[45px] flex snap-x snap-proximity [scrollbar-width:none] gap-[18px] overflow-x-auto px-5 pt-[18px] pb-3 [&::-webkit-scrollbar]:hidden">
                                {' '}
                                {dogCourses.map((fallback, index) => {
                                    const code = ['SNIFF', 'EASY', 'COMFORT', 'FOOTPRINT'][index];

                                    const item = items.find((entry) => entry.code === code);

                                    const available = Boolean(
                                        item?.available && item.recommendedCourse,
                                    );

                                    const isSelected = Boolean(
                                        item && selectedId === item.walkTypeId,
                                    );

                                    return (
                                        <button
                                            key={code}
                                            type="button"
                                            className={`flex h-[254px] w-[199px] flex-[0_0_199px] snap-center flex-col rounded-[20px] bg-(--white) text-left text-(--text-primary) transition-[transform,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--course-color) motion-reduce:transition-none ${
                                                isSelected
                                                    ? '-translate-y-2.5 border-2 border-(--course-color) px-[13px] py-[17px]'
                                                    : 'border border-(--border) px-3.5 py-[18px]'
                                            }`}
                                            style={
                                                {
                                                    '--course-color': fallback.color,
                                                    '--course-background': fallback.background,
                                                } as CSSProperties
                                            }
                                            aria-pressed={isSelected}
                                            aria-disabled={!available}
                                            onClick={(event) => {
                                                if (!item || !available) {
                                                    showToast('현재 추천 가능한 코스가 없습니다.');
                                                    return;
                                                }

                                                hideToast();
                                                setSelectedId(item.walkTypeId);

                                                event.currentTarget.scrollIntoView({
                                                    behavior: 'smooth',
                                                    block: 'nearest',
                                                    inline: 'center',
                                                });
                                            }}
                                        >
                                            <img
                                                className="block h-[50px] w-12 shrink-0 object-contain object-left"
                                                src={fallback.icon}
                                                alt=""
                                            />

                                            <div className="min-h-0 flex-1 border-b border-(--border) py-3">
                                                <h2 className="m-0 mb-[17px] text-[22px] leading-[26px] font-semibold">
                                                    {item?.name ?? fallback.name}
                                                </h2>
                                                <p className="m-0 text-base leading-[19px] font-normal break-keep text-(--gray-500)">
                                                    {item?.description ?? fallback.description}
                                                </p>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-(--course-background) px-2 py-1.5 text-sm leading-[17px] font-normal whitespace-nowrap text-(--course-color)">
                                                    <img
                                                        className="size-5 shrink-0"
                                                        src={fallback.timeIcon}
                                                        alt=""
                                                    />
                                                    {item?.expectedDurationS == null
                                                        ? '—'
                                                        : Math.ceil(item.expectedDurationS / 60) +
                                                          '분'}
                                                </span>

                                                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-(--course-background) px-2 py-1.5 text-sm leading-[17px] font-normal whitespace-nowrap text-(--course-color)">
                                                    <img
                                                        className="size-5 shrink-0"
                                                        src={fallback.distanceIcon}
                                                        alt=""
                                                    />
                                                    {item?.expectedDistanceM == null
                                                        ? '—'
                                                        : (item.expectedDistanceM / 1000).toFixed(
                                                              2,
                                                          ) + 'km'}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="absolute right-5 bottom-[45px] left-5">
                                <Button
                                    disabled={!selected?.available || !selected.recommendedCourse}
                                    onClick={() => {
                                        if (!selected?.recommendedCourse) return;

                                        setCourse(selected.recommendedCourse);
                                        setRecommendedAgain(false);
                                        hideToast();
                                        setStage('recommend');
                                    }}
                                >
                                    선택하기
                                </Button>
                            </div>
                        </section>
                    ) : (
                        selected &&
                        course &&
                        visual && (
                            <BottomSheet className="h-[324px] pb-4" aria-label="오늘의 대표 코스">
                                <div className="mt-8 flex items-center gap-3.5 px-2">
                                    <img
                                        className="size-[54px] shrink-0 object-contain"
                                        src={visual.icon}
                                        alt=""
                                    />

                                    <div className="min-w-0">
                                        <p className="m-0 text-sm leading-[17px] font-normal text-(--text-caption)">
                                            오늘의 대표 코스
                                        </p>
                                        <h1 className="m-0 mt-2 text-[22px] leading-[26px] font-semibold break-keep text-(--text-primary)">
                                            {course.name}
                                        </h1>
                                    </div>
                                </div>

                                <dl className="relative m-0 mt-7 flex items-center justify-center gap-[50px] text-center after:absolute after:top-[5px] after:left-1/2 after:h-[34px] after:w-px after:bg-(--border) after:content-['']">
                                    <div className="min-w-[100px]">
                                        <dt className="text-base leading-[19px] font-normal text-(--text-secondary)">
                                            예상 산책 시간
                                        </dt>
                                        <dd className="m-0 mt-1.5 text-xl leading-6 font-semibold text-(--text-primary)">
                                            약 {Math.ceil(course.expectedDurationS / 60)}분
                                        </dd>
                                    </div>

                                    <div className="min-w-[100px]">
                                        <dt className="text-base leading-[19px] font-normal text-(--text-secondary)">
                                            이동 거리
                                        </dt>
                                        <dd className="m-0 mt-1.5 text-xl leading-6 font-semibold text-(--text-primary)">
                                            {(course.distanceM / 1000).toFixed(2)}{' '}
                                            <span className="text-xs font-normal text-(--text-secondary)">
                                                km
                                            </span>
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-auto">
                                    <Button
                                        disabled={busy}
                                        loading={session.busy}
                                        onClick={() => {
                                            hideToast();
                                            void session.start();
                                        }}
                                    >
                                        산책 시작
                                    </Button>
                                </div>

                                <div className="flex h-[29px] shrink-0 items-end justify-center">
                                    {!recommendedAgain && (
                                        <button
                                            type="button"
                                            className="border-0 bg-transparent p-0 text-base leading-[19px] font-normal text-(--text-caption) underline [text-underline-position:from-font]"
                                            disabled={busy || session.busy}
                                            onClick={() => {
                                                void recommendAgain();
                                            }}
                                        >
                                            다시 추천
                                        </button>
                                    )}
                                </div>
                            </BottomSheet>
                        )
                    )}
                </section>
            </main>

            <ActiveWalkModal session={session} />

            {toastView}
        </div>
    );
}
