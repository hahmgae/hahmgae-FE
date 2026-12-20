import { useRef } from 'react';
import { useNavigate } from 'react-router';
import normalInactive from '../../../assets/image/map/일반지도_default.svg';
import dogActive from '../../../assets/image/map/멍지도_variant.svg';
import { mapAssets } from './mapAssets';

function getModeButtonClass(isPressed: boolean) {
    return `flex h-11 shrink-0 items-center justify-center rounded-[30px] border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--primary) disabled:cursor-default ${isPressed ? 'w-32 bg-(--text-primary)' : 'w-[108px] bg-transparent'}`;
}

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
            className="absolute top-[42px] left-1/2 z-2 flex h-11 w-[236px] -translate-x-1/2 touch-pan-y rounded-[30px] bg-(--white)"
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
                className={getModeButtonClass(mode === 'normal')}
                aria-label="일반 지도"
                aria-pressed={mode === 'normal'}
                disabled={disabled}
                onClick={() => changeMode('normal')}
            >
                <img
                    className="block h-[21px] shrink-0 object-contain"
                    src={mode === 'normal' ? mapAssets.normalLabel : normalInactive}
                    width={91}
                    height={21}
                    alt=""
                />
            </button>

            <button
                type="button"
                className={getModeButtonClass(mode === 'dog')}
                aria-label="멍 지도"
                aria-pressed={mode === 'dog'}
                disabled={disabled}
                onClick={() => changeMode('dog')}
            >
                <img
                    className="block h-[21px] shrink-0 object-contain"
                    src={mode === 'dog' ? dogActive : mapAssets.dogLabel}
                    width={76}
                    height={21}
                    alt=""
                />
            </button>
        </div>
    );
}
