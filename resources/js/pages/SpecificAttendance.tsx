import { TablePagination } from '@/components/event/table-pagination';
import { Button } from '@/components/ui/button';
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
import { MoreHorizontalIcon, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import QRCode from 'react-qr-code';
import { route } from 'ziggy-js';
import errorAnimation from '../../lottie/NoResult.json';
import { Badge } from '@/components/ui/badge';

// Chart.js
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// Edit/Delete like your reference
import { DeleteConfirmation } from '@/components/reusable/delete-modal';
import { participantHandler } from '@/hooks/participantsHandler';
import RenderRegisterForms from '@/components/attendance/forms/render-register-forms';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type paginatedType = {
    data: EventParticipantType[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    links: any;
};

type SpecificAttendanceType = {
    eventParticipants: paginatedType;
    numberOfParticipant: number;
    event: EventType;
    present: number;
    absent: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dateRange: any[];
    selectedDate: string;

    // needed by cluster forms; safe to pass undefined if your page doesn't have it
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    clusters?: any[];
};

type ViewMode = 'Participant' | 'Graph';

function AttendanceSummaryGraph({
    present,
    absent,
    selectedDate,
}: {
    present: number;
    absent: number;
    selectedDate: string;
}) {
    const data = useMemo(
        () => ({
            labels: ['Present', 'Absent'],
            datasets: [
                {
                    label: 'Participants',
                    data: [present, absent],
                    backgroundColor: [
                        'rgba(34, 197, 94, 0.65)',
                        'rgba(239, 68, 68, 0.65)',
                    ],
                    borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
                    borderWidth: 1,
                },
            ],
        }),
        [present, absent],
    );

    const options: ChartOptions<'bar'> = useMemo(
        () => ({
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: `Attendance Summary (${selectedDate})`,
                },
                tooltip: { enabled: true },
            },
            scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
            },
        }),
        [selectedDate],
    );

    return (
        <Card className="mx-5">
            <CardContent className="p-4">
                <div className="h-[360px] w-full">
                    <Bar data={data} options={options} />
                </div>
            </CardContent>
        </Card>
    );
}

const SpecificAttendance = ({
    eventParticipants,
    numberOfParticipant,
    event,
    present,
    absent,
    dateRange,
    selectedDate,
    clusters = [],
}: SpecificAttendanceType) => {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: `Attendace / `,
            href: 'Attendance',
        },
    ];
