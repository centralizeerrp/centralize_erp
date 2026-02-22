import { Head, useForm } from '@inertiajs/react';
import { useCallback, type ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { ListTable } from '@/components/forms/list-table';

import { renderOptions } from '@/components/forms/render-options';
import { TablePagination } from '@/components/forms/table-pagination';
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
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

import { eventType, initialValue } from '@/constants/constant';

import { usePSGC } from '@/hooks/queries/usePSGC';
import AppLayout from '@/layouts/app-layout';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Events({ eventsList }: any) {
    const event = useForm<EventType>(initialValue);
    // Retrieves data
    const { regions, provinces, municipalities, barangays, facilities } =
        usePSGC({
            region: event.data.region,
            province: event.data.province,
            municipality: event.data.municipality,
            barangay: event.data.barangay,
        });
    const onChangeInput = useCallback(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (fieldName: keyof EventType, value: any) => {
            if (fieldName === 'region') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    region: value,
                    province: '',
                    municipality: '',
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }

            if (fieldName === 'province') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    province: value,
                    municipality: '',
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }

            if (fieldName === 'municipality') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    municipality: value,
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }
            // Add new cluster block, doesnt include any data
            console.log(fieldName, value);
            event.setData(fieldName, value);
        },
        [event],
    );
    const handleCluster = useCallback(
        (
            fieldName: keyof ClusterType | 'addNew' | 'delete',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            value?: any,
            index?: number,
        ) => {
            if (fieldName === 'addNew') {
                event.setData('clusters', [
                    ...(event.data.clusters ?? []),
                    {
                        region: '',
                        province: '',
                        municipality: '',
                        barangay: '',
                        cluster_name: '',
                        facilities: [],
                        address: '',
                    },
                ]);
                return;
            }

            if (fieldName === 'delete') {
                if (index === 0) {
                    toast.error('Cannot delete first Cluster!');
                    return;
                }
                const newCluster = (event.data.clusters ?? []).filter(
                    (_, i) => i !== index,
                );
                event.setData('clusters', newCluster);
                return;
            }

            if (index === undefined || fieldName === undefined) return;

            const newCluster = event.data.clusters?.map((cluster, i) => {
                // If doesnt exist, return
                if (i !== index) return cluster;

                // Updates the facilities per cluster
                if (fieldName === 'facilities') {
                    const currentCluster = cluster.facilities ?? [];
                    console.log(typeof value);
                    // Check if the selected facility is already included
                    if (currentCluster.includes(value)) {
                        // If true, remove that facility (uncheck)
                        return {
                            ...cluster,
                            facilities: currentCluster.filter(
                                (i) => i !== value,
                            ),
                        };
                    }

                    // Else, add that facility
                    return {
                        ...cluster,
                        facilities: [...currentCluster, value],
                    };
                }

                // Update al lthe fields normally
                return { ...cluster, [fieldName]: value };
            });

            event.setData('clusters', newCluster);
        },

        [event],
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onSubmit = (e: any) => {
        e.preventDefault();

        event.transform((payload) => {
            if (payload.type === 'Cluster') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { facility_code, ...rest } = payload;

                return rest;
            }

            if (payload.type === 'Training') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { clusters, ...rest } = payload;
                console.log(rest);
                return rest;
            }

            if (payload.type === 'Workshop' || payload.type === 'Meeting') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { clusters, facility_code, ...rest } = payload;
                console.log(rest);
                return rest;
            }

            return payload;
        });

        event.post('/create-event', {
            onSuccess: () => {
                toast.success('Success Create Event!');
                event.reset();
            },
            onError: () => toast.error('Failed to Create Event!'),
        });
    };
    return (
        <AppLayout>
            <Head title="Events!" />
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" size="default">
                        Create Event
                    </Button>
                </DialogTrigger>
                <DialogContent className="min-w-[50%]">
                    <form onSubmit={onSubmit}>
                        <DialogHeader>
                            <DialogTitle>Create Event</DialogTitle>
                            <DialogDescription>
                                Fill the following fields to create a new Event
                            </DialogDescription>
                        </DialogHeader>

                        <div className="no-scrollbar -mx-4 flex max-h-[50vh] flex-col gap-5 overflow-y-auto px-4">
                            <div className="flex flex-col">
                                <Label htmlFor="ename">Name</Label>
                                <input
                                    value={event.data.name}
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) => onChangeInput('name', e.target.value)}
                                    id="name"
                                    name="name"
                                    required
                                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label htmlFor="start_at">Start Date</Label>
                                <input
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
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label htmlFor="end_date">End Date</Label>
                                <input
                                    value={event.data.end_at}
                                    type="date"
                                    id="end_at"
                                    name="end_at"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        onChangeInput('end_at', e.target.value)
                                    }
                                    required
                                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label htmlFor="type">Type</Label>
                                <select
                                    value={event.data.type}
                                    required
                                    name="type"
                                    onChange={(
                                        e: ChangeEvent<HTMLSelectElement>,
                                    ) => onChangeInput('type', e.target.value)}
                                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                >
                                    {eventType.map((type: string) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </div>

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

                            <div className="flex flex-col">
                                <Label htmlFor="leader">
                                    Name of Signatory
                                </Label>
                                <input
                                    id="leader"
                                    name="leader"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        onChangeInput('leader', e.target.value)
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
                                <input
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
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <button type="submit">Create Event</button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <div className="px-5">
                <Card>
                    <CardContent>
                        <ListTable eventsList={eventsList.data}></ListTable>
                    </CardContent>
                </Card>
            </div>

            <TablePagination links={eventsList.links}></TablePagination>
        </AppLayout>
    );
}
