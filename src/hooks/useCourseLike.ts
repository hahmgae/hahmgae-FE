import { useMutation, useQueryClient } from '@tanstack/react-query';
import { courseApi } from '@/apis/course';
import type { CourseDetail, CourseFeed } from '@/apis/course';
import { walkError } from '@/apis/walk';

type LikeTarget = {
    courseId: number;
    liked: boolean;
};

export default function useCourseLike(onError: (message: string) => void) {
    const queryClient = useQueryClient();

    const { mutate, isPending, variables } = useMutation({
        mutationFn: ({ courseId, liked }: LikeTarget) =>
            liked ? courseApi.unlike(courseId) : courseApi.like(courseId),
        onSuccess: (result) => {
            const patch = { liked: result.liked, likeCount: result.likeCount };

            queryClient.setQueriesData<CourseFeed>({ queryKey: ['courses'] }, (feed) =>
                feed
                    ? {
                          ...feed,
                          courses: feed.courses.map((course) =>
                              course.courseId === result.courseId
                                  ? { ...course, ...patch }
                                  : course,
                          ),
                      }
                    : feed,
            );

            queryClient.setQueryData<CourseDetail>(['course', result.courseId], (detail) =>
                detail ? { ...detail, ...patch } : detail,
            );

            void queryClient.invalidateQueries({ queryKey: ['liked-courses'] });
        },
        onError: (error) => onError(walkError(error)),
    });

    return {
        toggleLike: (target: LikeTarget) => {
            if (!isPending) {
                mutate(target);
            }
        },
        pendingCourseId: isPending ? variables?.courseId : undefined,
    };
}
