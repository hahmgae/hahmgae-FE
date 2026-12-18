import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { walkApi, walkError } from '@/apis/walk';
import type { Course, WalkType } from '@/apis/walk';
import Button from '@/components/common/Button';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import useWalkSession from '@/hooks/useWalkSession';
import NaverMap from './NaverMap';
import MapTypeToggle from './MapTypeToggle';
import WalkFlow from './WalkFlow';
import { dogCourses } from './dogMapData';
import sharedStyles from './map.module.css';
import styles from './dogMap.module.css';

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
                    courseId={course?.courseId}
                    session={session}
                    onHome={() => navigate('/map')}
                />

                {toastView}
            </>
        );
    }

    return (
        <div className={sharedStyles.mapShell}>
            <main className="content">
                <section className={styles.dogPage} aria-label="멍지도">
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
                        <section className={styles.selectionPanel} aria-label="산책 유형 선택">
                            <div className={styles.selectionBackground} aria-hidden="true" />

                            <h1 className={styles.prompt}>오늘은 어떤 산책을 해볼까요?</h1>

                            <div className={styles.courseList}>
                                {dogCourses.map((fallback, index) => {
                                    const code = ['SNIFF', 'EASY', 'COMFORT', 'FOOTPRINT'][index];

                                    const item = items.find((entry) => entry.code === code);

                                    const available = Boolean(
                                        item?.available && item.recommendedCourse,
                                    );

                                    return (
                                        <button
                                            key={code}
                                            type="button"
                                            className={styles.courseCard}
                                            style={
                                                {
                                                    '--course-color': fallback.color,
                                                    '--course-background': fallback.background,
                                                } as CSSProperties
                                            }
                                            aria-pressed={Boolean(
                                                item && selectedId === item.walkTypeId,
                                            )}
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
                                                className={styles.courseIcon}
                                                src={fallback.icon}
                                                alt=""
                                            />

                                            <div className={styles.courseBody}>
                                                <h2>{item?.name ?? fallback.name}</h2>
                                                <p>{item?.description ?? fallback.description}</p>
                                            </div>

                                            <div className={styles.courseMetrics}>
                                                <span>
                                                    <img src={fallback.timeIcon} alt="" />
                                                    {item?.expectedDurationS == null
                                                        ? '—'
                                                        : Math.ceil(item.expectedDurationS / 60) +
                                                          '분'}
                                                </span>

                                                <span>
                                                    <img src={fallback.distanceIcon} alt="" />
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

                            <div className={styles.selectionAction}>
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
                            <section
                                className={styles.recommendSheet}
                                aria-label="오늘의 대표 코스"
                            >
                                <div className={sharedStyles.sheetHandle} aria-hidden="true" />

                                <div className={styles.recommendHeading}>
                                    <img src={visual.icon} alt="" />

                                    <div>
                                        <p>오늘의 대표 코스</p>
                                        <h1>{course.name}</h1>
                                    </div>
                                </div>

                                <dl className={styles.recommendStats}>
                                    <div>
                                        <dt>예상 산책 시간</dt>
                                        <dd>약 {Math.ceil(course.expectedDurationS / 60)}분</dd>
                                    </div>

                                    <div>
                                        <dt>이동 거리</dt>
                                        <dd>
                                            {(course.distanceM / 1000).toFixed(2)} <span>km</span>
                                        </dd>
                                    </div>
                                </dl>

                                <div className={styles.recommendAction}>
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

                                <div className={styles.recommendFooter}>
                                    {!recommendedAgain && (
                                        <button
                                            type="button"
                                            disabled={busy || session.busy}
                                            onClick={() => {
                                                void recommendAgain();
                                            }}
                                        >
                                            다시 추천
                                        </button>
                                    )}
                                </div>
                            </section>
                        )
                    )}
                </section>
            </main>

            {toastView}
        </div>
    );
}
