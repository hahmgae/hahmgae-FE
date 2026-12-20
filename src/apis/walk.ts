import axios from 'axios';
import { api } from './axios';

export type RoutePoint = {
    seq: number;
    segmentNo: number;
    latitude: number;
    longitude: number;
};

export type GpsPoint = RoutePoint & {
    recordedAt: string;
    accuracyM: number | null;
};

export type WalkStatus = 'RUNNING' | 'PAUSED' | 'END_CONFIRM' | 'COMPLETED';

export type WalkState = {
    walkId: string;
    status: WalkStatus;
    segmentNo: number;
    activeDurationMs: number;
    currentSpeedMps: number;
};

export type WalkProgress = {
    followedCourseId: string;
    remainingDistanceM: number;
    matchStatus: 'ON_ROUTE' | 'OFF_ROUTE';
    progressPercent: number;
};

export type WalkMode = 'GENERAL' | 'DOG_MAP' | 'COURSE_GUIDED';

export type WalkData = WalkState & {
    dogName: string;
    followedCourseId?: number | null;
    distanceM: number;
    startedAt?: string;
    avgSpeedMps?: number;
    points?: RoutePoint[];
    progress?: WalkProgress | null;
};

export type ActiveWalk = Omit<WalkData, 'points'> & {
    dogId: number;
    nextSeq: number;
    mode: WalkMode;
    followedCourseId: number | null;
    points: (RoutePoint & {
        recordedAt: string;
    })[];
};

export type Course = {
    courseId: string;
    name: string;
    expectedDurationS: number;
    distanceM: number;
};

export type WalkType = {
    walkTypeId: string;
    code: string;
    name: string;
    description: string;
    expectedDurationS: number | null;
    expectedDistanceM: number | null;
    available: boolean;
    recommendedCourse: Course | null;
};

type Envelope<T> = {
    success: boolean;
    code: string;
    message: string;
    data: T | null;
};

export async function request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    url: string,
    data?: unknown,
): Promise<T> {
    if (!import.meta.env.VITE_API_BASE_URL?.trim()) {
        throw new Error('API 서버 주소가 설정되지 않았습니다.');
    }

    const response = await api.request<Envelope<T>>({
        method,
        url,
        data,
    });

    if (!response.data.success || response.data.data === null) {
        throw new Error(response.data.message || '서버 응답을 확인할 수 없습니다.');
    }

    return response.data.data;
}

type Coordinate = {
    latitude: number;
    longitude: number;
};

const FAKE_ROUTE_SPEED_MPS = 5;
const METERS_PER_DEGREE = 111320;

let fakeRoute: Coordinate[] | null = null;
let fakeRouteStartedAt: number | null = null;

export const isFakeGps = import.meta.env.DEV && import.meta.env.VITE_FAKE_GPS === 'true';

export function setFakeRoute(points: RoutePoint[] | null) {
    fakeRoute = points?.length
        ? points.map(({ latitude, longitude }) => ({ latitude, longitude }))
        : null;
    fakeRouteStartedAt = null;
}

function distanceMeters(from: Coordinate, to: Coordinate) {
    const latitudeMeters = (to.latitude - from.latitude) * METERS_PER_DEGREE;
    const longitudeMeters =
        (to.longitude - from.longitude) *
        METERS_PER_DEGREE *
        Math.cos((from.latitude * Math.PI) / 180);

    return Math.hypot(latitudeMeters, longitudeMeters);
}

function fakeRoutePosition(route: Coordinate[], timestamp: number): Coordinate {
    if (fakeRouteStartedAt === null) {
        return route[0];
    }

    let remainingMeters = ((timestamp - fakeRouteStartedAt) / 1000) * FAKE_ROUTE_SPEED_MPS;

    for (let index = 1; index < route.length; index += 1) {
        const from = route[index - 1];
        const to = route[index];
        const segmentMeters = distanceMeters(from, to);

        if (remainingMeters <= segmentMeters) {
            const ratio = segmentMeters === 0 ? 0 : remainingMeters / segmentMeters;

            return {
                latitude: from.latitude + (to.latitude - from.latitude) * ratio,
                longitude: from.longitude + (to.longitude - from.longitude) * ratio,
            };
        }

        remainingMeters -= segmentMeters;
    }

    return route[route.length - 1];
}

