import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { CourseSort } from '@/apis/course';
import { ChevronIcon } from './CourseIcons';

type SortDropdownProps = {
    value: CourseSort;
    onChange: (sort: CourseSort) => void;
};

const SORT_OPTIONS: { value: CourseSort; label: string }[] = [
    { value: 'POPULAR', label: '인기순' },
    { value: 'LATEST', label: '최신순' },
];

export default function SortDropdown({ value, onChange }: SortDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const listId = useId();

    const selected = SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];

    useEffect(() => {
        if (!isOpen) return;

        function handlePointerDown(event: PointerEvent) {
            if (!containerRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
        };
    }, [isOpen]);

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'Escape') {
            setIsOpen(false);
        }
    }

    return (
        <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
            <button
                type="button"
                className="flex h-[26px] items-center gap-1 rounded-full border border-(--border) bg-(--white) px-2.5 text-xs text-(--text-secondary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listId}
                onClick={() => setIsOpen((current) => !current)}
            >
                {selected.label}
                <ChevronIcon direction={isOpen ? 'up' : 'down'} />
            </button>

            {isOpen && (
                <ul
                    id={listId}
                    role="listbox"
                    aria-label="정렬 기준"
                    className="absolute top-[30px] right-0 z-10 m-0 w-[68px] list-none overflow-hidden rounded-md border border-(--border) bg-(--white) p-0"
                >
                    {SORT_OPTIONS.map((option) => {
                        const isSelected = option.value === value;

                        return (
                            <li key={option.value} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    className={`h-[26px] w-full border-0 text-xs ${
                                        isSelected
                                            ? 'bg-(--primary-light) text-(--text-primary)'
                                            : 'bg-transparent text-(--text-placeholder)'
                                    }`}
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                    }}
                                >
                                    {option.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
