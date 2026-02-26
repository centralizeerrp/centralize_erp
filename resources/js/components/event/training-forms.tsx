import { useState, type ChangeEvent } from 'react';
import React from 'react';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '../ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import { Input } from '@/components/ui/input';

type TrainingFormsType = {
    event: {
        region?: string;
        province?: string;
        municipality?: string;
        barangay?: string;
        facility_code?: string;
        address: string;
        logo: File | null | string;
    };
    regions: RegionsType[];
    provinces: ProvinceType[];
    municipalities: MunicipalityType[];
    barangays: BarangayType[];
    facilities: FacilityType[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChangeInput: (name: keyof EventType, value: any) => void;
};

const TrainingForms = ({
    event,
    regions,
    provinces,
    municipalities,
    barangays,
    facilities,
    onChangeInput,
}: TrainingFormsType) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [imagePreview, setImagePreview] = useState<any>();

    const handlePreviewImage = (e: ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;

        const tmp = e.target.files[0];
        const preview = URL.createObjectURL(tmp);
        setImagePreview(preview);

        onChangeInput('logo', tmp);
    };

    return (
        <Card>
            <CardContent>
                <div className="grid grid-cols-2 gap-2">
                    {/* Region */}
                    <div className="w-full">
                        <Label htmlFor="region">Region</Label>
                        <Select
                            value={event.region || ''}
                            onValueChange={(value) =>
                                onChangeInput('region', value)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Region" />
                            </SelectTrigger>
                            <SelectContent>
                                {regions.map((item: RegionsType) => (
                                    <SelectItem
                                        key={item.psgc_10_digit_code}
                                        value={item.psgc_10_digit_code}
                                    >
                                        {item.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Province */}
                    <div className="w-full">
                        <Label htmlFor="province">Province</Label>
                        <Select
                            value={event.province || ''}
                            onValueChange={(value) =>
                                onChangeInput('province', value)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Province" />
                            </SelectTrigger>
                            <SelectContent>
                                {provinces.map((item: ProvinceType) => (
                                    <SelectItem
                                        key={item.id}
                                        value={item.psgc_10_digit_code}
                                    >
                                        {item.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Municipality */}
                    <div className="w-full">
                        <Label htmlFor="municipality">Municipality</Label>
                        <Select
                            value={event.municipality || ''}
                            onValueChange={(value) =>
                                onChangeInput('municipality', value)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Municipality" />
                            </SelectTrigger>
                            <SelectContent>
                                {municipalities.map(
                                    (item: MunicipalityType) => (
                                        <SelectItem
                                            key={item.id}
                                            value={item.psgc_10_digit_code}
                                        >
                                            {item.name}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Barangay */}
                    <div className="w-full">
                        <Label htmlFor="barangay">Barangay</Label>
                        <Select
                            value={event.barangay || ''}
                            onValueChange={(value) =>
                                onChangeInput('barangay', value)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Barangay" />
                            </SelectTrigger>
                            <SelectContent>
                                {barangays.map((item: BarangayType) => (
                                    <SelectItem
                                        key={item.id}
                                        value={item.psgc_10_digit_code}
                                    >
                                        {item.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Facility */}
                    <div className="col-span-2">
                        <Select
                            value={event.facility_code || ''}
                            onValueChange={(value) =>
                                onChangeInput('facility_code', value)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Facility" />
                            </SelectTrigger>
                            <SelectContent>
                                {facilities.map((item: FacilityType) => (
                                    <SelectItem key={item.id} value={item.code}>
                                        {item.facility_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Address */}
                    <div className="col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Input
                            id="address"
                            name="address"
                            value={event.address || ''}
                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                onChangeInput('address', e.target.value)
                            }
                            placeholder="Block/Street/Address"
                            className="mt-2 w-full"
                        />
                    </div>

                    {/* Municipality Logo */}
                    <div className="flex flex-col">
                        <Label htmlFor="logo">Municipality Logo</Label>
                        <input
                            type="file"
                            accept="image/*"
                            id="logo"
                            name="logo"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                if (e.target.files && e.target.files[0])
                                    handlePreviewImage(e);
                            }}
                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                            placeholder="Hon. (Name of the Municipal Head)"
                        />

                        <img
                            src={imagePreview ?? `${event.logo}`}
                            alt="Logo Preview"
                            className="mt-2 h-20 w-20 rounded border object-cover shadow-2xs"
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default React.memo(TrainingForms);
