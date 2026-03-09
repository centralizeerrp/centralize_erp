import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

import { motion } from 'motion/react';
import success from '../../../lottie/success.json';
import Lottie from 'lottie-react';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import { EyeOffIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { ChangeEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { Html5Qrcode } from 'html5-qrcode';
import useQrReader from '@/hooks/queries/useQrReader';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

type VerifySurveyType = {
    survey: number;
    event: number;
};

const VerifySurvey = ({ survey, event }: VerifySurveyType) => {
    const [verificationCode, setVerificationCode] = useState<
        string | undefined
    >();

    const verify = () => {
        router.post(
            route('verifySurvey.verify', {
                event: event,
                survey: survey,
            }),
            {
                attendance_code: verificationCode,
            },
            {
                onSuccess: () => {
                    toast.success('Success scanning QR!');
                },
                onError: (e) => {
                    toast.error(e.attendance_code, {
                        position: 'top-center',
                    });
                },
            },
        );
    };
    const { inputRef, qr, textRef } = useQrReader({
        setVerificationCode,
    });

    return (
        <div className="flex min-h-screen w-screen items-center justify-center bg-linear-to-br from-black via-indigo-950 to-purple-950">
            <motion.div
                key={'show-verify'}
                initial={{ opacity: 0.1, y: -10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
            >
                <Card className="px-5">
                    <div className="flex flex-col items-center justify-center">
                        <Lottie
                            animationData={success}
                            className="h-50 w-auto"
                        ></Lottie>
                        <div className="w-125" id="reader"></div>
                        <Field className="max-w-sm">
                            <FieldLabel htmlFor="inline-end-input">
                                Uploade QR Code
                            </FieldLabel>

                            <Input
                                ref={inputRef}
                                type="file"
                                onChange={qr.mutate}
                                id="qr-reader"
                                placeholder="Enter your Attendance code"
                            />
                        </Field>

                        <Label className="my-5">OR</Label>

                        <Field className="max-w-sm">
                            <FieldLabel htmlFor="inline-end-input">
                                Verification Code
                            </FieldLabel>
                            <InputGroup className="" ref={textRef}>
                                <InputGroupInput
                                    value={verificationCode ?? ''}
                                    onChange={(e) =>
                                        setVerificationCode(e.target.value)
                                    }
                                    id="inline-end-input"
                                    placeholder="Enter your Attendance code"
                                />
                            </InputGroup>
                            <Button
                                onClick={() => verify()}
                                disabled={!verificationCode}
                            >
                                Submit
                            </Button>
                        </Field>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
};

export default VerifySurvey;
