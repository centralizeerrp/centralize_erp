import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Label } from '@radix-ui/react-label';
import { ChangeEvent, Dispatch, SetStateAction } from 'react';
import { Card, CardContent } from '../ui/card';

import { renderOptions } from './render-options';
import { eventType } from '@/constants/constant';

type CreateEventsType = {
    isCreateModalShown: boolean;
    toggleCreateModal: Dispatch<SetStateAction<boolean>>;
    onSubmit: (e: any) => void;
    event: any;
    onChangeInput: (fieldName: keyof EventType, value: any) => void;
    regions: RegionsType[];
    provinces: ProvinceType[];
    municipalities: MunicipalityType[];
    barangays: BarangayType[];
    facilities: FacilityType[];
    handleCluster: (
        fieldName: keyof ClusterType | 'addNew' | 'delete',
        value?: any,
        index?: number,
    ) => void;
    clusters?: any;
    eventAction: 'Updating' | 'Creating';
};

export const CreateEvents = ({
    regions,
    provinces,
    municipalities,
    barangays,
    facilities,
    isCreateModalShown,
    toggleCreateModal,
    onSubmit,
    event,
    onChangeInput,
    handleCluster,
    clusters,
    eventAction,
}: CreateEventsType) => {
    return (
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
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        value={event.name}
                                        onChange={(
                                            e: ChangeEvent<HTMLInputElement>,
                                        ) => {
                                            onChangeInput(
                                                'name',
                                                e.target.value,
                                            );
                                        }}
                                        id="name"
                                        name="name"
                                        required
                                        placeholder="Event Name"
                                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <Label htmlFor="start_at">Start Date</Label>
                                    <Input
                                        value={event.start_at}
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
                                    <Label htmlFor="end_date">End Date</Label>
                                    <Input
                                        value={event.end_at}
                                        type="date"
                                        id="end_at"
                                        name="end_at"
                                        disabled={!event.start_at}
                                        onChange={(
                                            e: ChangeEvent<HTMLInputElement>,
                                        ) =>
                                            onChangeInput(
                                                'end_at',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        min={event.start_at || ''}
                                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <Label htmlFor="type">Type</Label>
                                    <Select
                                        value={event.type}
                                        onValueChange={(value) =>
                                            onChangeInput('type', value)
                                        }
                                        required
                                        disabled={eventAction === 'Updating'}
                                    >
                                        <SelectTrigger
                                            className={`mt-2 rounded border px-2 py-2 text-left ${eventAction === 'Updating' ? 'cursor-not-allowed' : ''}`}
                                        >
                                            <SelectValue placeholder="Select Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {eventType.map((type: string) => (
                                                <SelectItem
                                                    key={type}
                                                    value={type}
                                                >
                                                    {type}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Conditional Rendering, Training, Cluster Assembly, Workshop, Meeting   */}
                        {renderOptions({
                            toRender: event.type,
                            event: event,
                            regions: regions ?? [],
                            provinces: provinces ?? [],
                            municipalities: municipalities ?? [],
                            barangays: barangays ?? [],
                            facilities: facilities ?? [],
                            clusters: clusters,
                            handleCluster: handleCluster,
                            onChangeInput: onChangeInput,
                        }) ?? (
                            <Card>
                                <CardContent>
                                    <p>No event type selected.</p>
                                </CardContent>
                            </Card>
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
                                        value={event.leader}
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
                                        value={event.position}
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
                        <Button type="submit">
                            {eventAction === 'Updating'
                                ? 'Update Event'
                                : 'Create Event'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