console.log(eventParticipants);
    const [date, setDate] = useState<string>(selectedDate || '');
    const [viewMode, setViewMode] = useState<ViewMode>('Participant');

    // -----------------------------
    // ✅ EDIT SUPPORT (NO TYPE CHANGE)
    // -----------------------------
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedParticipant, setSelectedParticipant] =
        useState<ParticipantType>();

    // Create an object that matches participantHandler's required event type
    // WITHOUT changing your hook types.
    const handlerEvent = useMemo(
        () => ({
            id: String((event as any).id ?? ''), // id must be string per your type
            type: String((event as any).type ?? ''),
            facility: String((event as any).facility ?? ''), // required by type: default to ''
        }),
        [event],
    );

    const { participantForm, onChangeVal, onUpdateParticipant } =
        participantHandler({
            event: handlerEvent,
            participantId: selectedParticipant?.id,
            toggleEditModal: setIsEditModalOpen,
            setSelectedParticipant: setSelectedParticipant,
        });

    const handleEditClick = (participant: ParticipantType) => {
        setSelectedParticipant(participant);
        setIsEditModalOpen(true);
    };

    useEffect(() => {
        if (!selectedParticipant) {
            participantForm.reset();
            return;
        }

        // Fill form (birthday optional if old data doesn't have it)
        participantForm.setData({
            first_name: selectedParticipant.first_name || '',
            last_name: selectedParticipant.last_name || '',
            middle_initial: selectedParticipant.middle_initial || '',
            suffix: selectedParticipant.suffix || '',
            // if you already added birthday field in participant
            birthday: selectedParticipant.birthday || '',
            age: Number(selectedParticipant.age) || 0,
            designation: selectedParticipant.designation || '',
            gender: selectedParticipant.gender || '',
            facility_name: selectedParticipant.facility_name || '',
            email: selectedParticipant.email || '',
            mobile_number: selectedParticipant.mobile_number || '',
            cluster_id: selectedParticipant.cluster_id || '',
            cpd: selectedParticipant.cpd || false,
            prc_license: selectedParticipant.prc_license || '',
            expiry_date: selectedParticipant.expiry_date || '',
        } as any);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedParticipant]);

    // -----------------------------
    // ✅ DELETE SUPPORT (NO TYPE CHANGE)
    // -----------------------------
    const [isDeleteShown, setIsDeleteShown] = useState(false);
    const [eventParticipantIdToDelete, setEventParticipantIdToDelete] =
        useState<number | null>(null);

    const onDelete = () => {
        if (!eventParticipantIdToDelete) return;

        // Change this route name/param if your app uses a different one.
        router.delete(
            route('event-participant.destroy', {
                eventParticipantId: eventParticipantIdToDelete,
            }),
            {
                preserveScroll: true,
                onFinish: () => {
                    setIsDeleteShown(false);
                    setEventParticipantIdToDelete(null);
                },
            },
        );
    };

    // -----------------------------
    // date change reload
    // -----------------------------
    useEffect(() => {
        if (!date) return;
        if (date === selectedDate) return;

        router.get(
            route('attendance.show', { event: (event as any).id }),
            { date: date, page: 1 },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['present', 'absent', 'eventParticipants', 'selectedDate'],
            },
        );
    }, [date, selectedDate, event]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Attendance" />
            <Label className="mx-5 my-2 text-2xl"></Label>

            <div className="grid grid-cols-4 gap-5 px-5">
                <Card className="h-fit">
                    <CardContent>
                        <Label className="flex flex-row items-center gap-5">
                            <User size="50" />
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
                            <User size="50" />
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
                            <User size="50" />
                            {absent}
                        </Label>
                        <h1 className="mt-5 font-bold text-red-500">Absents</h1>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <Link
                            href={route('user-register-event.show', {
                                eventId: (event as any).id,
                            })}
                        >
                            <QRCode
                                size={500}
                                style={{
                                    height: 'auto',
                                    maxWidth: '100%',
                                    width: '100%',
                                }}
                                value={`${(event as any).id}`}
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
                            {dateRange?.map((d) => (
                                <SelectItem key={d} value={d}>
                                    {d}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Select
                    value={viewMode}
                    onValueChange={(v) => setViewMode(v as ViewMode)}
                >
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="View.." />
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

            {viewMode === 'Graph' ? (
                <AttendanceSummaryGraph
                    present={present}
                    absent={absent}
                    selectedDate={selectedDate}
                />
            ) : eventParticipants.data.length > 0 ? (
                <Table className="mx-5">
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>

                            {(event as any).type === 'Cluster' && (
                                <TableHead>Facility</TableHead>
                            )}

                            {/* smaller width */}
                            <TableHead className="w-[120px] whitespace-nowrap">
                                Total hours
                            </TableHead>

                            <TableHead>Status</TableHead>

                            <TableHead className="text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {eventParticipants.data?.map((item: any) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">
                                    {item.participant.id}
                                </TableCell>

                                <TableCell>
                                    {item.participant.last_name},{' '}
                                    {item.participant.first_name}{' '}
                                    {item.participant.middle_initial}.
                                </TableCell>

                                {(event as any).type === 'Cluster' && (
                                    <TableCell
                                        className="max-w-50 truncate"
                                        title={item.facility_name}
                                    >
                                        {item.facility_name}
                                    </TableCell>
                                )}

                                <TableCell className="w-[120px] whitespace-nowrap">
                                    {item.attendances?.[0]?.hours_attended ?? 0}
                                </TableCell>

                                <TableCell>
                                    <Badge>
                                        {item.attendances?.[0]?.hasAttended === 1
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
                                                onSelect={(e) => {
                                                    e.preventDefault();
                                                    handleEditClick(item.participant);
                                                }}
                                            >
                                                Edit
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                                className="text-red-600"
                                                onSelect={(e) => {
                                                    e.preventDefault();
                                                    setEventParticipantIdToDelete(
                                                        Number(item.id),
                                                    );
                                                    setIsDeleteShown(true);
                                                }}
                                            >
                                                Delete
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
                    />
                    <EmptyHeader>
                        <EmptyDescription>
                            No result have been found
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            <TablePagination links={eventParticipants.links} />

            {/* EDIT MODAL */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent className="min-w-[50%]">
                    <form onSubmit={onUpdateParticipant}>
                        <DialogHeader>
                            <DialogTitle>Edit Participant</DialogTitle>
                            <DialogDescription>
                                Update participant details.
                            </DialogDescription>
                        </DialogHeader>

                        {RenderRegisterForms({
                            event_type: (event as any).type,
                            clusters: (event as any).clusters ?? clusters,
                            facility_name: (event as any).facility ?? '',
                            participantForm: participantForm,
                            onChangeVal: onChangeVal,
                        }) ?? <p />}

                        <div className="mt-4 flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Save</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* DELETE MODAL */}
            {isDeleteShown && (
                <DeleteConfirmation
                    onAction={onDelete}
                    isDeleteShown={isDeleteShown}
                    toggleDeleteModal={setIsDeleteShown as any}
                />
            )}
        </AppLayout>
    );
};

export default SpecificAttendance;