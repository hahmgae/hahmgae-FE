type WalkStatsProps = {
    seconds: number;
    speed: number;
    distanceM: number;
    compact?: boolean;
    distanceLabel?: string;
};

export default function WalkStats({
    seconds,
    speed,
    distanceM,
    compact = false,
    distanceLabel = '이동 거리',
}: WalkStatsProps) {
    const time = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
        .map((value) => String(value).padStart(2, '0'))
        .join(':');

    const labelClass =
        'text-base leading-[19px] font-normal whitespace-nowrap text-(--text-secondary)';
    const unitClass = 'text-xs font-normal text-(--text-secondary)';
    const valueClass = compact
        ? 'm-0 mt-[3px] text-[clamp(18px,5.97vw,24px)] leading-[29px] font-semibold whitespace-nowrap'
        : 'm-0 mt-2 text-2xl leading-[26px] font-semibold whitespace-nowrap';

    return (
        <dl
            className={
                compact
                    ? 'm-0 grid min-h-20 grid-cols-[1.45fr_1fr_1fr] items-center gap-2 border-t border-(--border) px-3 pt-2.5 pb-2 text-center'
                    : "relative mx-auto mt-8 mb-0 grid w-[268px] max-w-full grid-cols-[68px_68px] justify-between gap-y-8 text-center after:absolute after:bottom-[14px] after:left-1/2 after:h-[39px] after:w-px after:bg-(--border) after:content-['']"
            }
        >
            <div className={compact ? undefined : 'col-span-full'}>
                <dt className={labelClass}>산책 시간</dt>
                <dd
                    className={
                        compact
                            ? valueClass
                            : 'm-0 mt-2 text-[36px] leading-[43px] font-semibold whitespace-nowrap'
                    }
                >
                    {time}
                </dd>
            </div>

            <div>
                <dt className={labelClass}>{distanceLabel}</dt>
                <dd className={valueClass}>
                    {(distanceM / 1000).toFixed(2)} <span className={unitClass}>km</span>
                </dd>
            </div>

            <div>
                <dt className={labelClass}>현재 속도</dt>
                <dd className={valueClass}>
                    {speed.toFixed(1)} <span className={unitClass}>km/h</span>
                </dd>
            </div>
        </dl>
    );
}
