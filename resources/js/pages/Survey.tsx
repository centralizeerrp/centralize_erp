import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { QrCodeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { useState } from 'react';

import { route } from 'ziggy-js';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const Survey = ({ surveys }: any) => {
    const [isCreateSurveyShown, toggleCreateSurvey] = useState<boolean>(false);
    const handleCreateEventNavigate = (surveyId: number, eventId: number) => {
        router.get(
            route('survey.showQr', {
                eventId: eventId,
                surveyId: surveyId,
            }),
        );
    };
    return (
        <AppLayout>
            <Head title="Survey" />

            {surveys.data.map((survey: any) => (
                <Card className="mx-3 my-2 flex flex-row items-center justify-between px-2">
                    <div className="flex flex-col gap-5">
                        <Label>{survey.title} Evaluation Survey</Label>
                        <div className="flex items-center gap-5">
                            <Label>Is Active</Label>
                            <Switch
                                onCheckedChange={(e) => {
                                    console.log(e);
                                    router.patch(
                                        route('survey.update', {
                                            survey: survey.id,
                                        }),
                                        {
                                            is_active: e,
                                        },
                                    );
                                }}
                                className="my-auto"
                                checked={survey.is_active || false}
                            ></Switch>
                        </div>
                    </div>

                    <div className="flex flex-row items-center gap-5">
                        <Button
                            onClick={() =>
                                handleCreateEventNavigate(
                                    survey.id,
                                    survey.event_id,
                                )
                            }
                        >
                            <QrCodeIcon></QrCodeIcon>
                        </Button>
                        <Link
                            href={route('survey.statistics', {
                                event: survey.event_id,
                                survey: survey.id,
                            })}
                        >
                            Show Stats
                        </Link>
                    </div>
                </Card>
            ))}
        </AppLayout>
    );
};

export default Survey;
//   <Dialog
//                 open={isCreateSurveyShown}
//                 onOpenChange={toggleCreateSurvey}
//             >
//                 <DialogContent>
//                     <DialogHeader>
//                         <DialogTitle>Assign the survey</DialogTitle>
//                         <DialogDescription>
//                             Choose the event you want to create a survey from
//                         </DialogDescription>
//                     </DialogHeader>

//                     <Select>
//                         <SelectTrigger className="w-full">
//                             <SelectValue placeholder="Select a fruit" />
//                         </SelectTrigger>
//                         <SelectContent>
//                             <SelectGroup>
//                                 <SelectLabel>Fruits</SelectLabel>
//                                 <SelectItem value="apple">Apple</SelectItem>
//                                 <SelectItem value="banana">Banana</SelectItem>
//                                 <SelectItem value="blueberry">
//                                     Blueberry
//                                 </SelectItem>
//                                 <SelectItem value="grapes">Grapes</SelectItem>
//                                 <SelectItem value="pineapple">
//                                     Pineapple
//                                 </SelectItem>
//                             </SelectGroup>
//                         </SelectContent>
//                     </Select>

//                     <Button
//                         type="button"
//                         onClick={() => handleCreateEventNavigate()}
//                     >
//                         Proceed
//                     </Button>
//                 </DialogContent>
//             </Dialog>
