import ConfirmModal from '@/components/common/ConfirmModal';
import type useWalkSession from '@/hooks/useWalkSession';

type Props = {
    session: ReturnType<typeof useWalkSession>;
};

export default function ActiveWalkModal({ session }: Props) {
    return (
        <ConfirmModal
            isOpen={Boolean(session.conflict)}
            title={'진행 중인 산책이 있어요.\n이어서 하시겠어요?'}
            cancelLabel="이어하기"
            confirmLabel="종료하기"
            onCancel={session.resumeConflict}
            onConfirm={session.endConflict}
        />
    );
}
