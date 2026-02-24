/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from '@inertiajs/react';
import { User } from 'lucide-react';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import RenderRegisterForms from '@/components/attendance/forms/render-register-forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const UserRegistration = ({ event }: any) => {
    const participantForm = useForm<ParticipantType>();
    const onChangeVal = (
        fieldName: keyof ParticipantType,
        value: string | number,
    ) => {
        participantForm.setData(fieldName, value);
    };

    const onCreateNewParticipant = (e: any) => {
        e.preventDefault();
        participantForm.transform((dataset) => {
            if (event.type === 'Training') {
                return { ...dataset, facility_name: event.facility };
            }
            return dataset;
        });
        participantForm.post(
            route('register-event.store', { event: event.id }),
            {
                onSuccess: () => {
                    toast.success('User Registered!');

                    return;
                },
                onError: (error) => {
                    console.log(participantForm.data);
                    console.log(error);

                    toast.error('Failed to Register!');
                    return;
                },
            },
        );
    };

    return (
        <div className="gradient-to-br to-purple-8000 relative flex min-h-screen min-w-screen items-center justify-center bg-linear-to-br from-indigo-950 via-purple-900 px-6 md:justify-end">
            <Card className="px-5-md max-h-[30%] w-full overflow-y-auto rounded-md md:w-[32%]">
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
                                onSubmit={onCreateNewParticipant}
                            >
                                {RenderRegisterForms({
                                    event_type: event.type,
                                    clusters: event.clusters,
                                    facility_name: event.facility,
                                    participantForm: participantForm,
                                    onChangeVal: onChangeVal,
                                })}
                                <Button
                                    type="submit"
                                    size="lg"
                                    className="mt-2 w-full"
                                >
                                    <User></User>
                                    Register
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </CardContent>
            </Card>
        </div>
    );
};

export default UserRegistration;
