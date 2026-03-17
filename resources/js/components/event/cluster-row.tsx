import { Info, Trash } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { Label } from '@/components/ui/label';
import { usePSGC } from '@/hooks/queries/usePSGC';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { useFacilitiesStore } from '@/hooks/store/facilitiesStore';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import { Input } from '../ui/input';
import { AnimatePresence, motion } from 'motion/react';
import { Checkbox } from '../ui/checkbox';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { FieldGroup, FieldLabel } from '../ui/field';
import { Switch } from '../ui/switch';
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
    const [objectPreview, setObjectPreview] = useState<string>('');

    useEffect(() => {
        if (item.logo instanceof File) {
            const url = URL.createObjectURL(item.logo);
            setObjectPreview(url);

            return () => URL.revokeObjectURL(url);
        }

        if (typeof item.logo === 'string') {
            setObjectPreview(item.logo);
            return;
        }

        setObjectPreview('');
    }, [item.logo]);

    const handlePreviewImage = (
        e: ChangeEvent<HTMLInputElement>,
        index: number,
    ) => {
        if (!e.target.files) return;

        const tmp = e.target.files[0];

        handleCluster('logo', tmp, index);
    };

    const facilitiesInUsed = useFacilitiesStore(
        (state) => state.facilitiesInUsed,
    );
    const selectedFacilityIds = (item.facilities ?? []).map((f: any) =>
        typeof f === 'number' ? f : Number(f.id),
    );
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

                        <Select
                            name="region"
                            value={item.region || ''}
                            onValueChange={(value) =>
                                handleCluster('region', value, index)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Region" />
                            </SelectTrigger>
                            <SelectContent>
                                {(regions.data ?? []).map(
                                    (region: RegionsType) => (
                                        <SelectItem
                                            key={region.psgc_10_digit_code}
                                            value={region.psgc_10_digit_code}
                                        >
                                            {region.name}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="province">Province</Label>
                        <Select
                            name="province"
                            value={item.province || ''}
                            onValueChange={(value) =>
                                handleCluster('province', value, index)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Province" />
                            </SelectTrigger>
                            <SelectContent>
                                {(provinces.data ?? []).map(
                                    (province: ProvinceType) => (
                                        <SelectItem
                                            key={province.psgc_10_digit_code}
                                            value={province.psgc_10_digit_code}
                                        >
                                            {province.name}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="municipality">Municipality</Label>

                        <Select
                            name="municipality"
                            value={item.municipality || ''}
                            onValueChange={(value) =>
                                handleCluster('municipality', value, index)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Province" />
                            </SelectTrigger>
                            <SelectContent>
                                {(municipalities.data ?? []).map(
                                    (municipality: MunicipalityType) => (
                                        <SelectItem
                                            key={
                                                municipality.psgc_10_digit_code
                                            }
                                            value={
                                                municipality.psgc_10_digit_code
                                            }
                                        >
                                            {municipality.name}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="barangay">Barangay</Label>

                        <Select
                            name="barangay"
                            value={item.barangay || ''}
                            onValueChange={(value) =>
                                handleCluster('barangay', value, index)
                            }
                        >
                            <SelectTrigger className="mt-2 w-full">
                                <SelectValue placeholder="Select Barangay" />
                            </SelectTrigger>
                            <SelectContent>
                                {(barangays.data ?? []).map(
                                    (barangay: MunicipalityType) => (
                                        <SelectItem
                                            key={barangay.psgc_10_digit_code}
                                            value={barangay.psgc_10_digit_code}
                                        >
                                            {barangay.name}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="relative col-span-2">
                        <div className="my-2 flex flex-row items-center justify-between">
                            <Label htmlFor="barangay">
                                Facilities {'Multiple'}
                            </Label>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Info size="20"></Info>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="text-center">
                                        Facilities with registered partitipants
                                        will be automatically disabled
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                        </div>

                        <Button
                            type="button"
                            variant={'ghost'}
                            className="w-full border px-3 py-2 text-left"
                            onClick={() => setShown((prev) => !prev)}
                        >
                            {item.facilities?.length
                                ? `${item.facilities.length} Selected`
                                : 'Select Facility'}
                        </Button>

                        <AnimatePresence mode="wait">
                            {isShown && (
                                <motion.div
                                    key={'facilities-dropdown'}
                                    initial={{
                                        y: -7,
                                        opacity: 0.98,
                                    }}
                                    animate={{
                                        y: 0,
                                        opacity: 1,
                                    }}
                                    exit={{
                                        y: -7,
                                        opacity: 0,
                                    }}
                                >
                                    <Card className="absolute z-50 w-full">
                                        <CardContent>
                                            {(facilities.data ?? []).map(
                                                (facility: FacilityType) => {
                                                    return (
                                                        <div
                                                            className="my-1 flex flex-row"
                                                            key={facility.id}
                                                        >
                                                            <Checkbox
                                                                checked={selectedFacilityIds.includes(
                                                                    Number(
                                                                        facility.id,
                                                                    ),
                                                                )}
                                                                disabled={facilitiesInUsed.includes(
                                                                    facility.facility_name,
                                                                )}
                                                                onCheckedChange={() =>
                                                                    handleCluster(
                                                                        'facilities',
                                                                        Number(
                                                                            facility.id,
                                                                        ),
                                                                        index,
                                                                    )
                                                                }
                                                            />
                                                            <p className="ml-2">
                                                                {
                                                                    facility.facility_name
                                                                }
                                                            </p>
                                                        </div>
                                                    );
                                                },
                                            )}
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    <div className="col-span-2">
                        <Label htmlFor="address">Cluster Name</Label>
                        <Input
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
                        ></Input>
                    </div>
                    <FieldGroup className="mt-2 flex flex-row items-center gap-3">
                        <FieldLabel>Custom Signatory</FieldLabel>
                        <Switch
                            checked={!!item.require_signatory}
                            onCheckedChange={(e) => {
                                if (!e) {
                                    handleCluster('signatory', null, index);
                                    handleCluster('position', null, index);
                                }
                                handleCluster('require_signatory', e, index);
                            }}
                        />
                    </FieldGroup>
                    {item.require_signatory && (
                        <>
                            <div className="col-span-2">
                                <Label htmlFor="address">Signatory</Label>
                                <Input
                                    name="address"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        handleCluster(
                                            'signatory',
                                            e.target.value,
                                            index,
                                        )
                                    }
                                    value={item.signatory ? item.signatory : ''}
                                    placeholder=""
                                    required
                                ></Input>
                            </div>
                            <div className="col-span-2">
                                <Label htmlFor="address">Position</Label>
                                <Input
                                    name="address"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        handleCluster(
                                            'position',
                                            e.target.value,
                                            index,
                                        )
                                    }
                                    value={item.position ? item.position : ''}
                                    placeholder=""
                                    required
                                ></Input>
                            </div>
                        </>
                    )}

                    <div className="row mt-1 flex w-full gap-10">
                        <div className="flex flex-col">
                            <Label htmlFor="logo">Municipality Logo</Label>
                            <Input
                                type="file"
                                accept="image/*"
                                id="logo"
                                name="logo"
                                onChange={(
                                    e: ChangeEvent<HTMLInputElement>,
                                ) => {
                                    if (e.target.files && e.target.files[0])
                                        handlePreviewImage(e, index);
                                }}
                                placeholder="Hon. (Name of the Municipal Head)"
                            />
                        </div>

                        {objectPreview && (
                            <img
                                src={objectPreview}
                                alt="Logo Preview"
                                className="mt-2 h-20 w-20 rounded border object-cover shadow-2xs"
                            />
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default ClusterRow;
