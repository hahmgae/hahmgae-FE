import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import Button from '@/components/common/Button';
import MapTypeToggle from './MapTypeToggle';
import WalkFlow from './WalkFlow';
import { dogCourses } from './dogMapData';
import sharedStyles from './map.module.css';
import styles from './dogMap.module.css';

export default function DogMapPage() {
    const navigate = useNavigate();
    const [stage, setStage] = useState<'select' | 'recommend' | 'walking'>('select');
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [recommendedAgain, setRecommendedAgain] = useState(false);

    const course = selectedIndex === null ? null : dogCourses[selectedIndex];

    if (stage === 'walking' && course) {
        return <WalkFlow mode="dog" mapSrc={course.map} onHome={() => navigate('/map')} />;
    }

    return (
        <div className={sharedStyles.mapShell}>
            <main className="content">
                <section className={styles.dogPage} aria-label="멍지도">
                    {course && (
                        <img
                            className={
                                stage === 'select' ? styles.selectionMap : styles.recommendMap
                            }
                            src={course.map}
                            alt={`${course.name} 산책 코스 지도`}
                        />
                    )}

                    <MapTypeToggle mode="dog" />

                    {stage === 'select' ? (
                        <section className={styles.selectionPanel} aria-label="산책 유형 선택">
                            <div className={styles.selectionBackground} aria-hidden="true" />

                            <h1 className={styles.prompt}>오늘은 어떤 산책을 해볼까요?</h1>

                            <div className={styles.courseList}>
                                {dogCourses.map((item, index) => (
                                    <button
                                        key={item.name}
                                        type="button"
                                        className={styles.courseCard}
                                        style={
                                            {
                                                '--course-color': item.color,
                                                '--course-background': item.background,
                                            } as CSSProperties
                                        }
                                        aria-pressed={selectedIndex === index}
                                        onClick={(event) => {
                                            setSelectedIndex(index);

                                            event.currentTarget.scrollIntoView({
                                                behavior: 'smooth',
                                                block: 'nearest',
                                                inline: 'center',
                                            });
                                        }}
                                    >
                                        <img className={styles.courseIcon} src={item.icon} alt="" />

                                        <div className={styles.courseBody}>
                                            <h2>{item.name}</h2>
                                            <p>{item.description}</p>
                                        </div>

                                        <div className={styles.courseMetrics}>
                                            <span>
                                                <img src={item.timeIcon} alt="" />
                                                20분
                                            </span>

                                            <span>
                                                <img src={item.distanceIcon} alt="" />
                                                2.4km
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className={styles.selectionAction}>
                                <Button
                                    disabled={!course}
                                    onClick={() => {
                                        setRecommendedAgain(false);
                                        setStage('recommend');
                                    }}
                                >
                                    선택하기
                                </Button>
                            </div>
                        </section>
                    ) : (
                        course && (
                            <section
                                className={styles.recommendSheet}
                                aria-label="오늘의 대표 코스"
                            >
                                <div className={sharedStyles.sheetHandle} aria-hidden="true" />

                                <div className={styles.recommendHeading}>
                                    <img src={course.icon} alt="" />

                                    <div>
                                        <p>오늘의 대표 코스</p>
                                        <h1>{course.recommendations[recommendedAgain ? 1 : 0]}</h1>
                                    </div>
                                </div>

                                <dl className={styles.recommendStats}>
                                    <div>
                                        <dt>예상 산책 시간</dt>
                                        <dd>약 32분</dd>
                                    </div>

                                    <div>
                                        <dt>이동 거리</dt>
                                        <dd>
                                            2.14 <span>km</span>
                                        </dd>
                                    </div>
                                </dl>

                                <div className={styles.recommendAction}>
                                    <Button onClick={() => setStage('walking')}>산책 시작</Button>
                                </div>

                                <div className={styles.recommendFooter}>
                                    {!recommendedAgain && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setRecommendedAgain(true);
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
        </div>
    );
}
