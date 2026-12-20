import axios from 'axios';
import { api, saveAuth } from './axios';

type ApiResponse<T> = {
    success: boolean;
    code: string;
    message: string;
    data: T | null;
};

type TokenResponse = {
    accessToken: string;
    expiresIn: number;
};

export type DogSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export type SignupRequest = {
    loginId: string;
    password: string;
    passwordConfirm: string;
    name: string;
    dogName: string;
    dogSize: DogSize;
};

async function authenticate(
    path: string,
    payload: { loginId: string; password: string } | SignupRequest,
) {
    if (!import.meta.env.VITE_API_BASE_URL?.trim()) {
        throw new Error('API 서버 주소가 설정되지 않았습니다.');
    }

    const { data: response } = await api.post<ApiResponse<TokenResponse>>(path, payload);

    const token = response.data;

    if (
        !response.success ||
        !token ||
        typeof token.accessToken !== 'string' ||
        !token.accessToken ||
        !Number.isFinite(token.expiresIn) ||
        token.expiresIn <= 0
    ) {
        throw new Error(response.message || '인증 응답을 확인할 수 없습니다.');
    }

    saveAuth(token.accessToken, token.expiresIn);
}

export function login(loginId: string, password: string) {
    return authenticate('/api/v1/auth/login', { loginId, password });
}

export function signup(payload: SignupRequest) {
    return authenticate('/api/v1/auth/signup', payload);
}

export function getAuthErrorMessage(error: unknown, action: 'login' | 'signup'): string {
    if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
        if (!error.response) {
            return error.code === 'ECONNABORTED'
                ? '요청 시간이 초과되었습니다. 다시 시도해 주세요.'
                : '서버에 연결할 수 없습니다. 연결 상태를 확인해 주세요.';
        }

        const status = error.response.status;

        if (status === 401 && action === 'login') {
            return '아이디 또는 비밀번호가 올바르지 않습니다.';
        }

        if (status === 409 && action === 'signup') {
            return '이미 사용 중인 아이디입니다.';
        }

        if (status >= 500) {
            return '서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
        }

        const message = error.response.data?.message;
        if (typeof message === 'string' && message) {
            return message;
        }

        return '요청을 처리할 수 없습니다. 다시 시도해 주세요.';
    }

    return error instanceof Error ? error.message : '오류가 발생했습니다. 다시 시도해 주세요.';
}
