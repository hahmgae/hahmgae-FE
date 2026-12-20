import { request } from './walk';

export type CourseSort = 'POPULAR' | 'LATEST';

export type CourseCard = {
    courseId: number;
    name: string;
    authorName: string;
    coverImageUrl: string;
    expectedDurationS: number;
    distanceM: number;
    likeCount: number;
    walkTypeId: number | null;
    liked: boolean;
};

export type CourseFeed = {
    courses: CourseCard[];
    nextCursor: string | null;
    hasNext: boolean;
};

export type CourseDetail = CourseCard & {
    mine: boolean;
    visibility: 'PUBLIC' | 'PRIVATE';
};

export type CourseLike = {
    courseId: number;
    liked: boolean;
    likeCount: number;
};

export type StartPoint = {
    courseId: string;
    startPoint: {
        latitude: number;
        longitude: number;
    };
    distanceM: number;
    walkingDurationS: number;
    arrived: boolean;
};

function coursePath(courseId: string | number, suffix = '') {
    return `/api/v1/courses/${encodeURIComponent(String(courseId))}${suffix}`;
}

export const courseApi = {
    feed: (sort: CourseSort, cursor: string | null, size: number) => {
        const params = new URLSearchParams({ sort, size: String(size) });

        if (cursor) {
            params.set('cursor', cursor);
        }

        return request<CourseFeed>('GET', `/api/v1/courses?${params.toString()}`);
    },

    detail: (courseId: string | number) => request<CourseDetail>('GET', coursePath(courseId)),

    like: (courseId: number) => request<CourseLike>('PUT', coursePath(courseId, '/like')),

    unlike: (courseId: number) => request<CourseLike>('DELETE', coursePath(courseId, '/like')),

    startPoint: (courseId: string | number, latitude: number, longitude: number) =>
        request<StartPoint>(
            'GET',
            coursePath(courseId, `/start-point?latitude=${latitude}&longitude=${longitude}`),
        ),

    rate: (courseId: string | number, walkSessionId: string, score: number) =>
        request<{ courseId: number; walkSessionId: number; score: number }>(
            'PUT',
            coursePath(courseId, '/rating'),
            { walkSessionId: Number(walkSessionId), score },
        ),
};
