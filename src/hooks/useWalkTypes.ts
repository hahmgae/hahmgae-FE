import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { walkApi } from '@/apis/walk';
import { dogCourses } from '@/pages/map/dogMapData';

export type WalkTypeInfo = {
    name: string;
    color: string;
    background: string;
};

const CODE_INDEX: Record<string, number> = {
    SNIFF: 0,
    EASY: 1,
    COMFORT: 2,
    FOOTPRINT: 3,
};

export default function useWalkTypes() {
    const { data } = useQuery({
        queryKey: ['walk-types'],
        queryFn: () => walkApi.types(),
        staleTime: Infinity,
    });

    return useMemo(() => {
        const walkTypes = new Map<string, WalkTypeInfo>();

        data?.items.forEach((item) => {
            const appearance = dogCourses[CODE_INDEX[item.code] ?? 0];

            walkTypes.set(String(item.walkTypeId), {
                name: item.name,
                color: appearance.color,
                background: appearance.background,
            });
        });

        return walkTypes;
    }, [data]);
}
