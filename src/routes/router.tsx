import { createBrowserRouter, Navigate } from 'react-router';
import MainLayout from '@/components/layout/MainLayout';
import GeneralMapPage from '@/pages/map/GeneralMapPage';
import DogMapPage from '@/pages/map/DogMapPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import PopularPage from '@/pages/popular/PopularPage';
import CourseDetailPage from '@/pages/popular/CourseDetailPage';
import MyPage from '@/pages/mypage/MyPage';
import DogEditPage from '@/pages/mypage/DogEditPage';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Navigate to="/login" replace />,
    },
    {
        path: '/map',
        element: <GeneralMapPage />,
    },
    {
        path: '/dog-map',
        element: <DogMapPage />,
    },
    {
        path: '/login',
        element: <LoginPage />,
    },
    {
        path: '/signup',
        element: <SignupPage />,
    },
    {
        path: '/popular/:courseId',
        element: <CourseDetailPage />,
    },
    {
        path: '/mypage/dog',
        element: <DogEditPage />,
    },
    {
        element: <MainLayout />,
        children: [
            {
                path: '/popular',
                element: <PopularPage />,
            },
            {
                path: '/mypage',
                element: <MyPage />,
            },
        ],
    },
]);
