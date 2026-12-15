import { createBrowserRouter } from 'react-router';
import GeneralMapPage from '@/pages/map/GeneralMapPage';
import DogMapPage from '@/pages/map/DogMapPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <GeneralMapPage />,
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
]);
