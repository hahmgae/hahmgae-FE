import useWalkSession from '@/hooks/useWalkSession';
import Button from '@/components/common/Button';
import BottomNavigation from '@/components/common/BottomNavigation';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import ActiveWalkModal from './ActiveWalkModal';
import NaverMap from './NaverMap';
import MapTypeToggle from './MapTypeToggle';
import WalkFlow from './WalkFlow';

export default function GeneralMapPage() {
    const { toast, showToast, hideToast } = useToast();

    const session = useWalkSession({
        mode: 'normal',
        onNotice: showToast,
    });

    if (session.walk) {
        return (
            <>
                <WalkFlow mode="normal" session={session} onHome={session.reset} />

                <Toast message={toast?.message ?? null} messageId={toast?.id} />
            </>
        );
    }

    return (
        <div className="relative isolate flex min-h-0 min-w-0 flex-1 overflow-hidden">
            <main className="content">
                <section
                    className="relative isolate h-full min-h-[640px] overflow-hidden bg-(--gray-100)"
                    aria-label="일반지도"
                >
                    <NaverMap
                        className="absolute inset-0 isolate z-0 overflow-hidden"
                        locate
                        onError={showToast}
                    />

                    <MapTypeToggle mode="normal" />

                    <div className="absolute right-5 bottom-[133px] left-5 z-10">
                        <Button
                            loading={session.busy}
                            onClick={() => {
                                hideToast();
                                void session.start();
                            }}
                        >
                            산책하기
                        </Button>
                    </div>

                    <BottomNavigation />
                </section>
            </main>

            <ActiveWalkModal session={session} />

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </div>
    );
}
