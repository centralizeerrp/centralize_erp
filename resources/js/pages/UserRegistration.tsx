import { Form } from '@inertiajs/react';
import { User } from 'lucide-react';
import RenderRegisterForms from '@/components/attendance/forms/render-register-forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UserRegistration = ({ event }: any) => {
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
                            <Form>
                                {RenderRegisterForms({
                                    event_type: event.type,
                                    clusters: event.clusters,
                                    facility_name: event.facility,
                                })}
                                <Button
                                    type="submit"
                                    size="lg"
                                    className="mt-2 w-full"
                                >
                                    <User></User>
                                    Register
                                </Button>
                            </Form>
                        </CardContent>
                    </Card>
                </CardContent>
            </Card>
        </div>
    );
};

export default UserRegistration;
