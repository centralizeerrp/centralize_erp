/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from '@inertiajs/react';
import { User } from 'lucide-react';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import RenderRegisterForms from '@/components/attendance/forms/render-register-forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

const UserRegistration = ({ event }: any) => {
    const participantForm = useForm<ParticipantType>();

    const onChangeVal = (
        fieldName: keyof ParticipantType,
        value: string | number | boolean,
    ) => {
        participantForm.setData(fieldName, value);
    };

    const onRegisterParticipant = (e: any) => {
        e.preventDefault();

        participantForm.transform((dataset) => {
            let payload = { ...dataset };
            if (event.type === 'Training') {
                payload.facility_name = event.facility;
            }
            if (!dataset.cpd) {
                const { cpd, prc_license, expiry_date, ...rest } = payload;
                return rest;
            }
            return payload;
        });

        participantForm.post(
            route('user-registration-form.post', { event: event.id }),
            {
                onSuccess: () => {
                    return;
                },
                onError: (error) => {
                    console.log(participantForm.data);
                    toast.error('Failed to Register!');
                    return;
                },
            },
        );
    };

    return (
        <div className="gradient-to-br to-purple-8000 relative flex min-h-screen min-w-screen items-center justify-center bg-linear-to-br from-black via-indigo-950 to-purple-950 px-6">
            <Card className="px-5-md ] min-w-[30%] overflow-y-auto rounded-md md:max-w-[50%]">
                <CardHeader>
                    <h1 className="text-center text-xl font-extrabold">
                        Event Registration for {event.name}
                    </h1>
                    <p className="text-center text-sm font-light">
                        Complete the form to register for the event and receive
                        your attendance code. Thank you!
                    </p>
                </CardHeader>

                <CardContent>
                    <Card className="px-2">
                        <CardContent>
                            <form
                                method="post"
                                onSubmit={onRegisterParticipant}
                            >
                                {RenderRegisterForms({
                                    event_type: event.type,
                                    clusters: event.clusters,
                                    facility_name: event.facility,
                                    participantForm: participantForm,
                                    onChangeVal: onChangeVal,
                                })}
                            </form>
                        </CardContent>
                    </Card>
                </CardContent>
            </Card>
        </div>
    );
};

export default UserRegistration;
