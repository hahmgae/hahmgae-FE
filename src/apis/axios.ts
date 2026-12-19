import axios from 'axios';

const TOKEN_KEY = 'hahmgae.accessToken';
const EXPIRES_AT_KEY = 'hahmgae.expiresAt';

export function hasValidAuth() {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const expiresAt = Number(sessionStorage.getItem(EXPIRES_AT_KEY));

    return Boolean(token && expiresAt > Date.now());
}

export function clearAuth() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EXPIRES_AT_KEY);
}

export function saveAuth(accessToken: string, expiresIn: number) {
    sessionStorage.setItem(TOKEN_KEY, accessToken);
    sessionStorage.setItem(EXPIRES_AT_KEY, String(Date.now() + expiresIn * 1000));
}

const apiBaseURL = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
    baseURL: apiBaseURL,
    timeout: 10000,
    headers: { 'ngrok-skip-browser-warning': 'true' },
});

api.interceptors.request.use((config) => {
    const path = config.url?.split('?')[0];
    if (path === '/api/v1/auth/login' || path === '/api/v1/auth/signup') {
        return config;
    }

    const token = sessionStorage.getItem(TOKEN_KEY);
    const expiresAt = Number(sessionStorage.getItem(EXPIRES_AT_KEY));

    if (token && expiresAt > Date.now()) {
        config.headers.set('Authorization', `Bearer ${token}`);
    } else {
        clearAuth();
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const path = error.config?.url?.split('?')[0];
            if (path !== '/api/v1/auth/login' && path !== '/api/v1/auth/signup') {
                clearAuth();
            }
        }

        return Promise.reject(error);
    },
);
