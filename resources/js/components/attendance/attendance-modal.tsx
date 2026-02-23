import type { Dispatch, SetStateAction } from 'react';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '../ui/button';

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
    return (
        <Dialog open={attendanceModal} onOpenChange={toggleAttendanceModal}>
            <form>
                <DialogTrigger asChild>
                    <Button variant="outline">Open Dialog</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Edit Attendance</DialogTitle>
                        <DialogDescription>
                            Edit attendance for each participant
                        </DialogDescription>
                    </DialogHeader>
                    <p>{participantAttendance.hasAttended}</p>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter>
                </DialogContent>
            </form>
        </Dialog>
    );
};

export default AttendanceModal;
