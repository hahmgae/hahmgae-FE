import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { getAuthErrorMessage, login } from '@/apis/auth';
import Button from '@/components/common/Button';
import TextField from '@/components/common/TextField';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import logo from '../../../assets/image/login_signup/함개 글씨 로고.svg';
import ownerImage from '../../../assets/image/login_signup/견주 그림.svg';
import dogImage from '../../../assets/image/login_signup/강아지 그림.svg';

export default function LoginPage() {
    const navigate = useNavigate();
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false);
    const userIdRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const { toast, showToast, hideToast } = useToast();

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submittingRef.current) return;

        if (!userId.trim()) {
            showToast('아이디를 입력해 주세요.');
            userIdRef.current?.focus();
            return;
        }

        if (!password.trim()) {
            showToast('비밀번호를 입력해 주세요.');
            passwordRef.current?.focus();
            return;
        }

        submittingRef.current = true;
        setIsSubmitting(true);
        hideToast();

        try {
            await login(userId.trim(), password);
            navigate('/', { replace: true });
        } catch (error) {
            showToast(getAuthErrorMessage(error, 'login'));
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    }

    return (
        <main className="content">
            <section
                className="relative min-h-full overflow-hidden bg-(--background) px-(--page-padding) pt-[clamp(40px,calc(var(--app-height)_-_629px),245px)] pb-[248px]"
                aria-label="로그인"
            >
                <div className="relative z-1 w-full">
                    <img
                        className="mx-auto mb-[42px] block h-[62px] w-[130px] object-contain"
                        src={logo}
                        alt="함개"
                        width={130}
                        height={62}
                    />

                    <form noValidate onSubmit={handleSubmit}>
                        <div className="flex flex-col gap-3.5">
                            <TextField
                                ref={userIdRef}
                                label="아이디"
                                hideLabel
                                variant="login"
                                name="userId"
                                placeholder="아이디"
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                disabled={isSubmitting}
                                value={userId}
                                onChange={(event) => {
                                    setUserId(event.target.value);
                                    hideToast();
                                }}
                            />

                            <TextField
                                ref={passwordRef}
                                label="비밀번호"
                                hideLabel
                                variant="login"
                                name="password"
                                type="password"
                                placeholder="비밀번호"
                                autoComplete="current-password"
                                disabled={isSubmitting}
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    hideToast();
                                }}
                            />
                        </div>

                        <div className="mt-[42px] flex">
                            <Button type="submit" loading={isSubmitting}>
                                {isSubmitting ? '로그인 중...' : '로그인'}
                            </Button>
                        </div>
                    </form>

                    <div className="mt-3.5 flex">
                        <Button
                            variant="link"
                            disabled={isSubmitting}
                            onClick={() => navigate('/signup')}
                        >
                            회원가입
                        </Button>
                    </div>
                </div>

                <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden="true">
                    <img
                        className="absolute -right-5 bottom-0 size-[190px] object-contain"
                        src={ownerImage}
                        alt=""
                    />
                    <img
                        className="absolute right-[calc(50%-56px)] -bottom-[13px] size-[130px] object-contain"
                        src={dogImage}
                        alt=""
                    />
                </div>
            </section>

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </main>
    );
}
