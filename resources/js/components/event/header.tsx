import {
    Building,
    CalendarCheck2,
    CalendarX2,
    Pencil,
    Trash,
    NotebookText,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '../ui/label';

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
        <div className="mx-5 mt-6 w-full px-4 md:mt-10 md:px-0">
            <div className="flex flex-col gap-6">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    {event.type !== 'Cluster' && (
                        <img
                            src={event.logo}
                            className="h-16 w-16 shrink-0 rounded-full object-cover md:h-24 md:w-24"
                            alt={event.name}
                        />
                    )}

                    <div className="min-w-0">
                        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                            {event.name}
                        </h1>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge>{event.type}</Badge>
                            <Badge variant="destructive">{event.status}</Badge>
                        </div>
                    </div>
                </div>

                <div className="space-y-3 text-sm md:text-base">
                    {event.type === 'Training' && (
                        <div className="flex items-start gap-3">
                            <Building className="mt-0.5 h-4 w-4 shrink-0 md:h-5 md:w-5" />
                            <p className="wrap-break-word">{event.facility}</p>
                        </div>
                    )}

                    <div className="flex items-start gap-3">
                        <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0 md:h-5 md:w-5" />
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

                    <div className="flex items-start gap-3">
                        <CalendarX2 className="mt-0.5 h-4 w-4 shrink-0 md:h-5 md:w-5" />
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:flex-wrap">
                    {event.status === 'Upcoming' && (
                        <Button
                            variant="default"
                            size="lg"
                            onClick={editEvent}
                            className="w-full xl:w-auto"
                        >
                            <Pencil />
                            Edit
                        </Button>
                    )}

                    <Button
                        variant="destructive"
                        size="lg"
                        onClick={deleteEvent}
                        className="w-full xl:w-auto"
                    >
                        <Trash />
                        Delete
                    </Button>

                    {hasExam && (
                        <Button
                            size="lg"
                            onClick={exams}
                            className="w-full xl:w-auto"
                        >
                            <NotebookText />
                            Exams
                        </Button>
                    )}

                    {event.type === 'Cluster' && (
                        <Button
                            size="lg"
                            type="button"
                            onClick={involvedFacilities}
                            className="col-span-2 w-full xl:w-auto"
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
