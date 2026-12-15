import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import MapTypeToggle from './MapTypeToggle';
import WalkResult from './WalkResult';
import WalkStats from './WalkStats';
import { mapAssets } from './mapAssets';
import styles from './map.module.css';

type EndWalkDialogProps = {
    onContinue: () => void;
    onFinish: () => void;
};

function EndWalkDialog({ onContinue, onFinish }: EndWalkDialogProps) {
    const dialogRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const previousFocus = document.activeElement;

        dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();

        return () => {
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
                previousFocus.focus();
            }
        };
    }, []);

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.key === 'Escape') {
            event.preventDefault();
            onContinue();
            return;
        }

        if (event.key !== 'Tab') {
            return;
        }

        const buttons =
            dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');

        if (!buttons?.length) {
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

    return (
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
                        onClick={onContinue}
                    >
                        계속하기
                    </Button>

                    <Button fullWidth={false} className={styles.finishButton} onClick={onFinish}>
                        그만하기
                    </Button>
                </div>
            </section>
        </div>
    );
}

type WalkFlowProps = {
    mode: 'normal' | 'dog';
    mapSrc?: string;
    onHome: () => void;
};

export default function WalkFlow({ mode, mapSrc = mapAssets.walkingMap, onHome }: WalkFlowProps) {
    const [phase, setPhase] = useState<'loading' | 'walking' | 'paused' | 'finished'>('loading');
    const [seconds, setSeconds] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const { toast, showToast, hideToast } = useToast();

    useEffect(() => {
        if (phase !== 'loading') {
            return;
        }

        const timer = window.setTimeout(() => {
            setPhase('walking');
        }, 1500);

        return () => window.clearTimeout(timer);
    }, [phase]);

    useEffect(() => {
        if (phase !== 'walking' || dialogOpen) {
            return;
        }

        const timer = window.setInterval(() => {
            setSeconds((current) => current + 1);
        }, 1000);

        return () => window.clearInterval(timer);
    }, [phase, dialogOpen]);

    function togglePause() {
        if (phase === 'walking') {
            setPhase('paused');
            showToast('산책 기록이 중단되었습니다.');
        } else if (phase === 'paused') {
            hideToast();
            setPhase('walking');
        }
    }

    function returnHome() {
        hideToast();
        onHome();
    }

    const isLoading = phase === 'loading';

    return (
        <div className={styles.mapShell}>
            {phase === 'finished' ? (
                <WalkResult
                    seconds={seconds}
                    dogName="콩이"
                    onHome={returnHome}
                    onNotice={showToast}
                />
            ) : (
                <main className="content" inert={dialogOpen}>
                    <section className={styles.mapPage} aria-label="산책 진행">
                        {!isLoading && (
                            <img className={styles.mapImage} src={mapSrc} alt="산책 코스 지도" />
                        )}

                        <MapTypeToggle mode={mode} disabled />

                        {isLoading && (
                            <div
                                className={styles.loadingArea}
                                role="status"
                                aria-label="지도 로딩 중"
                            >
                                <div className={styles.loadingImage}>
                                    <img src={mapAssets.loading} alt="" />
                                </div>
                            </div>
                        )}

                        <section className={styles.walkSheet} aria-label="산책 정보">
                            <div className={styles.sheetHandle} aria-hidden="true" />

                            <WalkStats seconds={seconds} speed={phase === 'paused' ? 0 : 4.6} />

                            <div className={styles.walkActions}>
                                <Button
                                    variant="walk"
                                    className={styles.endButton}
                                    disabled={isLoading}
                                    onClick={() => {
                                        hideToast();
                                        setDialogOpen(true);
                                    }}
                                >
                                    산책 종료
                                </Button>

                                <IconButton
                                    src={phase === 'paused' ? mapAssets.play : mapAssets.pause}
                                    label={phase === 'paused' ? '산책 재개' : '산책 일시정지'}
                                    variant="round"
                                    disabled={isLoading}
                                    onClick={togglePause}
                                />
                            </div>
                        </section>
                    </section>
                </main>
            )}

            {dialogOpen && (
                <EndWalkDialog
                    onContinue={() => {
                        setDialogOpen(false);
                    }}
                    onFinish={() => {
                        setDialogOpen(false);
                        hideToast();
                        setPhase('finished');
                    }}
                />
            )}

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </div>
    );
}
