import { useState, type ChangeEvent } from 'react';
import React from 'react';
import { Label } from '@/components/ui/label';
import { Card } from '../ui/card';
type TrainingFormsType = {
    event: {
        region?: string;
        province?: string;
        municipality?: string;
        barangay?: string;
        address: string;
        logo?: File | string | undefined;
    };
    regions: RegionsType[];
    provinces: ProvinceType[];
    municipalities: MunicipalityType[];
    barangays: BarangayType[];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChangeInput: (name: keyof EventType, value: any) => void;
};

const regularForms = ({
    event,
    regions,
    provinces,
    municipalities,
    barangays,

    onChangeInput,
}: TrainingFormsType) => {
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
            <div className="grid grid-cols-2 gap-1">
                <div className="w-full">
                    <Label htmlFor="region">Region</Label>

                    <select
                        name="region"
                        value={event.region}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                            onChangeInput('region', e.target.value)
                        }
                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                    >
                        <option value="">Select Region</option>
                        {regions.map((item: RegionsType) => (
                            <option
                                key={item.psgc_10_digit_code}
                                value={item.psgc_10_digit_code}
                            >
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="w-full">
                    <Label htmlFor="province">Province</Label>
                    <select
                        name="province"
                        value={event.province}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                            onChangeInput('province', e.target.value)
                        }
                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                    >
                        <option>Select Province</option>
                        {provinces.map((item: ProvinceType) => (
                            <option
                                key={item.id}
                                value={item.psgc_10_digit_code}
                            >
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="w-full">
                    <Label htmlFor="municipality">Municipality</Label>
                    <select
                        name="municipality"
                        value={event.municipality}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                            onChangeInput('municipality', e.target.value)
                        }
                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                    >
                        <option>Select Municipality</option>
                        {municipalities.map((item: MunicipalityType) => (
                            <option
                                key={item.id}
                                value={item.psgc_10_digit_code}
                            >
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="w-full">
                    <Label htmlFor="barangay">Barangay</Label>
                    <select
                        name="barangay"
                        value={event.barangay}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                            onChangeInput('barangay', e.target.value)
                        }
                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                    >
                        <option>Select Barangay</option>
                        {barangays.map((item: BarangayType) => (
                            <option
                                value={item.psgc_10_digit_code}
                                key={item.id}
                            >
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <input
                        name="address"
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput('address', e.target.value)
                        }
                        value={event.address}
                        placeholder="Block/Street/Address"
                        className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                    ></input>
                </div>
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
                        src={imagePreview ?? `/storage/${event.logo}`}
                        alt="Logo Preview"
                        className="mt-2 h-20 w-20 rounded border object-cover shadow-2xs"
                    />
                </div>
            </div>
        </Card>
    );
};

export default React.memo(regularForms);
