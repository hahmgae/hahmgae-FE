import type { RoutePoint } from '@/apis/walk';

type Props = {
    points: RoutePoint[];
};

export default function RoutePreview({ points }: Props) {
    const valid = points
        .filter((point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude))
        .slice()
        .sort((a, b) => a.seq - b.seq);

    if (!valid.length) {
        return (
            <div
                role="status"
                style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: '100%',
                    height: '100%',
                    minHeight: 120,
                    background: '#f3f5f3',
                    color: '#666',
                }}
            >
                위치가 기록되면 경로가 표시됩니다.
            </div>
        );
    }

    const referenceLatitude = (valid[0].latitude * Math.PI) / 180;
    const projected = valid.map((point) => ({
        ...point,
        x: point.longitude * Math.cos(referenceLatitude),
        y: -point.latitude,
    }));

    const minX = Math.min(...projected.map((point) => point.x));
    const maxX = Math.max(...projected.map((point) => point.x));
    const minY = Math.min(...projected.map((point) => point.y));
    const maxY = Math.max(...projected.map((point) => point.y));
    const scale = 260 / Math.max(maxX - minX, maxY - minY, 0.0001);
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const groups = new Map<number, { x: number; y: number }[]>();

    for (const point of projected) {
        const group = groups.get(point.segmentNo) ?? [];
        group.push({
            x: 160 + (point.x - centerX) * scale,
            y: 160 + (point.y - centerY) * scale,
        });
        groups.set(point.segmentNo, group);
    }

    return (
        <svg
            viewBox="0 0 320 320"
            role="img"
            aria-label="실제 좌표를 바탕으로 한 산책 경로 미리보기"
            style={{
                display: 'block',
                width: '100%',
                height: '100%',
                minHeight: 120,
                background: '#f3f5f3',
            }}
        >
            {[...groups.entries()].map(([segment, group]) => (
                <g key={segment}>
                    <polyline
                        points={group.map(({ x, y }) => `${x},${y}`).join(' ')}
                        fill="none"
                        stroke="#54a875"
                        strokeWidth={5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {group.map(({ x, y }, index) => (
                        <circle
                            key={index}
                            cx={x}
                            cy={y}
                            r={index === group.length - 1 ? 5 : 2}
                            fill="#287647"
                        />
                    ))}
                </g>
            ))}
            <text x={160} y={307} textAnchor="middle" fontSize={10} fill="#666">
                경로 미리보기 · 실제 배경 지도 아님
            </text>
        </svg>
    );
}
