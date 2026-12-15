import styles from './map.module.css';

type WalkStatsProps = {
    seconds: number;
    speed: number;
    compact?: boolean;
};

export default function WalkStats({ seconds, speed, compact = false }: WalkStatsProps) {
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
                <dt>이동 거리</dt>
                <dd>
                    2.14 <span>km</span>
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
