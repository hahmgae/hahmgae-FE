import { useState } from 'react';
import type { FormEvent } from 'react';
import Button from '@/components/common/Button';
import TextField from '@/components/common/TextField';
import WalkStats from './WalkStats';
import { mapAssets } from './mapAssets';
import styles from './map.module.css';

type WalkResultProps = {
    seconds: number;
    dogName: string;
    distanceM: number;
    speed: number;
    busy: boolean;
    onSave: (name: string, shared: boolean) => Promise<boolean>;
    onHome: () => void;
    onNotice: (message: string) => void;
};

export default function WalkResult({
    seconds,
    dogName,
    distanceM,
    speed,
    busy,
    onSave,
    onHome,
    onNotice,
}: WalkResultProps) {
    const [courseName, setCourseName] = useState('');
    const [shared, setShared] = useState(true);
    const hasName = Boolean(courseName.trim());

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!hasName) {
            onNotice('발자국 이름을 입력해 주세요');
            return;
        }

        if (await onSave(courseName, shared)) {
            onHome();
        }
    }

    return (
        <main className="content">
            <form
                className={styles.resultPage}
                noValidate
                onSubmit={handleSubmit}
                aria-labelledby="walk-result-title"
            >
                <header className={styles.resultHeader}>
                    <img className={styles.footprint} src={mapAssets.footprint} alt="" />

                    <h1 id="walk-result-title" className={styles.resultTitle}>
                        {dogName}와 함께
                        <br />또 하나의 발자국을 남겼어요.
                    </h1>
                </header>

                <div className={styles.routePreview} aria-label="산책 경로 표시 영역" />

                <section className={styles.resultCard} aria-label="산책 결과">
                    <TextField
                        label="발자국 이름"
                        hideLabel
                        name="courseName"
                        required
                        maxLength={150}
                        disabled={busy}
                        placeholder="오늘의 발자국에 이름을 붙여주세요"
                        className={styles.nameInput}
                        value={courseName}
                        onChange={(event) => {
                            setCourseName(event.target.value);
                        }}
                        onBlur={() => {
                            if (!hasName) {
                                onNotice('발자국 이름을 입력해 주세요');
                            }
                        }}
                    />

                    <WalkStats seconds={seconds} speed={speed} distanceM={distanceM} compact />
                </section>

                <label className={styles.shareChoice}>
                    <span>다른 보호자에게 코스 공유하기</span>

                    <input
                        className={styles.hiddenInput}
                        type="checkbox"
                        name="shared"
                        disabled={busy}
                        checked={shared}
                        onChange={(event) => {
                            setShared(event.target.checked);
                        }}
                    />

                    <img
                        src={shared ? mapAssets.checked : mapAssets.unchecked}
                        alt=""
                        aria-hidden="true"
                    />
                </label>

                <div className={styles.resultAction}>
                    <Button type="submit" disabled={!hasName} loading={busy}>
                        홈으로 이동하기
                    </Button>
                </div>
            </form>
        </main>
    );
}
