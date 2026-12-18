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
import styles from './auth.module.css';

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
            <section className={styles.signupPage} aria-labelledby="signup-title">
                <header className={styles.header}>
                    <h1 id="signup-title" className={styles.title}>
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
                    className={[styles.signupForm, step === 'dog' ? styles.dogForm : '']
                        .filter(Boolean)
                        .join(' ')}
                    noValidate
                    onSubmit={handleSubmit}
                >
                    {step === 'account' ? (
                        <div className={styles.accountFields}>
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
                                className={styles.dogProfile}
                                src={dogProfile}
                                alt="기본 반려견 프로필"
                                width={115}
                                height={115}
                            />

                            <div className={styles.dogFields}>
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

                                <fieldset className={styles.sizeField}>
                                    <legend className={styles.sizeLegend}>
                                        반려견 크기
                                        <span className={styles.required} aria-hidden="true">
                                            *
                                        </span>
                                    </legend>

                                    <div className={styles.radioGroup}>
                                        {dogSizes.map(({ label, value }) => (
                                            <label key={value} className={styles.radioChoice}>
                                                <input
                                                    className={styles.radioInput}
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
                                                    className={styles.radioIcon}
                                                    src={
                                                        dogSize === value
                                                            ? radioSelected
                                                            : radioDefault
                                                    }
                                                    alt=""
                                                    aria-hidden="true"
                                                />

                                                <span>{label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                            </div>
                        </>
                    )}

                    <div className={styles.bottomAction}>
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
