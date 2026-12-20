import { ChevronIcon } from './CourseIcons';

type PaginationProps = {
    page: number;
    hasPrev: boolean;
    hasNext: boolean;
    onPrev: () => void;
    onNext: () => void;
};

const BUTTON_CLASS =
    'flex size-[18px] items-center justify-center rounded-sm border border-(--primary) bg-transparent p-0 text-(--primary) active:border-(--gray-200) active:text-(--gray-200) disabled:border-(--gray-200) disabled:text-(--gray-200)';

export default function Pagination({ page, hasPrev, hasNext, onPrev, onNext }: PaginationProps) {
    return (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="페이지 이동">
            <button
                type="button"
                className={BUTTON_CLASS}
                aria-label="이전 페이지"
                disabled={!hasPrev}
                onClick={onPrev}
            >
                <ChevronIcon direction="left" className="size-2.5" />
            </button>

            <span className="min-w-4 text-center text-sm text-(--text-primary)" aria-current="page">
                {page}
            </span>

            <button
                type="button"
                className={BUTTON_CLASS}
                aria-label="다음 페이지"
                disabled={!hasNext}
                onClick={onNext}
            >
                <ChevronIcon direction="right" className="size-2.5" />
            </button>
        </nav>
    );
}
