import type { WalkTypeInfo } from '@/hooks/useWalkTypes';

type WalkTypeTagProps = {
    walkType: WalkTypeInfo;
};

export default function WalkTypeTag({ walkType }: WalkTypeTagProps) {
    return (
        <span
            className="inline-flex h-[18px] shrink-0 items-center rounded-full px-2 text-[10px] leading-none font-medium"
            style={{ color: walkType.color, backgroundColor: walkType.background }}
        >
            {walkType.name}
        </span>
    );
}
