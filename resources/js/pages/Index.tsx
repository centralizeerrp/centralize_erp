import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription } from '@/components/ui/card';

import { Spinner } from '@/components/ui/spinner';
import { store as login } from '@/routes/login';
import { store as register } from '@/routes/register';
import {
    InputGroup,
    InputGroupAddon,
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
    BadgeInfo,
    Briefcase,
    Calendar,
    Check,
    Lock,
    LockIcon,
    LucideIcon,
    Mail,
    MapPin,
    Moon,
    Phone,
    ShieldCheck,
    Sun,
    Type,
    User,
    VenusAndMars,
} from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
} from '@/components/ui/dialog';
import {
    Item,
    ItemContent,
    ItemDescription,
    ItemMedia,
    ItemTitle,
} from '@/components/ui/item';
import DataPrivacyModal from '@/components/reusable/data-privacy-modal';

export default function Login({ status }: Props) {
    const [isLogIn, toggleIsLogin] = useState<boolean>(false);
    const { appearance, updateAppearance } = useAppearance();
    const isDark = appearance === 'dark';

    const [isDtsShown, toggleDts] = useState<boolean>(false);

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
                <div className="flex flex-1 flex-col">
                    <div className="start flex flex-1 justify-end space-x-2 pt-5 pr-5">
                        <Switch
                            id="toggle-appearance "
                            checked={isDark}
                            onCheckedChange={(checked) =>
                                updateAppearance(checked ? 'dark' : 'light')
                            }
                        />
                        <Label>{isDark ? <Sun></Sun> : <Moon></Moon>}</Label>
                    </div>
                    <div className="my-auto flex-3">
                        {isLogIn ? (
                            <motion.div
                                className="px-10"
                                key="register"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 120,
                                    damping: 20,
                                }}
                            >
                                <Form
                                    {...register.form()}
                                    resetOnSuccess={[
                                        'password',
                                        'password_confirmation',
                                    ]}
                                    disableWhileProcessing
                                    className=""
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-6">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="name">
                                                        Name
                                                    </Label>
                                                    <InputGroup>
                                                        <InputGroupInput
                                                            id="name"
                                                            type="text"
                                                            required
                                                            autoFocus
                                                            tabIndex={1}
                                                            autoComplete="name"
                                                            name="name"
                                                            placeholder="Full name"
                                                        />
                                                        <InputGroupAddon>
                                                            <User></User>
                                                        </InputGroupAddon>
                                                    </InputGroup>

                                                    <InputError
                                                        message={errors.name}
                                                        className="mt-2"
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="email">
                                                        Email
                                                    </Label>
                                                    <InputGroup>
                                                        <InputGroupInput
                                                            id="email"
                                                            type="email"
                                                            required
                                                            tabIndex={2}
                                                            autoComplete="email"
                                                            name="email"
                                                            placeholder="email@example.com"
                                                        />
                                                        <InputGroupAddon>
                                                            <Mail></Mail>
                                                        </InputGroupAddon>
                                                    </InputGroup>
                                                    <InputError
                                                        message={errors.email}
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="password">
                                                        Password
                                                    </Label>
                                                    <InputGroup>
                                                        <InputGroupInput
                                                            id="password"
                                                            type="password"
                                                            required
                                                            tabIndex={3}
                                                            autoComplete="new-password"
                                                            name="password"
                                                            placeholder="Password"
                                                        />
                                                        <InputGroupAddon>
                                                            <Lock></Lock>
                                                        </InputGroupAddon>
                                                    </InputGroup>
                                                    <InputError
                                                        message={
                                                            errors.password
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="password">
                                                        Confirm Password
                                                    </Label>
                                                    <InputGroup>
                                                        <InputGroupInput
                                                            id="password_confirmation"
                                                            type="password"
                                                            required
                                                            tabIndex={4}
                                                            autoComplete="new-password"
                                                            name="password_confirmation"
                                                            placeholder="Confirm password"
                                                        />
                                                        <InputGroupAddon>
                                                            <Lock></Lock>
                                                        </InputGroupAddon>
                                                    </InputGroup>
                                                    <InputError
                                                        message={
                                                            errors.password_confirmation
                                                        }
                                                    />
                                                </div>

                                                <Button
                                                    type="submit"
                                                    className="mt-2 w-full"
                                                    tabIndex={5}
                                                    data-test="register-user-button"
                                                >
                                                    {processing && <Spinner />}
                                                    Create account
                                                </Button>
                                            </div>

                                            <div className="mt-2 text-center text-sm text-muted-foreground">
                                                Already have an account?{' '}
                                                <span
                                                    className="cursor-pointer text-blue-500"
                                                    onClick={() =>
                                                        toggleIsLogin(false)
                                                    }
                                                >
                                                    Log in
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </motion.div>
                        ) : (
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
                                                ,<br></br> please login to your
                                                account.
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
                                                            message={
                                                                errors.email
                                                            }
                                                        />
                                                    </div>
                                                    <Label htmlFor="password">
                                                        Password
                                                    </Label>
                                                    <InputGroup>
                                                        <InputGroupInput
                                                            id="password"
                                                            type="password"
                                                            name="password"
                                                            required
                                                            tabIndex={2}
                                                            autoComplete="current-password"
                                                            placeholder="Password"
                                                        />
                                                        <InputGroupAddon>
                                                            <LockIcon />
                                                        </InputGroupAddon>
                                                    </InputGroup>
                                                    <div className="">
                                                        <div className="mt-4 text-center text-sm text-muted-foreground">
                                                            Don't have an
                                                            account?{' '}
                                                            <span
                                                                className="cursor-pointer text-blue-500"
                                                                onClick={() =>
                                                                    toggleIsLogin(
                                                                        true,
                                                                    )
                                                                }
                                                            >
                                                                Register
                                                            </span>
                                                        </div>
                                                        <InputError
                                                            message={
                                                                errors.password
                                                            }
                                                        />
                                                    </div>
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
                                                            toggleDts(
                                                                (prev) => !prev,
                                                            )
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
                        )}
                    </div>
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
                            <p>
                                Event management system for Wirless Access for
                                Health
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
