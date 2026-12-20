import { useQuery } from '@tanstack/react-query';
import { api } from '@/apis/axios';

export default function useCourseImage(path: string) {
    const { data } = useQuery({
        queryKey: ['course-image', path],
        queryFn: async () => {
            const response = await api.get<Blob>(path, { responseType: 'blob' });

            return URL.createObjectURL(response.data);
        },
        enabled: Boolean(path),
        staleTime: Infinity,
        gcTime: Infinity,
        retry: false,
    });

    return data;
}
