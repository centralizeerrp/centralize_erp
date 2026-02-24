import { router } from '@inertiajs/react';
import { Trash2Icon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type DeleteEventType = {
    eventId: number | undefined;
    participantId: number;
    isDeleteShown: boolean;
    toggleDeleteModal: Dispatch<SetStateAction<boolean>>;
};

export function DeleteParticipantConfirmation({
    eventId,
    participantId,
    isDeleteShown,
    toggleDeleteModal,
}: DeleteEventType) {
    const handleDelete = () => {
        console.log(eventId, participantId);
        router.delete(
            route('event-participant.destroy', {
                eventId: eventId,
                participantId: participantId,
            }),
            {
                onSuccess: () => {
                    toast.success('Event Deleted!');
                    toggleDeleteModal(false);
                },
            },
        );
    };

    return (
        <AlertDialog open={isDeleteShown} onOpenChange={toggleDeleteModal}>
            <AlertDialogContent size="sm">
                <AlertDialogHeader>
                    <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                        <Trash2Icon />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Delete Event?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete this{' '}
                        <span className="font-extrabold text-red-500">
                            event
                        </span>{' '}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel variant="outline">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        onClick={() => handleDelete()}
                    >
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
