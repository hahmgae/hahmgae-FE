import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type { DogSize } from '@/apis/auth';
import { memberApi } from '@/apis/member';
import type { Dog, MyPage } from '@/apis/member';
import { walkError } from '@/apis/walk';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import { DOG_SIZE_OPTIONS } from '@/utils/dog';
import backIcon from '../../../assets/image/common/뒤로가기.svg';
import profileImage from '../../../assets/image/login_signup/로그인_기본 프로필.svg';
import radioDefault from '../../../assets/image/login_signup/로그인_circle default.svg';
import radioSelected from '../../../assets/image/login_signup/로그인_circle_varient.svg';

type DogEditFormProps = {
    dog: Dog;
    onNotice: (message: string) => void;
};

function DogEditForm({ dog, onNotice }: DogEditFormProps) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [name, setName] = useState(dog.name);
    const [size, setSize] = useState<DogSize>(dog.size);

    const { mutate, isPending } = useMutation({
        mutationFn: () => memberApi.updateDog({ name: name.trim(), size }),
        onSuccess: (updatedDog) => {
            queryClient.setQueryData<MyPage>(['member', 'me'], (myPage) =>
                myPage ? { ...myPage, dog: updatedDog } : myPage,
            );
            navigate('/mypage', { replace: true });
        },
        onError: (error) => onNotice(walkError(error)),
    });

    const hasName = Boolean(name.trim());

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!hasName || isPending) return;

        mutate();
    }

    return (
        <form className="flex flex-1 flex-col" noValidate onSubmit={handleSubmit}>
            <img className="mx-auto mt-8 size-20" src={profileImage} alt="" />

            <label
                htmlFor="dog-name"
                className="mt-10 text-sm leading-[17px] font-medium text-(--text-secondary)"
            >
                반려견 이름
                <span className="text-(--required)" aria-hidden="true">
                    *
                </span>
            </label>

            <input
                id="dog-name"
                className="mt-2.5 h-12 w-full rounded-[10px] border border-(--border) bg-(--white) px-4 text-base text-(--text-primary) placeholder:text-(--text-placeholder) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)"
                type="text"
                placeholder="예) 콩이"
                value={name}
                required
                onChange={(event) => setName(event.target.value)}
            />

            <fieldset className="m-0 mt-8 border-0 p-0">
                <legend className="p-0 text-sm leading-[17px] font-medium text-(--text-secondary)">
                    반려견 크기
                    <span className="text-(--required)" aria-hidden="true">
                        *
                    </span>
                </legend>

                <div className="mt-3 flex gap-6 px-2">
                    {DOG_SIZE_OPTIONS.map(({ label, value }) => {
                        const isSelected = size === value;

                        return (
                            <label
                                key={value}
                                className={`relative flex cursor-pointer items-center gap-2 text-sm leading-[17px] ${
                                    isSelected
                                        ? 'font-semibold text-(--text-secondary)'
                                        : 'font-medium text-(--text-placeholder)'
                                }`}
                            >
                                <input
                                    className="peer sr-only"
                                    type="radio"
                                    name="dog-size"
                                    value={value}
                                    checked={isSelected}
                                    onChange={() => setSize(value)}
                                />
                                <img
                                    className="size-4 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--primary)"
                                    src={isSelected ? radioSelected : radioDefault}
                                    alt=""
                                />
                                {label}
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <div className="mt-auto pt-12">
                <Button type="submit" disabled={!hasName} loading={isPending}>
                    저장하기
                </Button>
            </div>
        </form>
    );
}

export default function DogEditPage() {
    const navigate = useNavigate();
    const { toast, showToast } = useToast();

    const { data, error } = useQuery({
        queryKey: ['member', 'me'],
        queryFn: () => memberApi.me(),
    });

    useEffect(() => {
        if (error) {
            showToast(walkError(error));
        }
    }, [error, showToast]);

    return (
        <main className="content">
            <section
                className="flex min-h-full flex-col bg-(--background) px-5 pb-[45px]"
                aria-labelledby="dog-edit-title"
            >
                <header className="relative flex items-center justify-center pt-[38px]">
                    <IconButton
                        src={backIcon}
                        label="뒤로 가기"
                        className="absolute top-[38px] -left-2"
                        onClick={() => navigate(-1)}
                    />

                    <h1
                        id="dog-edit-title"
                        className="m-0 flex h-11 items-center text-base leading-[19px] font-medium text-(--black)"
                    >
                        수정하기
                    </h1>
                </header>

                {data?.dog && <DogEditForm dog={data.dog} onNotice={showToast} />}
            </section>

            <Toast message={toast?.message ?? null} messageId={toast?.id} />
        </main>
    );
}
