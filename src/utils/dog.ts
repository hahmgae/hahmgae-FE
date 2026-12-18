import type { DogSize } from '@/apis/auth';

export const DOG_SIZE_OPTIONS: { label: string; value: DogSize }[] = [
    { label: '소형견', value: 'SMALL' },
    { label: '중형견', value: 'MEDIUM' },
    { label: '대형견', value: 'LARGE' },
];

export function getDogSizeLabel(size: DogSize) {
    return DOG_SIZE_OPTIONS.find((option) => option.value === size)?.label ?? '';
}
