import { Head, useForm } from '@inertiajs/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

import { type ChangeEvent } from 'react';
import toast from 'react-hot-toast';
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
    region: string;
    province: string;
    municipality: string;
    barangay: string;
    cluster: string;
    facilities?: string[];
    address: string;
};

type EventType = {
    name: string;

    start_at: string;
    end_at: string;
    type: EventTypeSelection;
    cluster?: ClusterType[];
    region?: string;
    province?: string;
    municipality?: string;
    barangay?: string;
    facility_code: string;

    address: string;
    leader: string;
    position: string;
};

export default function Events() {
    const initialValue: EventType = {
        name: '',
        start_at: '',
        end_at: '',
        type: 'Training',
        cluster: [],
        province: '',
        region: '',
        municipality: '',
        barangay: '',
        facility_code: '',
        address: '',
        leader: '',
        position: '',
    };
    const event = useForm(initialValue);

    const regions = useQuery({
        queryKey: ['regions'],
        queryFn: async () => {
            const { data } = await axios.get('/get-regions');
            return data.regions;
        },
    });

    const provinces = useQuery({
        queryKey: ['province', event.data.region],
        queryFn: async () => {
            const { data } = await axios.get(
                `/get-provinces/${event.data.region}`,
            );

            return data.provinces;
        },

        enabled: !!event.data.region,
    });

    const municipalities = useQuery({
        queryKey: ['province', event.data.region, event.data.province],
        queryFn: async () => {
            const { data } = await axios.get(
                `/get-municipalities/${event.data.province}`,
            );

            return data.municipalities;
        },

        enabled: !!event.data.region && !!event.data.province,
    });

    const barangays = useQuery({
        queryKey: [
            'barangay',
            event.data.municipality,
            event.data.region,
            event.data.province,
        ],
        queryFn: async () => {
            const { data } = await axios.get(
                `/get-barangay/${event.data.municipality}`,
            );

            return data.barangays;
        },

        enabled:
            !!event.data.municipality &&
            !!event.data.region &&
            !!event.data.province,
    });

    const facilities = useQuery({
        queryKey: [
            'facility',
            event.data.municipality,
            event.data.region,
            event.data.province,
            event.data.barangay,
        ],
        queryFn: async () => {
            const { data } = await axios.get(
                `/get-facilities/${encodeURIComponent(event.data.municipality!)}`,
            );
            return data.facilities;
        },

        enabled:
            !!event.data.municipality &&
            !!event.data.region &&
            !!event.data.province &&
            !!event.data.barangay,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onChangeInput = (fieldName: keyof EventType, value: any) => {
        switch (fieldName) {
            case 'region': {
                event.setData('province', '');
                event.setData('municipality', '');
                event.setData('barangay', '');

                event.setData('facility_code', '');

                break;
            }
            case 'province': {
                event.setData('municipality', '');
                event.setData('barangay', '');

                event.setData('facility_code', '');
                break;
            }
            case 'municipality': {
                event.setData('municipality', '');
                event.setData('barangay', '');
                break;
            }
            default: {
                event.setData(fieldName, value);
            }
        }
        console.log(fieldName, value);
        event.setData(fieldName, value);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onSubmit = (e: any) => {
        e.preventDefault();
        event.post('/create-event', {
            onSuccess: () => {
                toast.success('Success Create Event!');
            },
            onError: () => {
                toast.error('Failed to Create Event!');
            },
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

                            {/*  */}
                            <div className="grid grid-cols-2 gap-1">
                                <div className="w-full">
                                    <Label htmlFor="region">Region</Label>

                                    <select
                                        name="region"
                                        value={event.data.region}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'region',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option value="">Select Region</option>
                                        {regions.data?.map(
                                            (item: RegionsType) => (
                                                <option
                                                    key={
                                                        item.psgc_10_digit_code
                                                    }
                                                    value={
                                                        item.psgc_10_digit_code
                                                    }
                                                >
                                                    {item.name}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="w-full">
                                    <Label htmlFor="province">Province</Label>
                                    <select
                                        name="province"
                                        value={event.data.province}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'province',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Province</option>
                                        {provinces.data?.map(
                                            (item: ProvinceType) => (
                                                <option
                                                    key={item.id}
                                                    value={
                                                        item.psgc_10_digit_code
                                                    }
                                                >
                                                    {item.name}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="w-full">
                                    <Label htmlFor="municipality">
                                        Municipality
                                    </Label>
                                    <select
                                        name="municipality"
                                        value={event.data.municipality}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'municipality',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Municipality</option>
                                        {municipalities.data?.map(
                                            (item: MunicipalityType) => (
                                                <option
                                                    key={item.id}
                                                    value={
                                                        item.psgc_10_digit_code
                                                    }
                                                >
                                                    {item.name}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="w-full">
                                    <Label htmlFor="barangay">Barangay</Label>
                                    <select
                                        name="barangay"
                                        value={event.data.barangay}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'barangay',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Barangay</option>
                                        {barangays.data?.map(
                                            (item: BarangayType) => (
                                                <option
                                                    value={
                                                        item.psgc_10_digit_code
                                                    }
                                                    key={item.id}
                                                >
                                                    {item.name}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <select
                                        name="facility_code"
                                        value={event.data.facility_code}
                                        onChange={(
                                            e: ChangeEvent<HTMLSelectElement>,
                                        ) =>
                                            onChangeInput(
                                                'facility_code',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                                    >
                                        <option>Select Facility</option>
                                        {facilities.data?.map(
                                            (item: FacilityType) => (
                                                <option
                                                    value={item.code}
                                                    key={item.id}
                                                >
                                                    {item.facility_name}
                                                </option>
                                            ),
                                        )}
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
        </AppLayout>
    );
}
