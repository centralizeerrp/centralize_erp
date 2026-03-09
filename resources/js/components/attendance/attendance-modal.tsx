import { useForm } from '@inertiajs/react';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';

type AttendanceModal = {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    participantAttendance: any;
    attendanceModal: boolean;
    toggleAttendanceModal: Dispatch<SetStateAction<boolean>>;
};
const AttendanceModal = ({
    participantAttendance,
    attendanceModal,
    toggleAttendanceModal,
}: AttendanceModal) => {
    console.log(participantAttendance);

    const updateAttendance = useForm({
        hasAttended: false,
        hours_attended: 0,
    });
    useEffect(() => {
        updateAttendance.setData({
            hasAttended: participantAttendance.hasAttended === 1,
            hours_attended: participantAttendance.hours_attended ?? 0,
        });
    }, [participantAttendance]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
const [attendanceChecked, setAttendanceChecked] = useState<any>(false);

    const handleSubmitAttendance = (e: any) => {
        e.preventDefault();

        updateAttendance.transform((dataset) => {
            return {
                hasAttended: dataset.hasAttended ? 1 : 0,
                hours_attended: dataset.hours_attended,
            };
        });
        updateAttendance.put(
            route('attendance.update', {
                attendance: participantAttendance.id,
            }),
            {
                onSuccess: () => {
                    toast.success('Updated Attendace!', {
                        position: 'top-right',
                    });
                    toggleAttendanceModal(false);
                },
                onError: (error) => {
                    toast.error('Error updating attendace', {
                        position: 'top-right',
                    });
                    console.log(error);
                },
            },
        );
    };

    return (
        <Dialog open={attendanceModal} onOpenChange={toggleAttendanceModal}>
            <form>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Edit Attendance</DialogTitle>
                        <DialogDescription>
                            {participantAttendance.date_on}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-row items-center gap-5">
                        <Checkbox
                            checked={updateAttendance.data.hasAttended}
                            onCheckedChange={(checked) =>
                                {updateAttendance.setData(
                                    'hasAttended',
                                    !!checked,
                                )
                            
                            setAttendanceChecked(checked)}
                            }
                            required
                        ></Checkbox>
                        <h1>Has this participant attended?</h1>
                    </div>

                    <Input
                        min={0}
                        max={8}
                        required
                        placeholder="Number of hours attended (Max: 8)"
                        type="number"
                        value={updateAttendance.data.hours_attended || ''}
                        onChange={(e) => {
                            if (Number(e.target.value) > 8) return;
                            updateAttendance.setData(
                                'hours_attended',
                                Number(e.target.value),
                            );
                        }}
                    ></Input>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button type="submit" disabled={!attendanceChecked} onClick={handleSubmitAttendance}>
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </form>
        </Dialog>
    );
};

export default AttendanceModal;
