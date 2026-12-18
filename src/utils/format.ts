export function formatDuration(totalSeconds: number) {
    const seconds = Math.max(0, Math.round(totalSeconds));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const parts = hours > 0 ? [hours, minutes, seconds % 60] : [minutes, seconds % 60];

    return parts.map((value) => String(value).padStart(2, '0')).join(':');
}

export function formatMinutes(totalSeconds: number) {
    return `${Math.max(0, Math.round(totalSeconds / 60))}분`;
}

export function formatKilometers(distanceM: number, digits = 1) {
    return (Math.max(0, distanceM) / 1000).toFixed(digits);
}
