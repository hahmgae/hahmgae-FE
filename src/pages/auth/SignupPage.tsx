import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { getAuthErrorMessage, signup } from '@/apis/auth';
import type { DogSize } from '@/apis/auth';
import Button from '@/components/common/Button';
import TextField from '@/components/common/TextField';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import dogProfile from '../../../assets/image/login_signup/로그인_기본 프로필.svg';
import radioDefault from '../../../assets/image/login_signup/로그인_circle default.svg';
import radioSelected from '../../../assets/image/login_signup/로그인_circle_varient.svg';

const accountFields = [
    {
        name: 'userId',
        label: '아이디',
        placeholder: '아이디를 입력해 주세요.',
        type: 'text',
        autoComplete: 'username',
    },
    {
        name: 'password',
        label: '비밀번호',
        placeholder: '비밀번호를 입력해 주세요.',
        type: 'password',
        autoComplete: 'new-password',
    },
    {
        name: 'passwordConfirm',
        label: '비밀번호 확인',
        placeholder: '비밀번호를 다시 입력해 주세요.',
        type: 'password',
        autoComplete: 'new-password',
    },
    {
        name: 'nickname',
        label: '닉네임',
        placeholder: '예) 콩이네',
        type: 'text',
        autoComplete: 'nickname',
    },
] as const;

const dogSizes: { label: string; value: DogSize }[] = [
    { label: '소형견', value: 'SMALL' },
    { label: '중형견', value: 'MEDIUM' },
    { label: '대형견', value: 'LARGE' },
];

