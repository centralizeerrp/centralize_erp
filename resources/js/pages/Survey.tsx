import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChartColumnBig, QrCodeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { useState } from 'react';

import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
                <Card className="m-2">
                    <CardContent>
                        <CardHeader className="w-full gap-5 border-b-2">
                            <Label className="mb-2">
                                {survey.title} Evaluation Survey
                            </Label>
                        </CardHeader>

                        <div className="mt-2 flex items-center justify-between gap-5">
                            <div className="flex items-center gap-2">
                                <Label className="">Is Active</Label>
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

                            <div className="flex flex-row items-center gap-5">
                                <Button
                                    onClick={() =>
                                        handleCreateEventNavigate(
                                            survey.id,
                                            survey.event_id,
                                        )
                                    }
                                >
                                    QR Code<QrCodeIcon></QrCodeIcon>
                                </Button>
                                <Button asChild>
                                    <Link
                                        href={route('survey.statistics', {
                                            event: survey.event_id,
                                            survey: survey.id,
                                        })}
                                    >
                                        Show Results <ChartColumnBig />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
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
