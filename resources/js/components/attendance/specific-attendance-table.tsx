import { Dispatch, memo, SetStateAction } from 'react';
import { Card, CardContent } from '../ui/card';
import { Clock3 } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

type SpecificAttendanceTableType = {
    eventType: string;

    eventParticipants: (EventParticipantType & {
        participant: ParticipantType;
    })[];
    toggleAttendanceModal: Dispatch<SetStateAction<boolean>>;
    setParticipantAttendance: Dispatch<
        SetStateAction<AttendanceType | undefined>
    >;
};

const SpecificAttendanceTable = ({
    eventType,
    toggleAttendanceModal,
    eventParticipants,
    setParticipantAttendance,
}: SpecificAttendanceTableType) => {
    // Set the selected participant's attendance and open the attendance modal
    const setParticipant = (attendance: AttendanceType) => {
        setParticipantAttendance(attendance);
        toggleAttendanceModal((prev) => !prev);
    };
    return (
        <Card className="overflow-hidden">
            <CardContent className="p-0">
                <div className="w-full overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                                <TableHead className="w-24 font-semibold">
                                    ID
                                </TableHead>
                                <TableHead className="min-w-60 font-semibold">
                                    Name
                                </TableHead>
                                {eventType === 'Cluster' && (
                                    <TableHead className="min-w-56 font-semibold">
                                        Facility
                                    </TableHead>
                                )}
                                <TableHead className="w-36 font-semibold">
                                    Hours
                                </TableHead>
                                <TableHead className="w-36 font-semibold">
                                    Status
                                </TableHead>
                                <TableHead className="w-28 text-center font-semibold">
                                    Details
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {eventParticipants.map((item: any) => {
                                const attendance = item.attendances?.[0];
                                const isPresent = attendance?.hasAttended === 1;

                                return (
                                    <TableRow
                                        key={item.id}
                                        className="transition-colors hover:bg-muted/20"
                                    >
                                        <TableCell className="font-medium text-muted-foreground">
                                            #{item.participant.id}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    {item.participant.last_name}
                                                    ,{' '}
                                                    {
                                                        item.participant
                                                            .first_name
                                                    }{' '}
                                                    {
                                                        item.participant
                                                            .middle_initial
                                                    }
                                                    .
                                                </span>
                                            </div>
                                        </TableCell>

                                        {eventType === 'Cluster' && (
                                            <TableCell
                                                className="max-w-60 truncate text-muted-foreground"
                                                title={item.facility_name}
                                            >
                                                {item.facility_name}
                                            </TableCell>
                                        )}

                                        <TableCell>
                                            <div className="inline-flex items-center gap-2 rounded-md border bg-muted/30 px-3 py-1.5 text-sm font-medium">
                                                <Clock3 className="h-4 w-4 text-muted-foreground" />
                                                {attendance?.hours_attended ??
                                                    0}{' '}
                                                hrs
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <Badge
                                                variant={
                                                    isPresent
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                                className={
                                                    isPresent
                                                        ? 'bg-green-100 text-green-700 hover:bg-green-100'
                                                        : 'bg-red-100 text-red-700 hover:bg-red-100'
                                                }
                                            >
                                                {isPresent
                                                    ? 'Present'
                                                    : 'Absent'}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="gap-2"
                                                onClick={() => {
                                                    setParticipant(attendance);
                                                }}
                                            >
                                                <span
                                                    className="h-3 w-3 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            attendance?.hours_attended_color_sceheme,
                                                    }}
                                                />
                                                View
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
};

export default memo(SpecificAttendanceTable);
