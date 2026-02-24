/* eslint-disable @typescript-eslint/no-explicit-any */
import { MoreHorizontalIcon } from 'lucide-react';

import { useState } from 'react';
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
import AttendanceModal from './attendance-modal';

export const ParticipantTable = ({
    eventParticipants,
    handleEditClick,
}: any) => {
    const [attendanceModal, toggleAttendanceModal] = useState<boolean>(false);
    const [participantAttendance, setParticipantAttendance] = useState<any>();

    return (
        <>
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
                        <TableHead>Attendance</TableHead>

                        <TableHead className="text-right">Actions</TableHead>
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
                            <TableCell className="flex flex-wrap gap-5">
                                {item.attendances.map(
                                    (item: any, index: number) => (
                                        <Button
                                            key={item.id}
                                            onClick={() => {
                                                setParticipantAttendance(item);
                                                toggleAttendanceModal(true);
                                            }}
                                        >
                                            {index + 1}
                                        </Button>
                                    ),
                                )}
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
                                                onClick={() => {
                                                    console.log(
                                                        item.attendances,
                                                    );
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
