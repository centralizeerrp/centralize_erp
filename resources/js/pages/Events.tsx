import { Head } from '@inertiajs/react';

import { useState, type ChangeEvent } from 'react';
import { ListTable } from '@/components/event/list-table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { renderOptions } from '@/components/event/render-options';
import { TablePagination } from '@/components/event/table-pagination';
import { Button } from '@/components/ui/button';

import { Card, CardContent } from '@/components/ui/card';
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
import { Label } from '@/components/ui/label';

import { eventType } from '@/constants/constant';

import useEventHandler from '@/hooks/eventHandler';
import { usePSGC } from '@/hooks/queries/usePSGC';
import AppLayout from '@/layouts/app-layout';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Events({ eventsList }: any) {
    // Retrieves data
    const { event, onChangeInput, handleCluster, onSubmit } = useEventHandler();
    const { regions, provinces, municipalities, barangays, facilities } =
        usePSGC({
            region: event.data.region,
            province: event.data.province,
            municipality: event.data.municipality,
            barangay: event.data.barangay,
        });

    const [isCreateModalShown, toggleCreateModal] = useState<boolean>(false);
    return (
        <AppLayout>
            <Head title="Events!" />

            <div className="my-5 flex flex-row gap-5 px-5">
                <Input
                    name="search_event"
                    className="px-3 py-2"
                    placeholder="Search something"
                ></Input>
                <Button
                    variant="outline"
                    size="default"
                    onClick={() => toggleCreateModal((prev) => !prev)}
                >
                    Create Event
                </Button>
            </div>

            <Dialog open={isCreateModalShown} onOpenChange={toggleCreateModal}>
                <DialogContent className="min-w-[50%]">
                    <form onSubmit={onSubmit}>
                        <DialogHeader>
                            <DialogTitle>Create Event</DialogTitle>
                            <DialogDescription>
                                Fill the following fields to create a new Event
                            </DialogDescription>
                        </DialogHeader>

                        <div className="no-scrollbar -mx-4 flex max-h-[50vh] flex-col gap-5 overflow-y-auto px-4">
                            <Card className="mt-5">
                                <CardContent className="flex flex-col gap-5">
                                    <div className="flex flex-col">
                                        <Label htmlFor="ename">Name</Label>
                                        <Input
                                            value={event.data.name}
                                            onChange={(
                                                e: ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                onChangeInput(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                            id="name"
                                            name="name"
                                            required
                                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <Label htmlFor="start_at">
                                            Start Date
                                        </Label>
                                        <Input
                                            value={event.data.start_at}
                                            type="date"
                                            id="start_at"
                                            name="start_at"
                                            onChange={(
                                                e: ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                onChangeInput(
                                                    'start_at',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                            min={
                                                new Date()
                                                    .toISOString()
                                                    .split('T')[0]
                                            }
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <Label htmlFor="end_date">
                                            End Date
                                        </Label>
                                        <Input
                                            value={event.data.end_at}
                                            type="date"
                                            id="end_at"
                                            name="end_at"
                                            disabled={!event.data.start_at}
                                            onChange={(
                                                e: ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                onChangeInput(
                                                    'end_at',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                            min={event.data.start_at || ''}
                                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <Label htmlFor="type">Type</Label>
                                        <Select
                                            value={event.data.type}
                                            onValueChange={(value) =>
                                                onChangeInput('type', value)
                                            }
                                            required
                                        >
                                            <SelectTrigger className="mt-2 w-full rounded">
                                                <SelectValue placeholder="Select Type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {eventType.map(
                                                    (type: string) => (
                                                        <SelectItem
                                                            key={type}
                                                            value={type}
                                                        >
                                                            {type}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Conditional Rendering, Training, Cluster Assembly, Workshop, Meeting   */}
                            {renderOptions({
                                toRender: event.data.type,
                                event: event.data,
                                regions: regions.data ?? [],
                                provinces: provinces.data ?? [],
                                municipalities: municipalities.data ?? [],
                                barangays: barangays.data ?? [],
                                facilities: facilities.data ?? [],
                                clusters: event.data.clusters,
                                handleCluster: handleCluster,
                                onChangeInput: onChangeInput,
                            }) ?? (
                                <>
                                    <p>No event type selected.</p>
                                </>
                            )}

                            <Card>
                                <CardContent className="flex flex-col gap-5">
                                    <div className="flex flex-col">
                                        <Label htmlFor="leader">
                                            Name of Signatory
                                        </Label>
                                        <Input
                                            id="leader"
                                            name="leader"
                                            onChange={(
                                                e: ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                onChangeInput(
                                                    'leader',
                                                    e.target.value,
                                                )
                                            }
                                            value={event.data.leader}
                                            required
                                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                            placeholder="Hon. (Name of the Municipal Head)"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <Label htmlFor="position">
                                            Position/Designation
                                        </Label>
                                        <Input
                                            id="position"
                                            name="position"
                                            onChange={(
                                                e: ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                onChangeInput(
                                                    'position',
                                                    e.target.value,
                                                )
                                            }
                                            value={event.data.position}
                                            required
                                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                            placeholder="ex. Mayor/Kagawad/Kapitan"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        <DialogFooter className="mt-5">
                            <DialogClose asChild>
                                <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button type="submit">Create Event</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <div className="px-5">
                <Card className="">
                    <CardContent>
                        <Card className="px-2">
                            <ListTable
                                eventsList={eventsList.data ?? []}
                            ></ListTable>
                        </Card>
                    </CardContent>
                </Card>
            </div>

            <TablePagination links={eventsList.links}></TablePagination>
        </AppLayout>
    );
}
