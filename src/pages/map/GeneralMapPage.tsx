import useWalkSession from '@/hooks/useWalkSession';
import Button from '@/components/common/Button';
import BottomNavigation from '@/components/common/BottomNavigation';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import MapTypeToggle from './MapTypeToggle';
import WalkFlow from './WalkFlow';
import styles from './map.module.css';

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
        <div className={styles.mapShell}>
            <main className="content">
                <section className={styles.mapPage} aria-label="일반지도">
                    <MapTypeToggle mode="normal" />

                    <div className={styles.startAction}>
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

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </div>
    );
}
