import { Link } from '@inertiajs/react';
import { MoreHorizontalIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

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
import useEventHandler from '@/hooks/eventHandler';
import { DeleteConfirmation } from '../reusable/delete-modal';
import { Empty, EmptyDescription, EmptyHeader } from '../ui/empty';
import Lottie from 'lottie-react';
import errorAnimation from '../../../lottie/NoResult.json';
interface ListTableProps {
    eventsList: EventListType[];
    // Will be used for conditional rendering because this component will be used for both Events and Attendance route.
    actionType: 'Attendance' | 'Events';
}

export function ListTable({ eventsList, actionType }: ListTableProps) {
    const {
        handleDelete,
        isDeleteShown,
        toggleDeleteModal,
        eventId,
        setEventId,
    } = useEventHandler();

    return (
        <>
            {eventsList.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Start Date</TableHead>
                            <TableHead>End Date</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Facility/Cluster</TableHead>
                            <TableHead>Status</TableHead>

                            <TableHead className="text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {eventsList.map(
                            (item: EventListType, index: number) => {
                                console.log(item.id);
                                return (
                                    <TableRow key={index}>
                                        <TableCell className="px-4 py-6 font-medium">
                                            {item.id}
                                        </TableCell>
                                        <TableCell
                                            className="max-w-50 truncate"
                                            title={item.name}
                                        >
                                            {item.name}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(
                                                item.start_at,
                                            ).toLocaleDateString('en-US', {
                                                month: '2-digit',
                                                day: '2-digit',
                                                year: 'numeric',
                                            })}
                                        </TableCell>

                                        <TableCell>
                                            {new Date(
                                                item.end_at,
                                            ).toLocaleDateString('en-US', {
                                                month: '2-digit',
                                                day: '2-digit',
                                                year: 'numeric',
                                            })}
                                        </TableCell>
                                        <TableCell>{item.type}</TableCell>
                                        <TableCell
                                            className="max-w-50 truncate"
                                            title={item.facility}
                                        >
                                            {item.type === 'Cluster' ? (
                                                <>
                                                    {item.clusters?.map(
                                                        (cluster, index) => (
                                                            <p key={index}>
                                                                {
                                                                    cluster.cluster_name
                                                                }
                                                            </p>
                                                        ),
                                                    )}
                                                </>
                                            ) : item.type === 'Meeting' ||
                                              item.type === 'Workshop' ? (
                                                `Facility not availeable for event type: ${item.type}`
                                            ) : item.type === 'Training' ? (
                                                item.facility
                                            ) : (
                                                ''
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge>{item.status}</Badge>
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
                                                    <DropdownMenuItem asChild>
                                                        <Link
                                                            href={
                                                                actionType ===
                                                                'Events'
                                                                    ? 'event/' +
                                                                      item.id
                                                                    : 'attendance/' +
                                                                      item.id
                                                            }
                                                        >
                                                            View
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    {/* Will only render if actionType is event, events cant be deleted on Attendance route */}
                                                    {actionType ===
                                                        'Events' && (
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Button
                                                                variant="destructive"
                                                                className="w-full"
                                                                onClick={() => {
                                                                    toggleDeleteModal(
                                                                        true,
                                                                    );
                                                                    setEventId(
                                                                        item.id,
                                                                    );
                                                                }}
                                                            >
                                                                Delete
                                                            </Button>
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            },
                        )}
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

            {isDeleteShown && (
                <DeleteConfirmation
                    isDeleteShown={isDeleteShown}
                    toggleDeleteModal={toggleDeleteModal}
                    onAction={() => handleDelete(Number(eventId))}
                ></DeleteConfirmation>
            )}
        </>
    );
}
