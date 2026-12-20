import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import BottomSheet from '@/components/common/BottomSheet';
import Button from '@/components/common/Button';
import ConfirmModal from '@/components/common/ConfirmModal';
import IconButton from '@/components/common/IconButton';
import type useWalkSession from '@/hooks/useWalkSession';
import NaverMap from './NaverMap';
import MapTypeToggle from './MapTypeToggle';
import WalkResult from './WalkResult';
import WalkStats from './WalkStats';
import { mapAssets } from './mapAssets';

type Props = {
    mode: 'normal' | 'dog' | 'course';
    courseId?: string;
    session: ReturnType<typeof useWalkSession>;
    endTitle?: string;
    completeView?: ReactNode;
    onHome: () => void;
};

export default function WalkFlow({
    mode,
    courseId,
    session,
    endTitle = '오늘의 산책을 마칠까요?',
    completeView,
    onHome,
}: Props) {
    const { walk, points, busy, action, save, quit, onNotice } = session;

    const [clock, setClock] = useState<{
        snapshot: typeof walk;
        seconds: number;
    }>({
        snapshot: null,
        seconds: 0,
    });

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

    if (!walk) return null;

    const seconds =
        clock.snapshot === walk ? clock.seconds : Math.floor(walk.activeDurationMs / 1000);

    const paused = walk.status === 'PAUSED';
    const hasNoDistance = mode !== 'course' && walk.distanceM <= 0;

    return (
        <div className="relative isolate flex min-h-0 min-w-0 flex-1 overflow-hidden">
            {walk.status === 'COMPLETED' ? (
                (completeView ?? (
                    <WalkResult
                        points={points}
                        seconds={seconds}
                        dogName={walk.dogName}
                        distanceM={walk.distanceM}
                        speed={(walk.avgSpeedMps ?? 0) * 3.6}
                        busy={busy}
                        onSave={save}
                        onHome={onHome}
                        onNotice={onNotice}
                    />
                ))
            ) : (
                <main className="content" inert={dialogOpen}>
                    <section
                        className="relative h-full min-h-[640px] overflow-hidden bg-(--gray-100)"
                        aria-label="산책 진행"
                    >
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

                        {mode !== 'course' && <MapTypeToggle mode={mode} disabled />}

                        <BottomSheet className="h-[343px] pb-[45px]" aria-label="산책 정보">
                            <WalkStats
                                seconds={seconds}
                                distanceM={
                                    mode === 'course'
                                        ? (walk.progress?.remainingDistanceM ?? walk.distanceM)
                                        : walk.distanceM
                                }
                                distanceLabel={mode === 'course' ? '남은 거리' : '이동 거리'}
                                speed={walk.currentSpeedMps * 3.6}
                            />

                            <div className="mt-auto flex w-full items-center gap-4">
                                <Button
                                    variant="walk"
                                    fullWidth={false}
                                    className="min-w-0 flex-1"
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
                        </BottomSheet>
                    </section>
                </main>
            )}

            <ConfirmModal
                isOpen={dialogOpen}
                title={
                    hasNoDistance ? (
                        <>
                            <span>{'아직 이동 거리가 없어\n발자국을 저장할 수 없어요.'}</span>
                            <span>조금 더 걸어 볼까요?</span>
                        </>
                    ) : (
                        endTitle
                    )
                }
                titleClassName={hasNoDistance ? 'flex flex-col gap-4' : ''}
                isBusy={busy}
                onCancel={() => {
                    void action('end-cancel');
                }}
                onConfirm={() => {
                    if (hasNoDistance) {
                        void quit();
                        return;
                    }

                    void action('complete');
                }}
            />
        </div>
    );
}
