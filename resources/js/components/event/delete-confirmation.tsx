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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    eventId: any;
    isDeleteShown: boolean;
    toggleDeleteModal: Dispatch<SetStateAction<boolean>>;
};

export function DeleteEvent({
    eventId,
    isDeleteShown,
    toggleDeleteModal,
}: DeleteEventType) {
    return (
        <AlertDialog open={isDeleteShown} onOpenChange={toggleDeleteModal}>
            <AlertDialogContent size="sm">
                <AlertDialogHeader>
                    <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                        <Trash2Icon />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Delete Event?</AlertDialogTitle>
                    <AlertDialogDescription>
                        You are about to permanently delete this record Please
                        note that this action is irreversible and may remove
                        related data.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel variant="outline">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction variant="destructive">
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
