import { Plus } from 'lucide-react';
import { type ChangeEvent } from 'react';

import { Button } from '@/components/ui/button';

import { Label } from '@/components/ui/label';

import ClusterRow from './cluster-row';

type ClusterFormType = {
    clusterAddress: {
        region?: string;
        province?: string;
        municipality?: string;
        barangay?: string;
        address: string;
        id?: string;
    };
    clusters: ClusterType[] | undefined;
    handleCluster: (
        name: keyof ClusterType | 'addNew' | 'delete',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        value: any,
        index?: number,
    ) => void;

    regions: RegionsType[];
    provinces: ProvinceType[];
    municipalities: MunicipalityType[];
    barangays: BarangayType[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChangeInput: (name: keyof EventType, value: any) => void;
};
export const ClusterForms = ({
    clusters,
    clusterAddress,
    handleCluster,
    regions,
    provinces,
    municipalities,
    barangays,
    onChangeInput,
}: ClusterFormType) => {
    return (
        <>
            {clusters?.map((item, index: number) => {
                console.log(typeof item.id);
                return (
                    <ClusterRow
                        key={index}
                        item={item}
                        handleCluster={handleCluster}
                        index={index}
                    ></ClusterRow>
                );
            })}
            <Button type="button" onClick={() => handleCluster('addNew', null)}>
                <Plus></Plus>
            </Button>
            <div>
                <Label>Event Address</Label>
                <div className="grid grid-cols-2 gap-1">
                    <div className="w-full">
                        <Label htmlFor="region">Region</Label>
                        <select
                            name="region"
                            value={clusterAddress.region}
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
                            value={clusterAddress.province}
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
                            value={clusterAddress.municipality}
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
                            value={clusterAddress.barangay}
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
                            value={clusterAddress.address}
                            placeholder="Block/Street/Address"
                            className="mt-2 w-full rounded border px-2 py-2 shadow-2xs"
                        ></input>
                    </div>
                </div>
            </div>
        </>
    );
};
