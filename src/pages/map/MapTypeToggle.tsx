import { useRef } from 'react';
import { useNavigate } from 'react-router';
import normalInactive from '../../../assets/image/map/일반지도_default.svg';
import dogActive from '../../../assets/image/map/멍지도_variant.svg';
import { mapAssets } from './mapAssets';
import styles from './dogMap.module.css';

type MapTypeToggleProps = {
    mode: 'normal' | 'dog';
    disabled?: boolean;
};

export default function MapTypeToggle({ mode, disabled = false }: MapTypeToggleProps) {
    const navigate = useNavigate();
    const startX = useRef<number | null>(null);

    function changeMode(next: 'normal' | 'dog') {
        if (!disabled && next !== mode) {
            navigate(next === 'normal' ? '/map' : '/dog-map');
        }
    }

    return (
        <div
            className={styles.mapToggle}
            role="group"
            aria-label="지도 유형"
            onPointerDown={(event) => {
                startX.current = disabled ? null : event.clientX;
            }}
            onPointerUp={(event) => {
                if (startX.current !== null) {
                    const difference = event.clientX - startX.current;

                    if (difference > 40) {
                        changeMode('dog');
                    }

                    if (difference < -40) {
                        changeMode('normal');
                    }
                }

                startX.current = null;
            }}
            onPointerCancel={() => {
                startX.current = null;
            }}
        >
            <button
                type="button"
                className={styles.modeButton}
                aria-label="일반 지도"
                aria-pressed={mode === 'normal'}
                disabled={disabled}
                onClick={() => changeMode('normal')}
            >
                <img
                    src={mode === 'normal' ? mapAssets.normalLabel : normalInactive}
                    width={91}
                    height={21}
                    alt=""
                />
            </button>

            <button
                type="button"
                className={styles.modeButton}
                aria-label="멍 지도"
                aria-pressed={mode === 'dog'}
                disabled={disabled}
                onClick={() => changeMode('dog')}
            >
                <img
                    src={mode === 'dog' ? dogActive : mapAssets.dogLabel}
                    width={76}
                    height={21}
                    alt=""
                />
            </button>
        </div>
    );
}
