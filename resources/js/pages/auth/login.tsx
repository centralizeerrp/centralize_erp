import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({ status }: Props) {
    return (
        <>
            <div className="gradient-to-br to-purple-8000 relative flex min-h-screen min-w-screen items-center justify-between bg-linear-to-br from-indigo-950 via-purple-900 px-6">
                <div className="absolute bottom-0 left-0 m-0 h-200 w-300 bg-[url('/images/juWAH.png')] bg-cover p-0"></div>

                <div className="z-99 flex-6">
                    <h1 className="text-8xl font-extrabold text-purple-800 text-shadow-lg/30">
                        WAHEMS
                    </h1>
                    <p className="text-xl text-shadow-lg/30">
                        An online Event Management system for Wirless Access for
                        Health Inc.
                    </p>
                </div>
                <Form
                    {...store.form()}
                    resetOnSuccess={['password']}
                    className="mr-5 flex min-h-100 min-w-100 flex-2 flex-col rounded-md bg-purple-900 px-7 py-2 shadow-xl/30 shadow-2xl"
                >
                    {({ processing, errors }) => (
                        <div className="grid-2 grid gap-10">
                            <div className="mt-5 flex flex-col gap-10">
                                <div>
                                    <Label htmlFor="email">Email address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="email@example.com"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="">
                                    <Label htmlFor="email">Password</Label>

                                    <Input
                                        id="password"
                                        type="password"
                                        name="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="Password"
                                    />
                                    <InputError message={errors.password} />
                                    <div className="mt-3 flex items-center space-x-3">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            tabIndex={3}
                                        />
                                        <Label htmlFor="remember">
                                            Remember me
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="mt-4 w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Log in
                            </Button>
                        </div>
                    )}
                </Form>

                {status && (
                    <div className="mb-4 text-center text-sm font-medium text-green-600">
                        {status}
                    </div>
                )}
            </div>
        </>
    );
}
