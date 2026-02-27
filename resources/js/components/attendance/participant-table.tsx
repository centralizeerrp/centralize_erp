/* eslint-disable @typescript-eslint/no-explicit-any */
import { MoreHorizontalIcon } from 'lucide-react';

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
import AttendanceModal from './attendance-modal';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import { router } from '@inertiajs/react';
import { DeleteConfirmation } from '../reusable/delete-modal';
import { Empty, EmptyDescription, EmptyHeader } from '../ui/empty';
import Lottie from 'lottie-react';
import errorAnimation from '../../../lottie/NoResult.json';

import { useFacilitiesStore } from '@/hooks/store/facilitiesStore';

export const ParticipantTable = ({
    eventParticipants,
    handleEditClick,
    eventType,
}: any) => {
    const [attendanceModal, toggleAttendanceModal] = useState<boolean>(false);
    const [participantAttendance, setParticipantAttendance] = useState<any>();

    const [participantId, setParticipantId] = useState<number>();

    const [isDeleteShown, toggleDeleteModal] = useState<boolean>(false);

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

    const setFacilitiesInUsed = useFacilitiesStore(
        (state) => state.setFacilitiesInUsed,
    );
    const facilitiesInUsed = useFacilitiesStore(
        (state) => state.facilitiesInUsed,
    );

    useEffect(() => {
        // If there are no participants and or facilities inused are already defined. skip
        if (eventParticipants.length === 0 || facilitiesInUsed.length > 0)
            return;

        // Retrieves all the participant's facilities
        const inUsed = eventParticipants.map(
            (participant: EventParticipantType) => participant.facility_name,
        );
        // Removes duplicate
        const filter: Set<string> = new Set(inUsed);

        // Place it in a global variable for checking on cluster-row
        setFacilitiesInUsed(Array.from(filter));
    }, [eventParticipants, facilitiesInUsed]);

    return (
        <>
            {eventParticipants.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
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
                        {/* Still not rendering attendance */}
                        {eventParticipants?.map((item: any) => (
                            <TableRow>
                                <TableCell className="font-medium">
                                    {item.participant.id}
                                </TableCell>
                                <TableCell>
                                    {item.participant.last_name},{' '}
                                    {item.participant.first_name}{' '}
                                    {item.participant.middle_initial}.
                                </TableCell>
                                <TableCell>{item.participant.email}</TableCell>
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
                                    </TableCell>
                                )}
                                <TableCell className="flex flex-wrap gap-5">
                                    {item.total_hours_attended}
                                </TableCell>

                                <TableCell>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline">
                                                Open popover
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="flex w-80 flex-wrap gap-2">
                                            {item.attendances.map(
                                                (item: any, index: number) => {
                                                    return (
                                                        <Button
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
                                                    );
                                                },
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

                                            <DropdownMenuItem
                                                variant="destructive"
                                                asChild
                                            >
                                                <Button
                                                    className="w-full"
                                                    variant="ghost"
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
                    ></Lottie>

                    <EmptyHeader>
                        <EmptyDescription>
                            No result have been found
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            {participantId && (
                <DeleteConfirmation
                    toggleDeleteModal={toggleDeleteModal}
                    onAction={() => handleDelete()}
                    isDeleteShown={isDeleteShown}
                ></DeleteConfirmation>
            )}

            {participantAttendance && (
                <AttendanceModal
                    participantAttendance={participantAttendance}
                    attendanceModal={attendanceModal}
                    toggleAttendanceModal={toggleAttendanceModal}
                />
            )}
        </>
    );
};
