import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type { DogSize } from '@/apis/auth';
import { memberApi } from '@/apis/member';
import type { Dog, MyPage } from '@/apis/member';
import { walkError } from '@/apis/walk';
import Button from '@/components/common/Button';
import Toast from '@/components/common/Toast';
import useToast from '@/hooks/useToast';
import { ChevronIcon } from '@/pages/popular/CourseIcons';
import { DOG_SIZE_OPTIONS } from '@/utils/dog';
import profileImage from '../../../assets/image/login_signup/default-dog-profile.svg';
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
            <img className="mx-auto mt-[52px] size-[115px]" src={profileImage} alt="" />

            <label
                htmlFor="dog-name"
                className="mt-8 text-lg leading-[21px] font-medium text-(--text-secondary)"
            >
                반려견 이름
                <span className="text-(--required)" aria-hidden="true">
                    *
                </span>
            </label>

            <input
                id="dog-name"
                className="mt-3 h-[58px] w-full rounded-[15px] border border-(--border) bg-transparent px-5 text-lg font-medium text-(--text-primary) placeholder:text-(--text-placeholder) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)"
                type="text"
                placeholder="예) 콩이"
                value={name}
                required
                onChange={(event) => setName(event.target.value)}
            />

            <fieldset className="m-0 mt-10 border-0 p-0">
                <legend className="p-0 text-lg leading-[21px] font-medium text-(--text-secondary)">
                    반려견 크기
                    <span className="text-(--required)" aria-hidden="true">
                        *
                    </span>
                </legend>

                <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3 px-5">
                    {DOG_SIZE_OPTIONS.map(({ label, value }) => {
                        const isSelected = size === value;

                        return (
                            <label
                                key={value}
                                className={`relative flex cursor-pointer items-center gap-[9px] text-lg leading-[21px] ${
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
                                    className="size-[18px] rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--primary)"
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
                <header className="relative flex items-center justify-center pt-[50px]">
                    <button
                        type="button"
                        className="absolute bottom-0 -left-3 flex size-11 translate-y-[11px] items-center justify-center border-0 bg-transparent p-0 text-(--text-primary) focus-visible:outline-2 focus-visible:outline-(--primary)"
                        aria-label="뒤로 가기"
                        onClick={() => navigate(-1)}
                    >
                        <ChevronIcon direction="left" className="size-5" />
                    </button>

                    <h1
                        id="dog-edit-title"
                        className="m-0 text-lg leading-[22px] font-medium text-(--black)"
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
