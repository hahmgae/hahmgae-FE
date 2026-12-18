import useWalkSession from '@/hooks/useWalkSession';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import MapTypeToggle from './MapTypeToggle';
import WalkFlow from './WalkFlow';
import { mapAssets } from './mapAssets';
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

    function showPendingPage() {
        showToast('아직 연결되지 않은 화면입니다.');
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

                    <nav className={styles.navigation} aria-label="하단 메뉴">
                        <IconButton
                            src={mapAssets.navigationMap}
                            label="지도"
                            aria-current="page"
                            className={styles.navigationMap}
                        />

                        <IconButton
                            src={mapAssets.navigationPopular}
                            label="인기지도"
                            className={styles.navigationPopular}
                            onClick={showPendingPage}
                        />

                        <IconButton
                            src={mapAssets.navigationMy}
                            label="마이페이지"
                            className={styles.navigationMy}
                            onClick={showPendingPage}
                        />
                    </nav>
                </section>
            </main>

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </div>
    );
}
