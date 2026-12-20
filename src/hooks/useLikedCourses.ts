import { useQuery } from '@tanstack/react-query';
import { courseApi } from '@/apis/course';
import type { CourseCard } from '@/apis/course';

const FEED_PAGE_SIZE = 50;

async function fetchLikedCourses() {
    const likedCourses: CourseCard[] = [];
    let cursor: string | null = null;

    do {
        const feed = await courseApi.feed('LATEST', cursor, FEED_PAGE_SIZE);

        likedCourses.push(...feed.courses.filter((course) => course.liked));
        cursor = feed.hasNext ? feed.nextCursor : null;
    } while (cursor);

    return likedCourses;
}

export default function useLikedCourses(enabled = true) {
    return useQuery({
        queryKey: ['liked-courses'],
        queryFn: fetchLikedCourses,
        enabled,
    });
}
