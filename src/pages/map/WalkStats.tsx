import styles from './map.module.css';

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

    return (
        <dl className={compact ? styles.resultStats : styles.walkStats}>
            <div className={styles.timeStat}>
                <dt>산책 시간</dt>
                <dd>{time}</dd>
            </div>

            <div>
                <dt>{distanceLabel}</dt>
                <dd>
                    {(distanceM / 1000).toFixed(2)} <span>km</span>
                </dd>
            </div>

            <div>
                <dt>현재 속도</dt>
                <dd>
                    {speed.toFixed(1)} <span>km/h</span>
                </dd>
            </div>
        </dl>
    );
}
