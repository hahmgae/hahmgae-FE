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
    onHome: () => void;
    onNotice: (message: string) => void;
};

export default function WalkResult({ seconds, dogName, onHome, onNotice }: WalkResultProps) {
    const [courseName, setCourseName] = useState('');
    const [shared, setShared] = useState(true);
    const hasName = Boolean(courseName.trim());

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!hasName) {
            onNotice('발자국 이름을 입력해 주세요');
            return;
        }

        onHome();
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

                    <WalkStats seconds={seconds} speed={4.6} compact />
                </section>

                <label className={styles.shareChoice}>
                    <span>다른 보호자에게 코스 공유하기</span>

                    <input
                        className={styles.hiddenInput}
                        type="checkbox"
                        name="shared"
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
                    <Button type="submit" disabled={!hasName}>
                        홈으로 이동하기
                    </Button>
                </div>
            </form>
        </main>
    );
}
