import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import { Spinner } from '@/components/ui/spinner';
import { store as login } from '@/routes/login';
import { store as register } from '@/routes/register';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};
import { motion } from 'motion/react';
import {
    Eye,
    EyeClosed,
    Lock,
    LockIcon,
    Mail,
    Moon,
    Sun,
    User,
} from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';

import DataPrivacyModal from '@/components/reusable/data-privacy-modal';
import { removeEmojis } from '@/hooks/utils/textRestrictions';

export default function Login({ status }: Props) {
    const { appearance, updateAppearance } = useAppearance();
    const isDark = appearance === 'dark';

    const [isDtsShown, toggleDts] = useState<boolean>(false);

    const [isPasswordShow, togglePassword] = useState<boolean>(true);

    return (
        <>
            {isDtsShown && (
                <DataPrivacyModal
                    toggleDts={toggleDts}
                    isDtsShown={isDtsShown}
                ></DataPrivacyModal>
            )}
            <Head title="Login"></Head>

            <div className="relative flex max-h-screen min-h-screen w-screen overflow-hidden bg-linear-to-br px-3">
                <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
                    <Switch
                        id="toggle-appearance"
                        checked={isDark}
                        onCheckedChange={(checked) =>
                            updateAppearance(checked ? 'dark' : 'light')
                        }
                    />
                    <Label
                        htmlFor="toggle-appearance"
                        className="cursor-pointer"
                    >
                        {isDark ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <Moon className="h-4 w-4" />
                        )}
                    </Label>
                </div>
                <div className="my-auto flex flex-1 flex-col">
                    <motion.div
                        key={'login'}
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                            type: 'spring',
                            stiffness: 120,
                            damping: 20,
                        }}
                    >
                        <Form
                            {...login.form()}
                            resetOnSuccess={['password']}
                            className="mx-9 flex flex-1"
                        >
                            {({ processing, errors }) => (
                                <div className="flex flex-1 flex-col justify-center">
                                    <h1 className="text-xs">
                                        <span className="text-2xl font-bold">
                                            {' '}
                                            Welcome back
                                        </span>
                                        ,<br></br> please login to your account.
                                    </h1>

                                    <div className="">
                                        <div className="mt-5 flex w-full flex-col gap-3">
                                            <Label htmlFor="email">
                                                Email address
                                            </Label>

                                            <InputGroup>
                                                <InputGroupInput
                                                    className=""
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="email"
                                                    placeholder="email@example.com"
                                                />
                                                <InputGroupAddon>
                                                    <Mail></Mail>
                                                </InputGroupAddon>
                                            </InputGroup>
                                            <div>
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>
                                            <Label htmlFor="password">
                                                Password
                                            </Label>
                                            <InputGroup>
                                                <InputGroupInput
                                                    id="password"
                                                    type={
                                                        isPasswordShow
                                                            ? 'password'
                                                            : 'text'
                                                    }
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    onInput={(e) =>
                                                        removeEmojis(
                                                            e.currentTarget
                                                                .value,
                                                        )
                                                    }
                                                    autoComplete="current-password"
                                                    placeholder="Password"
                                                />
                                                <InputGroupAddon>
                                                    <LockIcon />
                                                </InputGroupAddon>

                                                <InputGroupAddon align="inline-end">
                                                    <InputGroupButton
                                                        variant="ghost"
                                                        className="mx-auto"
                                                        onClick={() =>
                                                            togglePassword(
                                                                (prev) => !prev,
                                                            )
                                                        }
                                                    >
                                                        {isPasswordShow ? (
                                                            <EyeClosed />
                                                        ) : (
                                                            <Eye></Eye>
                                                        )}
                                                    </InputGroupButton>
                                                </InputGroupAddon>
                                            </InputGroup>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="mx-auto mt-4 w-full"
                                            tabIndex={4}
                                            disabled={processing}
                                            data-test="login-button"
                                        >
                                            {processing && <Spinner />}
                                            Log in
                                        </Button>

                                        <p className="mt-2 text-center text-blue-500">
                                            <a
                                                className="cursor-pointer"
                                                onClick={() =>
                                                    toggleDts((prev) => !prev)
                                                }
                                            >
                                                Data Privacy Statement
                                            </a>
                                        </p>
                                    </div>
                                </div>
                            )}
                        </Form>
                    </motion.div>
                </div>
                <Card className="relative my-2 hidden flex-2 flex-col justify-between overflow-hidden bg-linear-to-br from-black via-indigo-950 to-purple-950 md:flex">
                    {' '}
                    <motion.img
                        animate={{ y: [10, -10, 10] }}
                        transition={{
                            duration: 5,
                            repeat: Infinity,
                            repeatType: 'reverse',
                            ease: 'easeIn',
                        }}
                        src="/images/juWAHcombine.png "
                        className="absolute -bottom-110 left-1/2 z-50 h-[130%] -translate-x-1/2"
                    ></motion.img>
                    <div className="z-50 flex flex-col items-center justify-center pl-5 text-xs text-white">
                        <img
                            src="/images/wahIconOriginal.png"
                            className="h-auto w-20"
                        ></img>
                        <div>
                            <h1 className="flex items-center justify-center text-3xl font-extrabold">
                                WAHEMS
                            </h1>
                            <p className="opacity-75">
                                Wireless Access for Health Event Management
                                System
                            </p>
                        </div>
                    </div>
                </Card>
                {status && (
                    <div className="mb-4 text-center text-sm font-medium text-green-600">
                        {status}
                    </div>
                )}{' '}
            </div>
        </>
    );
}