export const walkApi = {
    me: () =>
        request<{
            name: string;
            dog: {
                dogId: number;
                name: string;
                size: string;
            } | null;
        }>('GET', '/api/v1/members/me'),

    active: async (): Promise<ActiveWalk | null> => {
        if (!import.meta.env.VITE_API_BASE_URL?.trim()) {
            throw new Error('API 서버 주소가 설정되지 않았습니다.');
        }

        const { data: response } = await api.get<Envelope<ActiveWalk>>('/api/v1/walks/active');

        if (!response.success) {
            throw new Error(response.message || '진행 중인 산책을 조회하지 못했습니다.');
        }

        return response.data;
    },

    types: () => request<{ items: WalkType[] }>('GET', '/api/v1/walk-types'),
    recommend: (typeId: string, excludeCourseId: string) =>
        request<{
            walkTypeId: string;
            course: Course;
        }>(
            'GET',
            `/api/v1/walk-types/${encodeURIComponent(typeId)}` +
                `/recommended-course?excludeCourseId=${encodeURIComponent(excludeCourseId)}`,
        ),

    route: (courseId: string) =>
        request<{
            courseId: string;
            points: RoutePoint[];
        }>('GET', `/api/v1/courses/${encodeURIComponent(courseId)}/route`),

    start: async (payload: {
        dogId: string;
        mode: WalkMode;
        walkTypeId?: string;
        followedCourseId?: string;
        position?: { latitude: number; longitude: number };
    }) => {
        const response = await request<WalkData>('POST', '/api/v1/walks', payload);

        if (payload.mode === 'COURSE_GUIDED' && fakeRoute) {
            fakeRouteStartedAt = Date.now();
        }

        return response;
    },

    detail: (walkId: string) =>
        request<WalkData>('GET', `/api/v1/walks/${encodeURIComponent(walkId)}`),

    points: (walkId: string, points: GpsPoint[]) =>
        request<
            WalkState & {
                distanceM: number;
                acceptedCount: number;
                duplicateCount: number;
                progress?: WalkProgress | null;
            }
        >('POST', `/api/v1/walks/${encodeURIComponent(walkId)}/points`, { points }),

    action: (
        walkId: string,
        action: 'pause' | 'resume' | 'end-confirm' | 'end-cancel' | 'complete',
    ) =>
        request<
            WalkState & {
                distanceM?: number;
                avgSpeedMps?: number;
            }
        >('POST', `/api/v1/walks/${encodeURIComponent(walkId)}/${action}`),

    save: (walkId: string, name: string, sharePublicly: boolean) =>
        request<{
            walkId: string;
            name: string;
            courseId: string;
            visibility: string;
        }>('PUT', `/api/v1/walks/${encodeURIComponent(walkId)}/result`, { name, sharePublicly }),
};

export function walkError(error: unknown): string {
    if (axios.isAxiosError<Envelope<unknown>>(error)) {
        if (!error.response) {
            return error.code === 'ECONNABORTED'
                ? '응답 시간이 초과되었습니다. 처리 여부를 확인한 뒤 다시 시도해 주세요.'
                : '서버에 연결할 수 없습니다. BE 실행 상태를 확인해 주세요.';
        }

        if (error.response.status === 401) {
            return '로그인이 필요하거나 만료되었습니다. 다시 로그인해 주세요.';
        }

        if (error.response.status >= 500) {
            return '서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
        }

        return error.response.data?.message || `요청에 실패했습니다. (${error.response.status})`;
    }

    return error instanceof Error ? error.message : '요청을 처리하지 못했습니다.';
}

let fakeStartedAt: number | null = null;
let fakeLastTimestamp = 0;

function createFakePosition(): GeolocationPosition {
    const timestamp = Math.max(Date.now(), fakeLastTimestamp + 1);
    fakeLastTimestamp = timestamp;

    if (fakeStartedAt === null) {
        fakeStartedAt = timestamp;
    }

    const elapsedSeconds = (timestamp - fakeStartedAt) / 1000;
    const routePosition = fakeRoute ? fakeRoutePosition(fakeRoute, timestamp) : null;

    // 초당 약 1.1m 이동: 5초마다 약 5.5m
    const values = {
        latitude: routePosition?.latitude ?? 37.5665 + elapsedSeconds * 0.00001,
        longitude: routePosition?.longitude ?? 126.978,
        accuracy: 5,
        altitude: null,
        altitudeAccuracy: null,
        heading: 0,
        speed: routePosition ? FAKE_ROUTE_SPEED_MPS : 1.1,
    };

    const coords = {
        ...values,
        toJSON: () => ({ ...values }),
    };

    return {
        coords,
        timestamp,
        toJSON: () => ({
            coords: coords.toJSON(),
            timestamp,
        }),
    };
}

export function currentPosition(): Promise<GeolocationPosition> {
    if (isFakeGps) {
        return Promise.resolve(createFakePosition());
    }

    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('현재 브라우저는 위치 정보를 지원하지 않습니다.'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            resolve,
            (error) => {
                reject(
                    new Error(
                        error.code === 1
                            ? '산책 기록을 위해 브라우저의 위치 권한을 허용해 주세요.'
                            : '현재 위치를 확인하지 못했습니다. 위치 설정을 확인해 주세요.',
                    ),
                );
            },
            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 15000,
            },
        );
    });
}
