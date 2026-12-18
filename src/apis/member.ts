import type { DogSize } from './auth';
import { request } from './walk';

export type Dog = {
    dogId: number;
    name: string;
    size: DogSize;
};

export type MyPage = {
    name: string;
    dog: Dog | null;
};

export const memberApi = {
    me: () => request<MyPage>('GET', '/api/v1/members/me'),

    updateDog: (payload: { name: string; size: DogSize }) =>
        request<Dog>('PATCH', '/api/v1/members/me/dog', payload),
};
