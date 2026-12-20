import { formatDuration, formatKilometers } from '@/utils/format';

type CourseStatsProps = {
    durationS: number;
    distanceM: number;
    className?: string;
};

export default function CourseStats({ durationS, distanceM, className = '' }: CourseStatsProps) {
    return (
        <dl className={`m-0 grid grid-cols-2 px-6 ${className}`}>
            <div className="border-r border-(--border) py-1">
                <dt className="text-xs leading-[15px] text-(--text-secondary)">예상 시간</dt>
                <dd className="m-0 mt-1 text-lg leading-[22px] font-semibold text-(--text-primary)">
                    {formatDuration(durationS)}
                </dd>
            </div>

            <div className="py-1 pl-[25%]">
                <dt className="text-xs leading-[15px] text-(--text-secondary)">이동 거리</dt>
                <dd className="m-0 mt-1 text-lg leading-[22px] font-semibold text-(--text-primary)">
                    {formatKilometers(distanceM, 2)}
                    <span className="ml-1.5 text-[10px] font-normal text-(--text-secondary)">
                        km
                    </span>
                </dd>
            </div>
        </dl>
    );
}
