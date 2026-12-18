import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import type useWalkSession from '@/hooks/useWalkSession';
import NaverMap from './NaverMap';
import MapTypeToggle from './MapTypeToggle';
import WalkResult from './WalkResult';
import WalkStats from './WalkStats';
import { mapAssets } from './mapAssets';
import styles from './map.module.css';

type Props = {
    mode: 'normal' | 'dog';
    courseId?: string;
    session: ReturnType<typeof useWalkSession>;
    onHome: () => void;
};

export default function WalkFlow({ mode, courseId, session, onHome }: Props) {
    const { walk, points, busy, action, save, onNotice } = session;

    const [clock, setClock] = useState<{
        snapshot: typeof walk;
        seconds: number;
    }>({
        snapshot: null,
        seconds: 0,
    });

    const dialogRef = useRef<HTMLElement>(null);
    const dialogOpen = walk?.status === 'END_CONFIRM';

    useEffect(() => {
        if (!walk || walk.status !== 'RUNNING') return;

        const receivedAt = Date.now();

        const timer = window.setInterval(() => {
            setClock({
                snapshot: walk,
                seconds: Math.floor((walk.activeDurationMs + Date.now() - receivedAt) / 1000),
            });
        }, 1000);

        return () => {
            window.clearInterval(timer);
        };
    }, [walk]);

    useEffect(() => {
        if (!dialogOpen) return;

        const previous = document.activeElement;

        dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();

        return () => {
            if (previous instanceof HTMLElement && previous.isConnected) {
                previous.focus();
            }
        };
    }, [dialogOpen]);

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.key === 'Escape' && !busy) {
            event.preventDefault();
            void action('end-cancel');
        }

        if (event.key !== 'Tab') return;

        const buttons =
            dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');

        if (!buttons?.length) {
            event.preventDefault();
            return;
        }

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    if (!walk) return null;

    const seconds =
        clock.snapshot === walk ? clock.seconds : Math.floor(walk.activeDurationMs / 1000);

    const paused = walk.status === 'PAUSED';

    return (
        <div className={styles.mapShell}>
            {walk.status === 'COMPLETED' ? (
                <WalkResult
                    seconds={seconds}
                    dogName={walk.dogName}
                    distanceM={walk.distanceM}
                    speed={(walk.avgSpeedMps ?? 0) * 3.6}
                    busy={busy}
                    onSave={save}
                    onHome={onHome}
                    onNotice={onNotice}
                />
            ) : (
                <main className="content" inert={dialogOpen}>
                    <section className={styles.mapPage} aria-label="산책 진행">
                        <NaverMap
                            courseId={courseId}
                            points={points}
                            follow
                            onError={onNotice}
                            style={{
                                position: 'absolute',
                                zIndex: 0,
                                inset: '0 0 318px',
                            }}
                        />

                        <MapTypeToggle mode={mode} disabled />

                        <section className={styles.walkSheet} aria-label="산책 정보">
                            <div className={styles.sheetHandle} aria-hidden="true" />

                            <WalkStats
                                seconds={seconds}
                                distanceM={walk.distanceM}
                                speed={walk.currentSpeedMps * 3.6}
                            />

                            <div className={styles.walkActions}>
                                <Button
                                    variant="walk"
                                    className={styles.endButton}
                                    disabled={busy || dialogOpen}
                                    onClick={() => {
                                        void action('end-confirm');
                                    }}
                                >
                                    산책 종료
                                </Button>

                                <IconButton
                                    src={paused ? mapAssets.play : mapAssets.pause}
                                    label={paused ? '산책 재개' : '산책 일시정지'}
                                    variant="round"
                                    disabled={busy || dialogOpen}
                                    onClick={() => {
                                        void action(paused ? 'resume' : 'pause');
                                    }}
                                />
                            </div>
                        </section>
                    </section>
                </main>
            )}

            {dialogOpen && (
                <div className={styles.modalOverlay}>
                    <section
                        ref={dialogRef}
                        className={styles.endDialog}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="walk-end-title"
                        tabIndex={-1}
                        onKeyDown={handleKeyDown}
                    >
                        <h2 id="walk-end-title">오늘의 산책을 마칠까요?</h2>

                        <div className={styles.dialogActions}>
                            <Button
                                fullWidth={false}
                                className={styles.continueButton}
                                disabled={busy}
                                onClick={() => {
                                    void action('end-cancel');
                                }}
                            >
                                계속하기
                            </Button>

                            <Button
                                fullWidth={false}
                                className={styles.finishButton}
                                disabled={busy}
                                onClick={() => {
                                    void action('complete');
                                }}
                            >
                                그만하기
                            </Button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
