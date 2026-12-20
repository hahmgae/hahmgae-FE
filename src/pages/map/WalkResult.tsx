import { useState } from 'react';
import type { FormEvent } from 'react';
import type { RoutePoint } from '@/apis/walk';
import NaverMap from './NaverMap';
import Button from '@/components/common/Button';
import TextField from '@/components/common/TextField';
import WalkStats from './WalkStats';
import { mapAssets } from './mapAssets';

type WalkResultProps = {
    points: RoutePoint[];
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
    points,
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
                className="flex min-h-full flex-col bg-(--background) px-5 pb-[45px]"
                noValidate
                onSubmit={handleSubmit}
                aria-labelledby="walk-result-title"
            >
                <header className="relative mb-[47px] shrink-0 pt-[135px]">
                    <img
                        className="pointer-events-none absolute top-[26px] left-[13px] h-auto w-[189px]"
                        src={mapAssets.footprint}
                        alt=""
                    />

                    <h1
                        id="walk-result-title"
                        className="relative m-0 text-center text-2xl leading-[29px] font-semibold"
                    >
                        {dogName}와 함께
                        <br />또 하나의 발자국을 남겼어요.
                    </h1>
                </header>

                <NaverMap
                    className="relative isolate h-[223px] shrink-0 overflow-hidden rounded-[15px] bg-(--gray-200)"
                    points={points}
                    locate={false}
                    follow={false}
                    onError={onNotice}
                />

                <section
                    className="mt-[21px] rounded-[15px] border border-[rgb(110_110_110/20%)] bg-[rgb(255_255_255/70%)]"
                    aria-label="산책 결과"
                >
                    <TextField
                        label="발자국 이름"
                        hideLabel
                        name="courseName"
                        required
                        maxLength={150}
                        disabled={busy}
                        placeholder="오늘의 발자국에 이름을 붙여주세요"
                        variant="result"
                        value={courseName}
                        onChange={(event) => {
                            setCourseName(event.target.value);
                        }}
                    />

                    <WalkStats seconds={seconds} speed={speed} distanceM={distanceM} compact />
                </section>

                <label className="relative mt-[21px] flex cursor-pointer items-center justify-between gap-3 px-3.5 text-sm leading-[17px] font-medium text-(--text-caption)">
                    <span>다른 보호자에게 코스 공유하기</span>

                    <input
                        className="peer sr-only"
                        type="checkbox"
                        name="shared"
                        disabled={busy}
                        checked={shared}
                        onChange={(event) => {
                            setShared(event.target.checked);
                        }}
                    />

                    <img
                        className="size-[17px] shrink-0 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--primary)"
                        src={shared ? mapAssets.checked : mapAssets.unchecked}
                        alt=""
                        aria-hidden="true"
                    />
                </label>

                <div className="mt-auto pt-12">
                    <Button type="submit" loading={busy}>
                        홈으로 이동하기
                    </Button>
                </div>
            </form>
        </main>
    );
}
