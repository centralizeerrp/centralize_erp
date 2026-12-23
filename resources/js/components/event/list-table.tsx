import { Link } from '@inertiajs/react';
import {
    MoreHorizontalIcon,
    CalendarRange,
    Building2,
    ChevronDown,
} from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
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
    eventsList: SearchEventItemType[];
    actionType: 'Attendance' | 'Events';
}

const statusVariant = (status: string | undefined) => {
    switch (status) {
        case 'Upcoming':
            return 'secondary';
        case 'Ongoing':
            return 'default';
        case 'Finished':
            return 'outline';
        default:
            return 'secondary';
    }
};

interface EventRowProps {
    item: SearchEventItemType;
    actionType: 'Attendance' | 'Events';
    onDelete: () => void;
}

function EventRow({ item, actionType, onDelete }: EventRowProps) {
    const nameRef = useRef<HTMLDivElement>(null);
    const creatorRef = useRef<HTMLDivElement>(null);
    const facilityRef = useRef<HTMLDivElement>(null);
    const facilityTextRef = useRef<HTMLSpanElement>(null);
    const [expanded, setExpanded] = useState(false);
    const [overflowing, setOverflowing] = useState(false);

    const clusterNames =
        item.clusters?.map((cluster) => cluster.cluster_name) ?? [];
    const hasMoreClusters = item.type === 'Cluster' && clusterNames.length > 1;
    const canExpand = overflowing || hasMoreClusters;

    useLayoutEffect(() => {
        const isCut = (el: HTMLElement | null) =>
            !!el && el.scrollWidth > el.clientWidth;
        const check = () => {
            setOverflowing(
                isCut(nameRef.current) ||
                    isCut(creatorRef.current) ||
                    isCut(facilityRef.current) ||
                    isCut(facilityTextRef.current),
            );
        };
        check();
        const observer = new ResizeObserver(check);
        [nameRef, creatorRef, facilityRef].forEach((ref) => {
            if (ref.current) observer.observe(ref.current);
        });
        return () => observer.disconnect();
    }, [item, expanded]);

    return (
        <>
            <TableRow
                className={`group/row transition-colors [&>td]:px-1.5 ${expanded ? 'bg-primary/5 hover:bg-primary/5 [&>td]:border [&>td]:border-primary/40 [&>td]:py-2 [&>td]:align-top' : 'hover:bg-primary/5 [&>td]:py-1'}`}
            >
                <TableCell className="font-medium transition-colors group-hover/row:text-primary">
                    {item.id}
                </TableCell>

                <TableCell>
                    <div className="min-w-0">
                        <div
                            ref={nameRef}
                            className={`max-w-48 font-medium transition-colors group-hover/row:text-primary ${expanded ? 'break-words whitespace-normal' : 'truncate'}`}
                            title={item.name}
                        >
                            {item.name}
                        </div>
                    </div>
                </TableCell>

                <TableCell>
                    <div
                        ref={creatorRef}
                        className={`max-w-36 ${expanded ? 'break-words whitespace-normal' : 'truncate'}`}
                        title={item.creator?.name}
                    >
                        {item.creator?.name}
                    </div>
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <CalendarRange className="h-4 w-4 text-muted-foreground" />
                        {new Date(item.start_at).toLocaleDateString('en-US', {
                            month: '2-digit',
                            day: '2-digit',
                            year: 'numeric',
                        })}
                    </div>
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                    {new Date(item.end_at).toLocaleDateString('en-US', {
                        month: '2-digit',
                        day: '2-digit',
                        year: 'numeric',
                    })}
                </TableCell>

                <TableCell>
                    <Badge variant="outline">{item.type}</Badge>
                </TableCell>

                <TableCell>
                    <div
                        ref={facilityRef}
                        className={`max-w-44 text-sm text-muted-foreground ${expanded ? 'break-words whitespace-normal' : 'truncate'}`}
                        title={item.facility ? item.facility : ''}
                    >
                        {item.type === 'Cluster' ? (
                            expanded ? (
                                <ul className="list-disc space-y-1 pl-4">
                                    {clusterNames.map((name, index) => (
                                        <li key={index}>{name}</li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="flex items-center gap-1.5">
                                    <span
                                        ref={facilityTextRef}
                                        className="min-w-0 truncate"
                                    >
                                        {clusterNames[0]}
                                    </span>
                                    {clusterNames.length > 1 && (
                                        <span className="shrink-0 rounded-full bg-primary/10 px-1.5 text-[11px] font-medium text-primary">
                                            +{clusterNames.length - 1}
                                        </span>
                                    )}
                                </div>
                            )
                        ) : item.type === 'Meeting' ||
                          item.type === 'Workshop' ? (
                            `Facility not available for event type: ${item.type}`
                        ) : item.type === 'Training' ? (
                            <div className="flex items-start gap-2">
                                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                <span
                                    ref={facilityTextRef}
                                    className={`min-w-0 flex-1 ${expanded ? 'break-words whitespace-normal' : 'truncate'}`}
                                >
                                    {item.facility}
                                </span>
                            </div>
                        ) : (
                            ''
                        )}
                    </div>
                </TableCell>

                <TableCell>
                    <Badge
                        variant={
                            statusVariant(item.status) as
                                | 'default'
                                | 'secondary'
                                | 'outline'
                                | 'destructive'
                        }
                    >
                        {item.status}
                    </Badge>
                </TableCell>

                <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                        {(canExpand || expanded) && (
                            <button
                                type="button"
                                onClick={() => setExpanded((prev) => !prev)}
                                aria-expanded={expanded}
                                className="group/more inline-flex items-center gap-0.5 rounded px-1 text-xs whitespace-nowrap text-primary transition-transform duration-200 hover:bg-muted motion-safe:hover:scale-105 motion-safe:active:scale-95"
                            >
                                {expanded ? 'See less' : 'See more'}
                                <ChevronDown
                                    className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : 'motion-safe:group-hover/more:translate-y-0.5'}`}
                                />
                            </button>
                        )}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 transition-transform duration-200 motion-safe:hover:scale-110 motion-safe:active:scale-95"
                                >
                                    <MoreHorizontalIcon className="h-4 w-4" />
                                    <span className="sr-only">Open menu</span>
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link
                                        href={
                                            actionType === 'Events'
                                                ? `events/${item.id}`
                                                : `attendance/${item.id}`
                                        }
                                    >
                                        View
                                    </Link>
                                </DropdownMenuItem>

                                {actionType === 'Events' && (
                                    <DropdownMenuItem asChild>
                                        <Button
                                            variant={'destructive'}
                                            className="w-full justify-start"
                                            onClick={onDelete}
                                        >
                                            Delete
                                        </Button>
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </TableCell>
            </TableRow>
        </>
    );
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
                <Table className="w-full">
                    <TableHeader className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
                        <TableRow className="hover:bg-transparent [&>th]:px-1.5">
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Creator</TableHead>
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
                        {eventsList.map((item) => (
                            <EventRow
                                key={item.id}
                                item={item}
                                actionType={actionType}
                                onDelete={() => {
                                    toggleDeleteModal(true);
                                    setEventId(item.id);
                                }}
                            />
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <Empty className="py-12">
                    <Lottie
                        loop
                        className="h-auto w-40"
                        animationData={errorAnimation}
                    />
                    <EmptyHeader>
                        <EmptyDescription>
                            No results have been found.
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            {isDeleteShown && (
                <DeleteConfirmation
                    isDeleteShown={isDeleteShown}
                    toggleDeleteModal={() => toggleDeleteModal((prev) => !prev)}
                    onAction={() => handleDelete(Number(eventId))}
                />
            )}
        </>
    );
}
