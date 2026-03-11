/* eslint-disable @typescript-eslint/no-explicit-any */
import { ClipboardCheck, MoreHorizontalIcon } from 'lucide-react';

import { useCallback, useEffect, useState } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import { Button } from '../ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import AttendanceModal from '../attendance/attendance-modal';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { router } from '@inertiajs/react';
import { DeleteConfirmation } from '../reusable/delete-modal';
import { Empty, EmptyDescription, EmptyHeader } from '../ui/empty';
import Lottie from 'lottie-react';
import errorAnimation from '../../../lottie/NoResult.json';

import { useFacilitiesStore } from '@/hooks/store/facilitiesStore';
import AttendanceCodeModal from './attendance-code-modal';
import event from '@/routes/event';

export const ParticipantTable = ({
    eventParticipants,
    handleEditClick,
    eventType,
    event_status
}: any) => {
    // useStates for attendance isself
    const [attendanceModal, toggleAttendanceModal] = useState<boolean>(false);
    const [participantAttendance, setParticipantAttendance] = useState<any>();

    // useStates for deletion of participants
    const [participantId, setParticipantId] = useState<number>();
    const [isDeleteShown, toggleDeleteModal] = useState<boolean>(false);

    const [attendanceCode, setAttendanceCode] = useState<string>();
    const [attendanceCodeModal, toggleAttendanceCodeModal] =
        useState<boolean>(false);

    const handleDelete = useCallback(() => {
        router.delete(
            route('event-participant.destroy', {
                eventParticipantId: Number(participantId),
            }),
            {
                onSuccess: () => {
                    toast.success('Event Deleted!');
                    toggleDeleteModal(false);
                },
            },
        );
    }, [participantId]);

    // Zustand
    const setFacilitiesInUsed = useFacilitiesStore(
        (state) => state.setFacilitiesInUsed,
    );
    const facilitiesInUsed = useFacilitiesStore(
        (state) => state.facilitiesInUsed,
    );

    // This is used for restricting deselect of facilities with already registered participants
    useEffect(() => {
        // Load facilitiesInUsed on first render only!
        if (eventParticipants.length === 0 || facilitiesInUsed.length > 0)
            return;

        const inUsed = eventParticipants.map(
            (participant: any) => participant.facility_name,
        );

        // Remove duplicates
        const filter: Set<string> = new Set(inUsed);
        // Turn it into array then store it on zustand as global variable
        setFacilitiesInUsed(Array.from(filter));
    }, [eventParticipants, facilitiesInUsed]);

    const toFullName = (p: {
        last_name: string;
        first_name: string;
        middle_initial: string;
        suffix: string;
    }) => {
        const last = p?.last_name ?? '';
        const first = p?.first_name ?? '';
        const mi = p?.middle_initial ? ` ${p.middle_initial}.` : '';
        const suf = p?.suffix ? ` ${p.suffix}` : '';
        // example: "Dela Cruz, Juan P. Jr"
        return `${last}, ${first}${mi}${suf}`.trim();
    };

    const copyFiveColumns = async (eventParticipant: any) => {
        const p = eventParticipant?.participant;

        const fullName = toFullName(p);
        const pEmail = p?.email ?? '';
        const pAge = p?.age ?? '';
        const pGender = p?.gender ?? '';
        const designation = p?.designation ?? '';
        const mobile = p?.mobile_number ?? '';

        // TSV => paste into 5 columns
        const tsv = `${fullName}\t${pEmail}\t${pAge}\t${pGender}\t${designation}\t${mobile}`;

        try {
            await navigator.clipboard.writeText(tsv);
            toast.success('Copied to clipboard (3 columns).');
        } catch {
            toast.error(
                'Copy failed. (Your browser may block clipboard access)',
            );
        }
    };

    const onShowAttendanceCode = (attendanceCode: string) => {
        setAttendanceCode(attendanceCode);
        toggleAttendanceCodeModal((prev) => !prev);
    };

    return (
        <>
            {eventParticipants.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Birthday</TableHead>
                            <TableHead>Age</TableHead>
                            <TableHead>Gender</TableHead>
                            <TableHead>Designation</TableHead>
                            <TableHead>Mobile</TableHead>
                            {eventType === 'Cluster' && (
                                <TableHead>Facility</TableHead>
                            )}
                            <TableHead>Total hours attended</TableHead>
                            <TableHead>Attendance</TableHead>

                            <TableHead className="text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {eventParticipants?.map((item: any) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">
                                    {item.participant.id}
                                </TableCell>
                                <TableCell>
                                    {item.participant.last_name},{' '}
                                    {item.participant.first_name}{' '}
                                    {item.participant.middle_initial}.
                                </TableCell>
                                <TableCell>{item.participant.email}</TableCell>
                                <TableCell>
                                    {new Date(
                                        item.participant.birthday,
                                    ).toLocaleDateString('en-US')}
                                </TableCell>
                                <TableCell>{item.participant.age}</TableCell>
                                <TableCell>{item.participant.gender}</TableCell>
                                <TableCell>
                                    {item.participant.designation}
                                </TableCell>
                                <TableCell>
                                    {item.participant.mobile_number}
                                </TableCell>

                                {eventType === 'Cluster' && (
                                    <TableCell
                                        className="max-w-50 truncate"
                                        title={item.facility_name}
                                    >
                                        {item.facility_name}
                                        {item.attendance_code}
                                    </TableCell>
                                )}

                                <TableCell className="flex flex-wrap gap-5">
                                    {item.total_hours_attended}
                                </TableCell>

                                <TableCell>
                                    
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                disabled={event_status === 'Upcoming' || event_status === 'Finished'}
                                                className="disabled:!cursor-not-allowed"
                                                >
                                                <ClipboardCheck />
                                                </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="flex w-80 flex-wrap gap-2">
                                            {item.attendances.map(
                                                (item: any, index: number) => (
                                                    <Button
                                                        style={{
                                                            backgroundColor:
                                                                item.hours_attended_color_sceheme,
                                                        }}
                                                        key={item.id}
                                                        onClick={() => {
                                                            setParticipantAttendance(
                                                                item,
                                                            );
                                                            toggleAttendanceModal(
                                                                true,
                                                            );
                                                        }}
                                                    >
                                                        {index + 1}
                                                    </Button>
                                                ),
                                            )}
                                        </PopoverContent>
                                    </Popover>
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
                                            </Button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem asChild>
                                                <Button
                                                    variant="ghost"
                                                    className="w-full justify-start"
                                                    onClick={() =>
                                                        copyFiveColumns(item)
                                                    }
                                                >
                                                    Copy
                                                </Button>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Button
                                                    onClick={() =>
                                                        onShowAttendanceCode(
                                                            item.attendance_code,
                                                        )
                                                    }
                                                    variant="ghost"
                                                    className="w-full justify-start"
                                                >
                                                    Attendance Code
                                                </Button>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Button
                                                    className="w-full justify-start"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        const tmp = {
                                                            ...item.participant,
                                                            cluster_id:
                                                                item.cluster_id,
                                                            facility_name:
                                                                item.facility_name,
                                                        };
                                                        handleEditClick(tmp);
                                                    }}
                                                >
                                                    Edit
                                                </Button>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem asChild>
                                                <Button
                                                    className="w-full justify-start"
                                                    variant="destructive"
                                                    onClick={() => {
                                                        setParticipantId(
                                                            item.id,
                                                        );
                                                        toggleDeleteModal(true);
                                                    }}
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
                    />

                    <EmptyHeader>
                        <EmptyDescription>
                            No result have been found
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            {/* Deletion of participants */}
            {participantId && (
                <DeleteConfirmation
                    toggleDeleteModal={toggleDeleteModal}
                    onAction={() => handleDelete()}
                    isDeleteShown={isDeleteShown}
                />
            )}

            {/* Editing of attendance */}
            {participantAttendance && (
                <AttendanceModal
                    participantAttendance={participantAttendance}
                    attendanceModal={attendanceModal}
                    toggleAttendanceModal={toggleAttendanceModal}
                />
            )}

            {/* Showing of attendance code again */}
            {attendanceCode && (
                <AttendanceCodeModal
                    attendanceCode={attendanceCode}
                    attendanceCodeModal={attendanceCodeModal}
                    toggleAttendanceCodeModal={() => {
                        setAttendanceCode('');
                        toggleAttendanceCodeModal((prev) => !prev);
                    }}
                ></AttendanceCodeModal>
            )}
        </>
    );
};
