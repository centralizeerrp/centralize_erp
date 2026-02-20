import { Head, useForm } from '@inertiajs/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

import { useEffect, type ChangeEvent } from 'react';

import { Button } from '@/components/ui/button';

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

import { eventType } from '@/constants/constant';

import AppLayout from '@/layouts/app-layout';

type EventTypeSelection =
    | 'Training'
    | 'Meeting'
    | 'Cluster Assembly'
    | 'Workshop';

type ClusterType = {
    region_select: string;
    province_select: string;
    municipality_select: string;
    barangay_select: string;
    cluster_name: string;
    facilities_select?: string[];
    address: string;
};

type EventType = {
    event_name: string;
    start_date: string;
    end_date: string;
    event_type: EventTypeSelection;
    cluster?: ClusterType[];
    region_select?: string;
    province_select?: string;
    municipality_select?: string;
    barangay_select?: string;
    facilities_select: string;
    address: string;
    signatory: string;
    position: string;
};

type RegionsType = {
    code: string;
    created_at: string;
    id: number;
    name: string;
    population: number;
    psgc_10_digit_code: string;
    updated_at: string;
};

export default function Events() {
    const initialValue: EventType = {
        event_name: '',
        start_date: '',
        end_date: '',
        event_type: 'Training',
        cluster: [],
        province_select: '',
        region_select: '',
        municipality_select: '',
        barangay_select: '',
        facilities_select: '',
        address: '',
        signatory: '',
        position: '',
    };
    const event = useForm(initialValue);

    const regions = useQuery({
        queryKey: ['regions'],
        queryFn: async () => {
            const { data } = await axios.get('/get-regions');
            return data.regions; // 👈 THIS IS THE FIX
        },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onChangeInput = (fieldName: keyof EventType, value: any) => {
        event.setData(fieldName, value);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onSubmit = (e: any) => {
        e.preventDefault();
        console.log('submit!');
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
                                <Label htmlFor="event_name">Name</Label>
                                <input
                                    value={event.data.event_name}
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        onChangeInput(
                                            'event_name',
                                            e.target.value,
                                        )
                                    }
                                    id="event_name"
                                    name="event_name"
                                    required
                                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label htmlFor="start_date">Start Date</Label>
                                <input
                                    value={event.data.start_date}
                                    type="date"
                                    id="start_date"
                                    name="start_date"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        onChangeInput(
                                            'start_date',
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
                                    value={event.data.end_date}
                                    type="date"
                                    id="end_date"
                                    name="end_date"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        onChangeInput(
                                            'end_date',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label htmlFor="event_type">Type</Label>
                                <select
                                    value={event.data.event_type}
                                    required
                                    name="event_type"
                                    onChange={(
                                        e: ChangeEvent<HTMLSelectElement>,
                                    ) =>
                                        onChangeInput(
                                            'event_type',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                >
                                    {eventType.map((type: string) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-1">
                                <div className="w-full">
                                    <Label htmlFor="region_select">
                                        Region
                                    </Label>

                                    <select
                                        name="region_select"
                                        value={event.data.region_select}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'region_select',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option value="">Select Region</option>
                                        {regions.data?.map(
                                            (item: RegionsType) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.name}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="w-full">
                                    <Label htmlFor="province_select">
                                        Province
                                    </Label>
                                    <select
                                        name="province_select"
                                        value={event.data.province_select}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'province_select',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Province</option>
                                    </select>
                                </div>
                                <div className="w-full">
                                    <Label htmlFor="municipality_select">
                                        Municipality
                                    </Label>
                                    <select
                                        name="municipality_select"
                                        value={event.data.municipality_select}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'municipality_select',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Municipality</option>
                                    </select>
                                </div>
                                <div className="w-full">
                                    <Label htmlFor="barangay_select">
                                        Barangay
                                    </Label>
                                    <select
                                        name="barangay_select"
                                        value={event.data.barangay_select}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'barangay_select',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Barangay</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <select
                                        name="facilities_select"
                                        value={event.data.facilities_select}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'facilities_select',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Facility</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <Label htmlFor="address">Address</Label>
                                    <input
                                        name="address"
                                        onChange={(
                                            e: ChangeEvent<HTMLInputElement>,
                                        ) =>
                                            onChangeInput(
                                                'address',
                                                e.target.value,
                                            )
                                        }
                                        value={event.data.address}
                                        placeholder="Block/Street/Address"
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    ></input>
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <Label htmlFor="signatory">
                                    Name of Signatory
                                </Label>
                                <input
                                    id="signatory"
                                    name="signatory"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        onChangeInput(
                                            'signatory',
                                            e.target.value,
                                        )
                                    }
                                    value={event.data.signatory}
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
        </AppLayout>
    );
}
