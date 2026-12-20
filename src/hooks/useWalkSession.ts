import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { hasValidAuth } from '@/apis/axios';
import { currentPosition, walkApi, walkError } from '@/apis/walk';
import type { ActiveWalk, GpsPoint, RoutePoint, WalkData } from '@/apis/walk';

type StartOptions = {
    mode: 'normal' | 'dog' | 'course';
    walkTypeId?: string;
    followedCourseId?: string;
    onNotice: (message: string) => void;
};

type Action = 'pause' | 'resume' | 'end-confirm' | 'end-cancel' | 'complete';

const WALK_MODES = {
    normal: 'GENERAL',
    dog: 'DOG_MAP',
    course: 'COURSE_GUIDED',
} as const;

function walkPath(active: ActiveWalk) {
    if (active.mode === 'GENERAL') return '/map';
    if (active.mode === 'DOG_MAP') return '/dog-map';

    return `/popular/${encodeURIComponent(String(active.followedCourseId ?? ''))}`;
}

export default function useWalkSession(options: StartOptions) {
    const navigate = useNavigate();
    const location = useLocation();
    const [walk, setWalk] = useState<WalkData | null>(null);
    const [points, setPoints] = useState<RoutePoint[]>([]);
    const [busy, setBusy] = useState(false);
    const [checking, setChecking] = useState(() => hasValidAuth());
    const [conflict, setConflict] = useState<ActiveWalk | null>(null);
    const { onNotice, mode } = options;

    const courseKey = mode === 'course' ? String(options.followedCourseId ?? '') : '';
    const endRequested = (location.state as { endWalk?: boolean } | null)?.endWalk === true;

    const walkRef = useRef<WalkData | null>(null);
    const locked = useRef(false);
    const pending = useRef<GpsPoint | null>(null);
    const nextSeq = useRef(0);
    const lastRecordedAt = useRef(0);
    const uploadPromise = useRef<Promise<void> | null>(null);

    const updateWalk = useCallback((patch: Partial<WalkData>) => {
        const current = walkRef.current;
        if (!current) return;

        const next = { ...current, ...patch };
        walkRef.current = next;
        setWalk(next);
    }, []);

    const flush = useCallback((): Promise<void> => {
        if (uploadPromise.current) {
            return uploadPromise.current;
        }

        const active = walkRef.current;
        const point = pending.current;

        if (!active || !point) {
            return Promise.resolve();
        }

        const operation = (async () => {
            const response = await walkApi.points(active.walkId, [point]);

            updateWalk(response);
            setPoints((current) => [...current, point]);
            nextSeq.current = point.seq + 1;
            pending.current = null;
        })();

        const tracked = operation.finally(() => {
            uploadPromise.current = null;
        });

        uploadPromise.current = tracked;
        return tracked;
    }, [updateWalk]);

    const isSameWalk = useCallback(
        (active: ActiveWalk) =>
            active.mode === WALK_MODES[mode] &&
            (mode !== 'course' || String(active.followedCourseId ?? '') === courseKey),
        [mode, courseKey],
    );

    const restore = useCallback((active: ActiveWalk) => {
        if (
            active.status === 'COMPLETED' ||
            !Number.isInteger(active.nextSeq) ||
            active.nextSeq < 0 ||
            !Number.isInteger(active.segmentNo) ||
            active.segmentNo < 1
        ) {
            throw new Error('진행 중인 산책 응답을 확인해 주세요.');
        }

        pending.current = null;
        uploadPromise.current = null;
        nextSeq.current = active.nextSeq;

        lastRecordedAt.current = active.points.reduce((latest, point) => {
            const timestamp = Date.parse(point.recordedAt);
            return Number.isFinite(timestamp) ? Math.max(latest, timestamp) : latest;
        }, 0);

        walkRef.current = active;
        setPoints(active.points);
        setWalk(active);
    }, []);

    useEffect(() => {
        if (walkRef.current || !hasValidAuth()) return;

        let disposed = false;
        locked.current = true;

        async function check() {
            try {
                const active = await walkApi.active();

                if (disposed || !active) return;

                if (!isSameWalk(active)) {
                    setConflict(active);
                    return;
                }

                restore(active);

                if (endRequested) {
                    if (active.status === 'RUNNING' || active.status === 'PAUSED') {
                        const response = await walkApi.action(active.walkId, 'end-confirm');

                        if (disposed) return;

                        updateWalk(response);
                    }

                    navigate(location.pathname, { replace: true, state: null });
                } else {
                    onNotice('종료하지 않은 산책을 불러왔습니다.');
                }
            } catch (cause) {
                if (!disposed) onNotice(walkError(cause));
            } finally {
                if (!disposed) {
                    locked.current = false;
                    setChecking(false);
                }
            }
        }

        void check();

        return () => {
            disposed = true;
        };
    }, [isSameWalk, restore, updateWalk, onNotice, endRequested, navigate, location.pathname]);

    async function start() {
        if (locked.current || walkRef.current) return;

        if (!hasValidAuth()) {
            navigate('/login');
            return;
        }

        locked.current = true;
        setBusy(true);

        try {
            const active = await walkApi.active();

            if (active) {
                if (isSameWalk(active)) {
                    restore(active);
                    onNotice('종료하지 않은 산책을 불러왔습니다.');
                } else {
                    setConflict(active);
                }

                return;
            }

            const position = await currentPosition();

            const me = await walkApi.me();

            if (!me.dog) {
                throw new Error('등록된 반려견 정보가 없습니다.');
            }

            if (options.mode === 'dog' && !options.walkTypeId) {
                throw new Error('산책 유형을 먼저 선택해 주세요.');
            }

            if (options.mode === 'course' && !options.followedCourseId) {
                throw new Error('따라갈 코스를 찾을 수 없습니다.');
            }

            const response = await walkApi.start({
                dogId: String(me.dog.dogId),
                mode: WALK_MODES[options.mode],
                ...(options.mode === 'dog'
                    ? {
                          walkTypeId: options.walkTypeId,
                          followedCourseId: options.followedCourseId,
                      }
                    : {}),
                ...(options.mode === 'course'
                    ? {
                          followedCourseId: options.followedCourseId,
                          position: {
                              latitude: position.coords.latitude,
                              longitude: position.coords.longitude,
                          },
                      }
                    : {}),
            });

            walkRef.current = response;
            setWalk(response);
        } catch (cause) {
            onNotice(walkError(cause));
        } finally {
            locked.current = false;
            setBusy(false);
        }
    }

    async function action(name: Action) {
        const active = walkRef.current;

        if (!active || locked.current) return;

        locked.current = true;
        setBusy(true);

        try {
            // GPS 전송을 마친 뒤 산책 상태를 변경합니다.
            await flush();

            const response = await walkApi.action(active.walkId, name);

            updateWalk(response);

            if (name === 'complete') {
                try {
                    const detail = await walkApi.detail(active.walkId);

                    updateWalk(detail);
                    setPoints(detail.points ?? []);
                } catch (cause) {
                    onNotice(walkError(cause));
                }
            }
        } catch (cause) {
            // 상태 변경 응답을 받지 못했다면 실제 서버 상태를 조회합니다.
            try {
                const detail = await walkApi.detail(active.walkId);

                updateWalk(detail);

                if (detail.status === 'COMPLETED') {
                    setPoints(detail.points ?? []);
                }
            } catch {
                // 조회도 실패하면 마지막으로 확인한 상태를 유지합니다.
            }

            onNotice(walkError(cause));
        } finally {
            locked.current = false;
            setBusy(false);
        }
    }

    async function save(name: string, shared: boolean): Promise<boolean> {
        const active = walkRef.current;

        if (!active || locked.current) return false;

        const trimmed = name.trim();

        if (!trimmed || trimmed.length > 150) {
            onNotice('발자국 이름을 1~150자로 입력해 주세요.');
            return false;
        }

        locked.current = true;
        setBusy(true);

        try {
            await walkApi.save(active.walkId, trimmed, shared);
            return true;
        } catch (cause) {
            onNotice(walkError(cause));
            return false;
        } finally {
            locked.current = false;
            setBusy(false);
        }
    }

    useEffect(() => {
        if (walk?.status !== 'RUNNING') return;

        let disposed = false;
        let sampling = false;

        async function sample() {
            if (sampling || locked.current || disposed) {
                return;
            }

            sampling = true;

            try {
                // 실패했던 좌표는 동일한 순번으로 재전송합니다.
                if (pending.current) {
                    await flush();
                    return;
                }

                const position = await currentPosition();
                const active = walkRef.current;

                if (disposed || locked.current || active?.status !== 'RUNNING') {
                    return;
                }

                const startedAtMs = active.startedAt ? Date.parse(active.startedAt) : null;

                if (
                    position.timestamp <= lastRecordedAt.current ||
                    (startedAtMs !== null &&
                        Number.isFinite(startedAtMs) &&
                        position.timestamp < startedAtMs)
                ) {
                    return;
                }

                lastRecordedAt.current = position.timestamp;

                pending.current = {
                    seq: nextSeq.current,
                    segmentNo: active.segmentNo,
                    recordedAt: new Date(position.timestamp).toISOString(),
                    latitude: Number(position.coords.latitude.toFixed(7)),
                    longitude: Number(position.coords.longitude.toFixed(7)),
                    accuracyM: Number.isFinite(position.coords.accuracy)
                        ? Math.min(
                              999999.99,
                              Math.max(0, Number(position.coords.accuracy.toFixed(2))),
                          )
                        : null,
                };

                await flush();
            } catch (cause) {
                if (!disposed) {
                    onNotice(walkError(cause));
                }
            } finally {
                sampling = false;
            }
        }

        void sample();

        const timer = window.setInterval(() => {
            void sample();
        }, 5000);

        return () => {
            disposed = true;
            window.clearInterval(timer);
        };
    }, [walk?.status, flush, onNotice]);

    useEffect(() => {
        if (!walk) return;

        function warnBeforeLeave(event: BeforeUnloadEvent) {
            event.preventDefault();
            event.returnValue = '';
        }

        window.addEventListener('beforeunload', warnBeforeLeave);

        return () => {
            window.removeEventListener('beforeunload', warnBeforeLeave);
        };
    }, [walk]);

    async function quit() {
        const active = walkRef.current;

        if (!active || locked.current) return;

        locked.current = true;
        setBusy(true);

        try {
            await flush();
            await walkApi.action(active.walkId, 'complete');

            walkRef.current = null;
            pending.current = null;
            nextSeq.current = 0;
            lastRecordedAt.current = 0;
            setWalk(null);
            setPoints([]);
            navigate('/map');
        } catch (cause) {
            onNotice(walkError(cause));
        } finally {
            locked.current = false;
            setBusy(false);
        }
    }

    function reset() {
        if (walkRef.current?.status !== 'COMPLETED') return;

        walkRef.current = null;
        pending.current = null;
        nextSeq.current = 0;
        lastRecordedAt.current = 0;
        setWalk(null);
        setPoints([]);
    }

    function openConflict(endWalk: boolean) {
        if (!conflict) return;

        const path = walkPath(conflict);

        setConflict(null);
        navigate(path, { state: endWalk ? { endWalk: true } : null });
    }

    return {
        reset,
        onNotice,
        walk,
        points,
        busy: busy || checking,
        conflict,
        resumeConflict: () => openConflict(false),
        endConflict: () => openConflict(true),
        start,
        action,
        save,
        quit,
    };
}
