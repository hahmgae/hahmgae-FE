import { Outlet } from 'react-router';
import BottomNavigation from '@/components/common/BottomNavigation';

export default function MainLayout() {
    return (
        <div className="relative flex min-h-0 flex-1 flex-col">
            <main className="content pb-(--bottom-nav-height)">
                <Outlet />
            </main>

            <BottomNavigation />
        </div>
    );
}
