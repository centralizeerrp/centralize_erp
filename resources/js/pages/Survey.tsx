import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChartColumnBig,
    ChevronRight,
    ClipboardList,
    QrCodeIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

import { useState } from 'react';

import { Paperclip } from 'lucide-react';

import { route } from 'ziggy-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { TablePagination } from '@/components/reusable/table-pagination';

const Survey = ({ surveys }: any) => {
    console.log(surveys);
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

            <div className="space-y-6 p-6">
                <div className="flex items-end justify-between">
                    <div>
                        <div className='flex gap-2'>
                              <Paperclip className="h-8 w-8 text-primary" />
                         <h1 className="text-4xl font-black tracking-tighter text-foreground uppercase">
                        Survey Results
                    </h1>
                        </div>
                      
                        <div className="text-sm text-muted-foreground">
                            View survey access, QR code, and participant
                            results.
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {(surveys?.data ?? []).map((survey: any) => (
                        <Card
                            key={survey.id}
                            className="group transition-shadow hover:shadow-sm"
                        >
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 rounded-md border bg-muted/40 p-2">
                                            <ClipboardList className="h-5 w-5 text-muted-foreground" />
                                        </div>

                                        <div className="min-w-0">
                                            <CardTitle className="text-base">
                                                {survey.title} Evaluation Survey
                                            </CardTitle>

                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <Badge
                                                    variant={
                                                        survey.is_active
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {survey.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </Badge>
                                                <Badge variant="secondary">
                                                    Survey
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <ChevronRight className="h-5 w-5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2">
                                    <div>
                                        <div className="text-sm font-medium">
                                            Survey Status
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            Enable or disable this survey
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Label className="text-xs text-muted-foreground">
                                            {survey.is_active ? 'On' : 'Off'}
                                        </Label>
                                        <Switch
                                            checked={survey.is_active || false}
                                            onCheckedChange={(checked) => {
                                                router.patch(
                                                    route('survey.update', {
                                                        survey: survey.id,
                                                    }),
                                                    {
                                                        is_active: checked,
                                                    },
                                                );
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Button
                                        onClick={() =>
                                            handleCreateEventNavigate(
                                                survey.id,
                                                survey.event_id,
                                            )
                                        }
                                        className="flex-1 gap-2"
                                        variant="outline"
                                    >
                                        QR Code
                                        <QrCodeIcon className="h-4 w-4" />
                                    </Button>

                                    <Button asChild className="flex-1 gap-2">
                                        <Link
                                            href={route('survey.statistics', {
                                                event: survey.event_id,
                                                survey: survey.id,
                                            })}
                                        >
                                            Show Results
                                            <ChartColumnBig className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>

                                <div className="text-xs text-muted-foreground">
                                    Manage survey access and view evaluation
                                    results.
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            <TablePagination links={surveys.links}></TablePagination>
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
