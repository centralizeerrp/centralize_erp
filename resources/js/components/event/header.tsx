import {
    Building,
    CalendarCheck2,
    CalendarX2,
    Pencil,
    Trash,
    Link,
    NotebookText,
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { Card, CardContent } from '../ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { route } from 'ziggy-js';

type HeaderType = {
    event: any;
    hasExam: boolean;
    editEvent: () => void;
    deleteEvent: () => void;
    exams: () => void;
    involvedFacilities: () => void;
};

export const Header = ({
    event,
    editEvent,
    deleteEvent,
    involvedFacilities,
    exams,
    hasExam,
}: HeaderType) => {
    return (
        <div className="mx-10 mt-20 flex flex-col justify-between md:flex-row">
            <div className="ml-5 flex flex-col items-start justify-center">
                <div className="flex flex-row items-center justify-center">
                    <img
                        src={event.logo}
                        className="h-25 w-auto rounded-full"
                    ></img>
                    <h1 className="scroll-m-20 text-3xl font-extrabold tracking-tight text-balance">
                        {event.name}
                    </h1>
                </div>

                <div className="flex flex-row gap-2">
                    <Badge className="mt-5">{event.type}</Badge>
                    <Badge variant="destructive" className="mt-5">
                        {event.status}
                    </Badge>
                </div>

                <div className="mt-5">
                    {event.type === 'Training' && (
                        <div className="mb-5 flex flex-row gap-5">
                            <Building />
                            <p>{event.facility}</p>
                        </div>
                    )}
                    <div className="mb-5 flex flex-row gap-5">
                        <CalendarCheck2 />
                        <p>
                            Start Date:{' '}
                            {new Date(event.start_at).toLocaleDateString(
                                'en-US',
                                {
                                    month: '2-digit',
                                    day: '2-digit',
                                    year: 'numeric',
                                },
                            )}
                        </p>
                    </div>

                    <div className="mb-2 flex flex-row gap-5">
                        <CalendarX2 />
                        <p>
                            End Date:{' '}
                            {new Date(event.end_at).toLocaleDateString(
                                'en-US',
                                {
                                    month: '2-digit',
                                    day: '2-digit',
                                    year: 'numeric',
                                },
                            )}
                        </p>
                    </div>
                </div>

                <div className="mt-5 flex flex-row gap-3">
                    {event.status === 'Upcoming' && (
                        <Button variant="default" size="lg" onClick={editEvent}>
                            <Pencil />
                            Edit
                        </Button>
                    )}
                    <Button
                        variant="destructive"
                        size="lg"
                        onClick={deleteEvent}
                    >
                        <Trash />
                        Delete
                    </Button>
                    {hasExam && (
                        <Button size="lg" onClick={exams} disabled={event.status !== 'Ongoing'}>
                            <NotebookText />
                            Exams
                        </Button>
                    )}

                    {event.type === 'Cluster' && (
                        <Button
                            size="lg"
                            type="button"
                            onClick={involvedFacilities}
                        >
                            <Building />
                            Involved Facilities
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};
