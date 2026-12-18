import { Link, useLocation } from 'react-router';
import mapIcon from '../../../assets/image/common/네비게이션_지도_default.svg';
import popularIcon from '../../../assets/image/common/네비게이션_인기지도_default.svg';
import popularActiveIcon from '../../../assets/image/common/네비게이션_인기지도_variant.svg';
import myIcon from '../../../assets/image/common/네비게이션_마이페이지_default.svg';
import myActiveIcon from '../../../assets/image/common/네비게이션_마이페이지_variant.svg';

type NavigationItem = {
    label: string;
    path: string;
    matchPaths: string[];
    icon: string;
    activeIcon?: string;
};

const NAVIGATION_ITEMS: NavigationItem[] = [
    {
        label: '지도',
        path: '/map',
        matchPaths: ['/map', '/dog-map'],
        icon: mapIcon,
    },
    {
        label: '인기지도',
        path: '/popular',
        matchPaths: ['/popular'],
        icon: popularIcon,
        activeIcon: popularActiveIcon,
    },
    {
        label: '마이페이지',
        path: '/mypage',
        matchPaths: ['/mypage'],
        icon: myIcon,
        activeIcon: myActiveIcon,
    },
];

function isMatched(pathname: string, matchPaths: string[]) {
    return matchPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export default function BottomNavigation() {
    const { pathname } = useLocation();

    return (
        <nav
            className="absolute inset-x-0 bottom-0 z-5 flex h-(--bottom-nav-height) items-center justify-between rounded-t-[30px] bg-(--white) px-11"
            aria-label="하단 메뉴"
        >
            {NAVIGATION_ITEMS.map(({ label, path, matchPaths, icon, activeIcon }) => {
                const isActive =
                    pathname === '/' ? path === '/map' : isMatched(pathname, matchPaths);

                // 활성 아이콘이 따로 없는 메뉴는 배경 원으로 활성 상태를 표시합니다.
                const highlightClass = isActive && !activeIcon ? 'bg-(--primary-light)' : '';

                return (
                    <Link
                        key={path}
                        to={path}
                        className={`inline-flex h-[52px] w-[54px] shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--primary) ${highlightClass}`}
                        aria-label={label}
                        aria-current={isActive ? 'page' : undefined}
                    >
                        <img
                            className="block"
                            src={isActive && activeIcon ? activeIcon : icon}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                        />
                    </Link>
                );
            })}
        </nav>
    );
}