export default function SignupPage() {
    const navigate = useNavigate();
    const pageRef = useRef<HTMLElement>(null);
    const submittingRef = useRef(false);
    const [step, setStep] = useState<'account' | 'dog'>('account');
    const [account, setAccount] = useState({
        userId: '',
        password: '',
        passwordConfirm: '',
        nickname: '',
    });
    const [dogName, setDogName] = useState('');
    const [dogSize, setDogSize] = useState<DogSize | ''>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast, showToast, hideToast } = useToast();

    const isAccountComplete = Object.values(account).every((value) => value.trim());
    const isDogComplete = Boolean(dogName.trim() && dogSize);
    const canSubmit = step === 'account' ? isAccountComplete : isDogComplete;

    function validateAccount(): string | null {
        if (!isAccountComplete) {
            return '계정 정보를 모두 입력해 주세요.';
        }
        if (account.userId.trim().length > 100) {
            return '아이디는 100자 이하로 입력해 주세요.';
        }
        if (account.nickname.trim().length > 100) {
            return '닉네임은 100자 이하로 입력해 주세요.';
        }
        // BCrypt의 제한은 문자 수가 아닌 UTF-8 바이트 수입니다.
        if (new TextEncoder().encode(account.password).length > 72) {
            return '비밀번호는 UTF-8 기준 72바이트 이하로 입력해 주세요.';
        }
        if (account.password !== account.passwordConfirm) {
            return '비밀번호가 일치하지 않습니다.';
        }
        return null;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submittingRef.current) return;

        const accountError = validateAccount();
        if (accountError) {
            showToast(accountError);
            if (step !== 'account') setStep('account');
            return;
        }

        if (step === 'account') {
            hideToast();
            setStep('dog');
            pageRef.current?.scrollTo(0, 0);
            return;
        }

        if (!dogName.trim() || !dogSize) {
            showToast('반려견 이름과 크기를 입력해 주세요.');
            return;
        }

        submittingRef.current = true;
        setIsSubmitting(true);
        hideToast();

        try {
            await signup({
                loginId: account.userId.trim(),
                password: account.password,
                passwordConfirm: account.passwordConfirm,
                name: account.nickname.trim(),
                dogName: dogName.trim(),
                dogSize,
            });

            navigate('/', { replace: true });
        } catch (error) {
            // 중복 아이디라면 계정 단계에서 바로 수정할 수 있게 합니다.
            showToast(getAuthErrorMessage(error, 'signup'));
            setStep('account');
            pageRef.current?.scrollTo(0, 0);
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    }

    return (
        <main ref={pageRef} className="content">
            <section
                className="flex min-h-full flex-col bg-(--background) pb-[45px]"
                aria-labelledby="signup-title"
            >
                <header className="border-b border-(--background) px-10 pt-[50px] pb-7">
                    <h1
                        id="signup-title"
                        className="m-0 text-xl leading-6 font-semibold text-(--black)"
                    >
                        {step === 'account' ? (
                            <>
                                함개에서 사용할
                                <br />
                                계정을 만들어 주세요
                            </>
                        ) : (
                            <>
                                함께 산책할
                                <br />
                                강아지를 소개해 주세요!
                            </>
                        )}
                    </h1>
                </header>

                <form
                    key={step}
                    className={`flex flex-1 flex-col px-(--page-padding) ${step === 'dog' ? 'pt-10' : 'pt-[23px]'}`}
                    noValidate
                    onSubmit={handleSubmit}
                >
                    {step === 'account' ? (
                        <div className="flex flex-col gap-5">
                            {accountFields.map((field) => (
                                <TextField
                                    key={field.name}
                                    name={field.name}
                                    label={field.label}
                                    placeholder={field.placeholder}
                                    type={field.type}
                                    autoComplete={field.autoComplete}
                                    required
                                    disabled={isSubmitting}
                                    value={account[field.name]}
                                    onChange={(event) => {
                                        setAccount((current) => ({
                                            ...current,
                                            [field.name]: event.target.value,
                                        }));
                                        hideToast();
                                    }}
                                />
                            ))}
                        </div>
                    ) : (
                        <>
                            <img
                                className="mb-10 block size-[115px] self-center object-contain"
                                src={dogProfile}
                                alt="기본 반려견 프로필"
                                width={115}
                                height={115}
                            />

                            <div className="flex flex-col gap-7">
                                <TextField
                                    label="반려견 이름"
                                    name="dogName"
                                    placeholder="예) 콩이"
                                    required
                                    disabled={isSubmitting}
                                    value={dogName}
                                    onChange={(event) => {
                                        setDogName(event.target.value);
                                        hideToast();
                                    }}
                                />

                                <fieldset className="m-0 min-w-0 border-0 p-0">
                                    <legend className="p-0 text-lg leading-[21px] font-medium text-(--text-secondary)">
                                        반려견 크기
                                        <span className="text-(--required)" aria-hidden="true">
                                            *
                                        </span>
                                    </legend>

                                    <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3 px-5">
                                        {dogSizes.map(({ label, value }) => (
                                            <label
                                                key={value}
                                                className="relative flex min-h-[21px] cursor-pointer items-center gap-[9px] text-lg leading-[21px] font-medium text-(--text-placeholder)"
                                            >
                                                <input
                                                    className="peer sr-only"
                                                    type="radio"
                                                    name="dogSize"
                                                    value={value}
                                                    required
                                                    disabled={isSubmitting}
                                                    checked={dogSize === value}
                                                    onChange={() => {
                                                        setDogSize(value);
                                                        hideToast();
                                                    }}
                                                />

                                                <img
                                                    className="block size-[18px] shrink-0 object-contain peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--primary)"
                                                    src={
                                                        dogSize === value
                                                            ? radioSelected
                                                            : radioDefault
                                                    }
                                                    alt=""
                                                    aria-hidden="true"
                                                />

                                                <span className="peer-checked:font-semibold peer-checked:text-(--text-secondary)">
                                                    {label}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                            </div>
                        </>
                    )}

                    <div className="mt-auto pt-12">
                        <Button type="submit" disabled={!canSubmit} loading={isSubmitting}>
                            {isSubmitting
                                ? '가입 중...'
                                : step === 'account'
                                  ? '다음으로'
                                  : '함개 시작하기'}
                        </Button>
                    </div>
                </form>
            </section>

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </main>
    );
}
