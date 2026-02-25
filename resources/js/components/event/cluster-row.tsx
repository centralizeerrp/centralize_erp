import { Trash } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { Label } from '@/components/ui/label';
import { usePSGC } from '@/hooks/queries/usePSGC';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

type ClusterRowType = {
    item: ClusterType;
    handleCluster: (
        name: keyof ClusterType | 'addNew' | 'delete',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        value: any,
        index?: number,
    ) => void;
    index: number;
};

const ClusterRow = ({ item, handleCluster, index }: ClusterRowType) => {
    const { regions, provinces, municipalities, barangays, facilities } =
        usePSGC({
            region: item.region,
            province: item.province,
            municipality: item.municipality,
            barangay: item.barangay,
        });
    const [isShown, setShown] = useState<boolean>(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [imagePreview, setImagePreview] = useState<any>();

    const handlePreviewImage = (
        e: ChangeEvent<HTMLInputElement>,
        index: number,
    ) => {
        if (!e.target.files) return;

        const tmp = e.target.files[0];
        const preview = URL.createObjectURL(tmp);
        setImagePreview(preview);

        handleCluster('logo', tmp, index);
    };

    useEffect(() => {
        if (!item.facilities) return;

        console.log(item.facilities);
    }, []);

    return (
        <Card>
            <CardContent>
                <div className="flex flex-row justify-between">
                    <h1>Cluster: {index + 1}</h1>
                    <Button
                        type="button"
                        onClick={() => handleCluster('delete', null, index)}
                    >
                        <Trash></Trash>
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-1">
                    <div className="w-full">
                        <Label htmlFor="region">Region</Label>
                        <select
                            name="region"
                            value={item.region}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                                handleCluster('region', e.target.value, index)
                            }
                            className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                        >
                            <option value="">Select Region</option>
                            {(regions.data ?? []).map((region: RegionsType) => (
                                <option
                                    key={region.psgc_10_digit_code}
                                    value={region.psgc_10_digit_code}
                                >
                                    {region.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="province">Province</Label>
                        <select
                            name="province"
                            value={item.province}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                                handleCluster('province', e.target.value, index)
                            }
                            className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                        >
                            <option>Select Province</option>
                            {(provinces.data ?? []).map(
                                (province: ProvinceType) => (
                                    <option
                                        key={province.id}
                                        value={province.psgc_10_digit_code}
                                    >
                                        {province.name}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="municipality">Municipality</Label>
                        <select
                            name="municipality"
                            value={item.municipality}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                                handleCluster(
                                    'municipality',
                                    e.target.value,
                                    index,
                                )
                            }
                            className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                        >
                            <option>Select Municipality</option>
                            {(municipalities.data ?? []).map(
                                (municipality: MunicipalityType) => (
                                    <option
                                        key={municipality.id}
                                        value={municipality.psgc_10_digit_code}
                                    >
                                        {municipality.name}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="barangay">Barangay</Label>
                        <select
                            name="barangay"
                            value={item.barangay}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                                handleCluster('barangay', e.target.value, index)
                            }
                            className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                        >
                            <option>Select Barangay</option>
                            {(barangays.data ?? []).map(
                                (item: BarangayType) => (
                                    <option
                                        value={item.psgc_10_digit_code}
                                        key={item.id}
                                    >
                                        {item.name}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                    <div className="relative col-span-2">
                        <Label htmlFor="barangay">
                            Facilities {'Multiple'}
                        </Label>

                        <button
                            type="button"
                            className="mt-1 w-full border px-3 py-2 text-left"
                            onClick={() => setShown((prev) => !prev)}
                        >
                            {item.facilities?.length
                                ? `${item.facilities.length} Selected`
                                : 'Select Facility'}
                        </button>
                        <div className="absolute max-h-55 w-full overflow-y-scroll border bg-white px-5">
                            {isShown &&
                                (facilities.data ?? []).map(
                                    (facility: FacilityType) => {
                                        const selectedFacilityIds = (
                                            item.facilities ?? []
                                        )
                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                            .map((f: any) =>
                                                typeof f === 'number'
                                                    ? f
                                                    : Number(f.id),
                                            );
                                        return (
                                            <div className="my-1 flex flex-row">
                                                <input
                                                    value={Number(facility.id)}
                                                    key={facility.id}
                                                    name="facilities"
                                                    checked={selectedFacilityIds.includes(
                                                        Number(facility.id),
                                                    )}
                                                    type="checkbox"
                                                    onChange={(
                                                        e: ChangeEvent<HTMLInputElement>,
                                                    ) =>
                                                        handleCluster(
                                                            'facilities',
                                                            Number(
                                                                e.target.value,
                                                            ),
                                                            index,
                                                        )
                                                    }
                                                />
                                                <p className="ml-2">
                                                    {facility.facility_name}
                                                </p>
                                            </div>
                                        );
                                    },
                                )}
                        </div>
                    </div>
                    <div className="col-span-2">
                        <Label htmlFor="address">Cluster Name</Label>
                        <input
                            name="cluster_name"
                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                handleCluster(
                                    'cluster_name',
                                    e.target.value,
                                    index,
                                )
                            }
                            value={item.cluster_name}
                            placeholder="Ex. Region I Cluster"
                            className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                        ></input>
                    </div>
                    <div className="col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <input
                            name="address"
                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                handleCluster('address', e.target.value, index)
                            }
                            value={item.address}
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
                                    handlePreviewImage(e, index);
                            }}
                            className="mt-2 rounded border px-2 py-2 shadow-2xs"
                            placeholder="Hon. (Name of the Municipal Head)"
                        />

                        <img
                            src={imagePreview ?? `/storage/${item.logo}`}
                            alt="Logo Preview"
                            className="mt-2 h-20 w-20 rounded border object-cover shadow-2xs"
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default ClusterRow;
