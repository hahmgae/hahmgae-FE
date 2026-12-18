import { useState } from 'react';
import { courseApi } from '@/apis/course';
import { walkError } from '@/apis/walk';
import Button from '@/components/common/Button';
import { StarIcon } from './CourseIcons';

type CourseRatingProps = {
    courseId: string;
    walkId: string;
    onHome: () => void;
    onNotice: (message: string) => void;
};

const SCORES = [1, 2, 3, 4, 5];

export default function CourseRating({ courseId, walkId, onHome, onNotice }: CourseRatingProps) {
    const [score, setScore] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleHome() {
        if (isSubmitting) return;

        if (score > 0) {
            setIsSubmitting(true);

            try {
                await courseApi.rate(courseId, walkId, score);
            } catch (error) {
                onNotice(walkError(error));
                setIsSubmitting(false);
                return;
            }
        }

        onHome();
    }

    return (
        <main className="content">
            <section
                className="relative flex min-h-full flex-col overflow-hidden bg-(--background) px-5 pb-[45px]"
                aria-labelledby="course-rating-title"
            >
                <div
                    className="pointer-events-none absolute top-[320px] -right-1/2 bottom-0 -left-1/2 rounded-t-[50%] bg-linear-to-b from-(--primary-light) to-transparent"
                    aria-hidden="true"
                />

                <h1
                    id="course-rating-title"
                    className="relative m-0 mt-[150px] text-center text-2xl leading-[29px] font-semibold whitespace-pre-line text-(--black)"
                >
                    {'추천 코스\n산책을 마쳤어요!'}
                </h1>

                <p className="relative m-0 mt-3 text-center text-sm leading-[17px] whitespace-pre-line text-(--text-secondary)">
                    {'오늘의 추천 코스는 어떠셨나요?\n별점으로 알려주세요.'}
                </p>

                <div
                    className="relative mt-[110px] flex justify-center gap-3"
                    role="radiogroup"
                    aria-label="별점"
                >
                    {SCORES.map((value) => (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={score === value}
                            aria-label={`${value}점`}
                            className="border-0 bg-transparent p-0"
                            disabled={isSubmitting}
                            onClick={() => setScore(value)}
                        >
                            <StarIcon isFilled={value <= score} />
                        </button>
                    ))}
                </div>

                <div className="relative mt-auto pt-12">
                    <Button loading={isSubmitting} onClick={() => void handleHome()}>
                        홈으로 이동하기
                    </Button>
                </div>
            </section>
        </main>
    );
}
