import { ParticipantTable } from '@/components/attendance/participant-table';
import { TablePagination } from '@/components/event/table-pagination';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyDescription, EmptyHeader } from '@/components/ui/empty';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import AppLayout from '@/layouts/app-layout';

import { BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import Lottie from 'lottie-react';
import { ChartArea, MoreHorizontalIcon, User } from 'lucide-react';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'react-qr-code';
import { route } from 'ziggy-js';
import errorAnimation from '../../lottie/NoResult.json';
import { Badge } from '@/components/ui/badge';

type paginatedType = {
    data: EventParticipantType[];
    links: any;
};
type SpecificAttendanceType = {
    eventParticipants: paginatedType;
    numberOfParticipant: number;
    event: EventType;
    present: number;
    absent: number;
    dateRange: any[];
    selectedDate: string;
};
const SpecificAttendance = ({
    eventParticipants,
    numberOfParticipant,
    event,
    present,
    absent,
    dateRange,
    selectedDate,
}: SpecificAttendanceType) => {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: `Attendace / `,
            href: 'Attendance',
        },
    ];

    const [date, setDate] = useState<string>(selectedDate || '');
    useEffect(() => {
        if (!date) return;
        if (date === selectedDate) return;
        router.get(
            route('attendance.show', { event: event.id }),
            {
                date: date,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: [
                    'present',
                    'absent',
                    'eventParticipants',
                    'selectedDate',
                ],
            },
        );
    }, [date, selectedDate]);
    console.log(eventParticipants);
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Attenadsad"></Head>
            <Label className="mx-5 my-2 text-2xl"></Label>
            <div className="= grid grid-cols-4 gap-5 px-5">
                <Card className="h-fit">
                    <CardContent>
                        <Label className="flex flex-row items-center gap-5">
                            <User size="50"></User>
                            <p className="text-xl">{numberOfParticipant}</p>
                        </Label>
                        <h1 className="mt-5 font-bold">
                            Registered Participant
                        </h1>
                    </CardContent>
                </Card>
                <Card className="h-fit">
                    <CardContent>
                        <Label className="flex flex-row items-center gap-5">
                            <User size="50"></User>
                            {present}
                        </Label>
                        <h1 className="mt-5 font-bold text-green-500">
                            Presents
                        </h1>
                    </CardContent>
                </Card>
                <Card className="h-fit">
                    <CardContent>
                        <Label className="flex flex-row items-center gap-5">
                            <User size="50"></User>
                            {absent}
                        </Label>
                        <h1 className="mt-5 font-bold text-red-500">Absents</h1>
                    </CardContent>
                </Card>

                <Card className="">
                    <CardContent>
                        <Link
                            // href={route('user-register-event.show', {
                            //     eventId: event.id,
                            // })}

                            href={route('attendanceSubmission.show', {
                                eventId: event.id,
                            })}
                        >
                            <QRCode
                                size={500}
                                style={{
                                    height: 'auto',
                                    maxWidth: '100%',
                                    width: '100%',
                                }}
                                value={`${event.id}`}
                                viewBox={`0 0 256 256`}
                            />
                        </Link>
                    </CardContent>
                </Card>
            </div>

            <div className="mx-5 my-5 flex flex-row gap-5">
                <Select value={date} onValueChange={(e) => setDate(e)}>
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="Filter by.." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {dateRange?.map((date) => (
                                <SelectItem key={date} value={date}>
                                    {date}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Select>
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="Filter by.." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="Participant">
                                Participant
                            </SelectItem>
                            <SelectItem value="Graph">Graph</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            {eventParticipants.data.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>

                            {event.type === 'Cluster' && (
                                <TableHead>Facility</TableHead>
                            )}
                            <TableHead>hours attended</TableHead>
                            <TableHead>Status</TableHead>

                            <TableHead className="text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {/* Still not rendering attendance */}
                        {eventParticipants.data?.map((item: any) => (
                            <TableRow>
                                <TableCell className="font-medium">
                                    {item.participant.id}
                                </TableCell>
                                <TableCell>
                                    {item.participant.last_name},{' '}
                                    {item.participant.first_name}{' '}
                                    {item.participant.middle_initial}.
                                </TableCell>

                                {event.type === 'Cluster' && (
                                    <TableCell
                                        className="max-w-50 truncate"
                                        title={item.facility_name}
                                    >
                                        {item.facility_name}
                                    </TableCell>
                                )}
                                <TableCell className="flex flex-wrap gap-5">
                                    {item.attendances[0].hours_attended}
                                </TableCell>

                                <TableCell>
                                    <Badge>
                                        {item.attendances[0].hasAttended === 1
                                            ? 'Present'
                                            : 'Absent'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8"
                                            >
                                                <MoreHorizontalIcon />
                                                <span className="sr-only">
                                                    Open menu
                                                </span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                variant="default"
                                                asChild
                                            >
                                                <Button
                                                    className="w-full"
                                                    variant="ghost"
                                                >
                                                    Edit
                                                </Button>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                                variant="destructive"
                                                asChild
                                            >
                                                <Button
                                                    className="w-full"
                                                    variant="ghost"
                                                >
                                                    Delete
                                                </Button>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <Empty>
                    <Lottie
                        loop={true}
                        className="h-auto w-[20%]"
                        animationData={errorAnimation}
                    ></Lottie>

                    <EmptyHeader>
                        <EmptyDescription>
                            No result have been found
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            <TablePagination links={eventParticipants.links}></TablePagination>
        </AppLayout>
    );
};

export default SpecificAttendance;
