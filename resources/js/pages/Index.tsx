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

export default function Login({ status }: Props) {
    const [isLogIn, toggleIsLogin] = useState<boolean>(false);
    const { appearance, updateAppearance } = useAppearance();
    const isDark = appearance === 'dark';

    const [isDtsShown, toggleDts] = useState<boolean>(false);

    const personalDataCollectedWithIcons: {
        label: string;
        icon: LucideIcon;
    }[] = [
        { label: 'First Name', icon: User },
        { label: 'Middle Initial', icon: Type },
        { label: 'Last Name', icon: User },
        { label: 'Suffix', icon: BadgeInfo },
        { label: 'Age', icon: Calendar },
        { label: 'Gender', icon: VenusAndMars },
        { label: 'Mobile Number', icon: Phone },
        { label: 'Email Address', icon: Mail },
        { label: 'Designation', icon: Briefcase },
    ];
    const purposes = [
        'To help improve our data and services and customize user experience',
        'To deliver the products and services that you have requested',
        'To perform research and analysis about your use of, or interest in, our products, services, or content, or products, services, or content offered by others',
        'To provide better customer experience to the Provincial Government clients and improve, develop, identify, and implement services',
        'To follow safety, security, public service, or legal requirements and processes',
        'To process information for statistical, analytical, and research purposes',
        'To identify and prevent errors and inefficiencies due to misuse of the platform',
        'To enforce our terms and conditions',
    ];

    const rights = [
        'Right of erasure or blocking. You may have a broader right to erasure of personal data that we hold about you.',
        'Right to object. You may have the right to request that we stop processing your personal data and/or to stop sending you marketing communications.',
        'Right to restrict processing. You may have the right to request that we restrict processing of your personal data in certain circumstances.',
        'Right to access. In certain circumstances, you may have the right to be provided with your personal data in a structured, machine-readable, and commonly used format and to request that we transfer the personal data to another data controller without hindrance.',
    ];

    const dataProtectionOfficerDetails = [
        {
            label: 'Name',
            value: 'Kevin Greg Alvarado',
        },
        {
            label: 'Telephone',
            value: '(045) 985-5607',
        },
        {
            label: 'Email',
            value: 'Privacy@wah.ph',
        },
        {
            label: 'Address',
            value: '2nd Floor Diwa ng Tarlac Building, San Vicente, Tarlac City, 2300',
        },
    ];
    return (
        <>
            <Dialog open={isDtsShown} onOpenChange={toggleDts}>
                <DialogContent className="flex h-[90vh] w-full min-w-[80vh] flex-col overflow-hidden rounded-2xl p-0">
                    <DialogHeader className="border-b bg-muted/40 px-6 py-4">
                        <div className="space-y-1">
                            <h2 className="text-xl font-extrabold">
                                WAHEMS Privacy Statement
                            </h2>
                            <DialogDescription>
                                Please read how Wireless Access for Health
                                collects, uses, protects, and retains your
                                personal data.
                            </DialogDescription>
                        </div>
                    </DialogHeader>

                    <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-5">
                        <div className="space-y-5">
                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Introduction
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        WAHEMS respects your individual privacy
                                        and protects any personal information
                                        that you share with us. We commit to
                                        secure the individual’s right to privacy
                                        and ensure the trustworthiness of
                                        processing of individual’s personal
                                        information.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        WAHEMS strives to comply with the Data
                                        Privacy Act of 2012 that is designed to
                                        protect your privacy. We intend to
                                        adhere to the principles set forth in
                                        this Privacy Statement and recognize
                                        your need for appropriate protection and
                                        management of any personal information.
                                        In other words, our goal is to provide
                                        protection for your privacy regardless
                                        of what types of device or application
                                        are used to access our Services. By
                                        using our Services, you consent to the
                                        collection, storage, processing,
                                        transferring, disclosure, and other
                                        usage of the Information described in
                                        this Privacy Statement and Terms of
                                        Service Agreement.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <div>
                                        <Label className="text-base font-semibold">
                                            Personal Data Collected
                                        </Label>
                                        <CardDescription className="mt-1">
                                            We may collect, store, and process
                                            the following information:
                                        </CardDescription>
                                    </div>

                                    <div className="grid gap-2 md:grid-cols-2">
                                        {personalDataCollectedWithIcons.map(
                                            (item: {
                                                label: string;
                                                icon: LucideIcon;
                                            }) => (
                                                <Item
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl"
                                                    key={item.label}
                                                >
                                                    <ItemMedia>
                                                        <item.icon className="h-4 w-4" />
                                                    </ItemMedia>
                                                    <ItemContent>
                                                        <ItemTitle>
                                                            {item.label}
                                                        </ItemTitle>
                                                    </ItemContent>
                                                </Item>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <div>
                                        <Label className="text-base font-semibold">
                                            Purpose of Collected Data
                                        </Label>
                                        <CardDescription className="mt-1">
                                            You consent that your collected
                                            personal information may be used for
                                            the following purposes:
                                        </CardDescription>
                                    </div>

                                    <div className="space-y-2">
                                        {purposes.map(
                                            (
                                                purpose: string,
                                                index: number,
                                            ) => (
                                                <Item
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl"
                                                    key={index}
                                                >
                                                    <ItemMedia>
                                                        <Check className="h-4 w-4 text-green-500" />
                                                    </ItemMedia>
                                                    <ItemContent>
                                                        <ItemTitle>
                                                            {purpose}
                                                        </ItemTitle>
                                                    </ItemContent>
                                                </Item>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        How Data is Collected
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        Wireless Access for Health utilizes a
                                        registration website to collect personal
                                        information from health care providers,
                                        where they can utilize QR code
                                        technology to streamline the attendance
                                        checking process. Health care providers
                                        are required to provide their personal
                                        information, such as name, contact
                                        details, and other relevant data,
                                        through the platform.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        With the QR code system in place,
                                        attendance tracking becomes highly
                                        efficient, allowing for easy and
                                        accurate monitoring of health care
                                        provider attendance. Additionally, the
                                        system can generate attendance-based
                                        certificates, providing a convenient way
                                        to verify attendance of health care
                                        providers attending the WAH training.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Disclosure of Personal Information to
                                        Third Parties
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        WAH does not share any information
                                        collected from the WAH Attendance system
                                        with other government agencies,
                                        companies, organizations, or individuals
                                        outside of the Wireless Access for
                                        Health Initiative.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Limiting Use, Disclosure, and Retention
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        WAHEMS identifies the purposes for which
                                        the information is being collected
                                        before or at the time of collection. The
                                        collection of your personal information
                                        will be limited to that which is needed
                                        for the purposes identified by us.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        Unless you consent or we are required by
                                        law, we will only use the information
                                        for the purposes for which it was
                                        collected. If we process your personal
                                        data for another purpose later on, we
                                        will seek your further legal permission
                                        or consent, except where the other
                                        purpose is compatible with the original
                                        purpose.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        We will keep your personal data only as
                                        long as required to serve those
                                        purposes. We will also retain and use
                                        your personal data for as long as
                                        necessary to comply with our legal
                                        obligations, resolve disputes, and
                                        enforce our agreements.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Accuracy of Personal Data
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        We do our best to ensure that the
                                        personal data we hold and use is
                                        accurate. We rely on the clients we do
                                        business with to disclose to us all
                                        relevant information and to inform us of
                                        any changes.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        How Data is Protected
                                    </Label>
                                    <CardDescription>
                                        Storage, Security, Disposal, and
                                        Retention
                                    </CardDescription>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        We prioritize the security of your
                                        information and have implemented
                                        comprehensive measures to prevent
                                        unauthorized access or disclosure. These
                                        measures encompass organizational,
                                        physical, and technical security
                                        protocols, which adhere to established
                                        security standards.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        We employ a combination of electronic
                                        and managerial procedures to safeguard
                                        and secure the information we collect,
                                        ensuring its confidentiality and
                                        integrity.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        Wireless Access for Health stores your
                                        personal information with third-party
                                        data storage providers (cloud), and we
                                        ensure that proper measures are adopted
                                        to protect your information. According
                                        to the Privacy Guidelines for the
                                        Implementation of the Philippine Health
                                        Information Exchange, all personal
                                        health information collected and stored
                                        in the system should be retained for as
                                        long as necessary to serve the declared
                                        purposes.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        However, after a period of fifteen (15)
                                        years of inactivity from the last
                                        transaction, electronic copies of all
                                        records should be securely destroyed
                                        following established protocols.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Changes to our Privacy Statement
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        WAHEMS may amend this statement at any
                                        time by posting a new version. It is
                                        your responsibility to review this
                                        statement periodically, as your
                                        continued use of our products and
                                        services represents your agreement with
                                        the then-current statement.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Rights of the Data Subject
                                    </Label>
                                    <CardDescription>
                                        RA 10173 Data Privacy Act of 2012
                                    </CardDescription>

                                    <div className="space-y-2">
                                        {rights.map((item, index) => (
                                            <Item
                                                key={index}
                                                variant="outline"
                                                size="sm"
                                                className="rounded-xl"
                                            >
                                                <ItemMedia>
                                                    <ShieldCheck className="h-4 w-4 text-blue-500" />
                                                </ItemMedia>
                                                <ItemContent>
                                                    <ItemDescription>
                                                        {item}
                                                    </ItemDescription>
                                                </ItemContent>
                                            </Item>
                                        ))}
                                    </div>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        If you would like to exercise any of the
                                        above rights, please contact our support
                                        team or our Data Protection Officer. We
                                        will consider your request in accordance
                                        with applicable laws. To protect your
                                        privacy and security, we may take steps
                                        to verify your identity before complying
                                        with the request.
                                    </p>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        You also have the right to complain to a
                                        data protection authority about our
                                        collection and use of your personal
                                        data.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        How to File a Complaint
                                    </Label>

                                    <p className="text-justify text-sm leading-7 text-muted-foreground">
                                        If there is a complaint regarding the
                                        processing of personal data, please
                                        contact the Data Protection Officer
                                        listed below. It is the right of the
                                        data subject to lodge a complaint with
                                        Wireless Access for Health to protect
                                        personal information.
                                    </p>

                                    <p className="text-sm leading-7 text-muted-foreground">
                                        If you have any questions regarding
                                        Wireless Access for Health, please send
                                        an email to:{' '}
                                        <span className="font-medium text-foreground">
                                            wah.pilipinas@wah.ph
                                        </span>
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="space-y-4 p-5">
                                    <Label className="text-base font-semibold">
                                        Data Protection Officer Contact Details
                                    </Label>

                                    <div className="grid gap-3 md:grid-cols-2">
                                        {dataProtectionOfficerDetails.map(
                                            (item) => (
                                                <Item
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl"
                                                >
                                                    <ItemMedia>
                                                        <User className="h-4 w-4" />
                                                    </ItemMedia>
                                                    <ItemContent>
                                                        <ItemTitle>
                                                            {item.label}
                                                        </ItemTitle>
                                                        <ItemDescription>
                                                            {item.value}
                                                        </ItemDescription>
                                                    </ItemContent>
                                                </Item>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="flex justify-center">
                                    <img src="/images/corseal.png"></img>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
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
