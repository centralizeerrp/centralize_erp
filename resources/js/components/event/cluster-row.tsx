import { Cross, Info, Trash, X } from 'lucide-react';
import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
} from 'react';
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
import { Badge } from '../ui/badge';

type ClusterRowType = {
    item: ClusterType;
    handleCluster: (
        name: keyof ClusterType | 'addNew' | 'delete',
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
    const [objectPreview, setObjectPreview] = useState<string>('');

    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const facilitiesWrapperRef = useRef<HTMLDivElement | null>(null);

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

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;

            if (
                facilitiesWrapperRef.current &&
                !facilitiesWrapperRef.current.contains(target)
            ) {
                setShown(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setShown(false);
            }
        };

        if (isShown) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isShown]);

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

    const selectedFacilityIds = useMemo(
        () =>
            new Set(
                (item.facilities ?? []).map((f: any) =>
                    typeof f === 'number' ? f : Number(f.id),
                ),
            ),
        [item.facilities],
    );

    return (
        <Card className="my-2 overflow-visible">
            <CardContent className="space-y-6">
                <div className="flex items-start justify-between border-b pb-4">
                    <h2 className="text-base font-semibold">
                        Cluster {index + 1}
                    </h2>

                    <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => handleCluster('delete', null, index)}
                    >
                        <Trash className="h-4 w-4" />
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor={`region-${index}`}>Region</Label>
                        <Select
                            name="region"
                            value={item.region || ''}
                            onValueChange={(value) =>
                                handleCluster('region', value, index)
                            }
                        >
                            <SelectTrigger
                                id={`region-${index}`}
                                className="w-full"
                            >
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

                    <div className="space-y-2">
                        <Label htmlFor={`province-${index}`}>Province</Label>
                        <Select
                            name="province"
                            value={item.province || ''}
                            onValueChange={(value) =>
                                handleCluster('province', value, index)
                            }
                        >
                            <SelectTrigger
                                id={`province-${index}`}
                                className="w-full"
                            >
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

                    <div className="space-y-2">
                        <Label htmlFor={`municipality-${index}`}>
                            Municipality {item.id}
                        </Label>
                        <Select
                            name="municipality"
                            value={item.municipality || ''}
                            onValueChange={(value) =>
                                handleCluster('municipality', value, index)
                            }
                        >
                            <SelectTrigger
                                id={`municipality-${index}`}
                                className="w-full"
                            >
                                <SelectValue placeholder="Select Municipality" />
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

                    <div className="space-y-2">
                        <Label htmlFor={`barangay-${index}`}>Barangay</Label>
                        <Select
                            name="barangay"
                            value={item.barangay || ''}
                            onValueChange={(value) =>
                                handleCluster('barangay', value, index)
                            }
                        >
                            <SelectTrigger
                                id={`barangay-${index}`}
                                className="w-full"
                            >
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

                    <div
                        ref={facilitiesWrapperRef}
                        className="relative col-span-1 space-y-3 md:col-span-2"
                    >
                        <div className="flex items-center justify-between">
                            <Label>Facilities</Label>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button
                                        type="button"
                                        className="text-muted-foreground transition hover:text-foreground"
                                    >
                                        <Info size={16} />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="max-w-xs text-center text-xs">
                                        Facilities with registered participants
                                        are automatically disabled.
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(facilities.data ?? [])
                                .filter((facility: FacilityType) =>
                                    selectedFacilityIds.has(
                                        Number(facility.id),
                                    ),
                                )
                                .map((facility: FacilityType) => (
                                    <Badge
                                        title={facility.facility_name}
                                        key={facility.id}
                                        variant="secondary"
                                        className="inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
                                    >
                                        <span className="max-w-45 truncate">
                                            {facility.facility_name}
                                        </span>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            type="button"
                                            className="inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition hover:bg-background/80 hover:text-foreground"
                                            onClick={() =>
                                                handleCluster(
                                                    'facilities',
                                                    Number(facility.id),
                                                    index,
                                                )
                                            }
                                        >
                                            <X></X>
                                        </Button>
                                    </Badge>
                                ))}
                        </div>

                        <button
                            ref={triggerRef}
                            type="button"
                            onClick={() => setShown((prev) => !prev)}
                            className="flex w-full items-center justify-between rounded-xl border bg-background px-4 py-3.5 text-left transition hover:bg-accent/30"
                        >
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">
                                    {item.facilities?.length
                                        ? `${item.facilities.length} selected`
                                        : 'Select facilities'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Choose one or more facilities for this
                                    cluster
                                </span>
                            </div>

                            <span className="text-xs text-muted-foreground">
                                {isShown ? 'Close' : 'Open'}
                            </span>
                        </button>

                        <AnimatePresence>
                            {isShown && (
                                <motion.div
                                    ref={dropdownRef}
                                    key="facilities-dropdown"
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.18 }}
                                    className="absolute z-50 mt-2 w-full"
                                >
                                    <Card className="overflow-hidden rounded-xl border shadow-lg">
                                        <CardContent className="p-0">
                                            <div className="border-b px-4 py-4">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-semibold">
                                                            Select Facilities
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Checked facilities
                                                            will be included in
                                                            this cluster.
                                                        </p>
                                                    </div>

                                                    {!!item.facilities
                                                        ?.length && (
                                                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                                                            {
                                                                item.facilities
                                                                    .length
                                                            }{' '}
                                                            selected
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="max-h-72 space-y-2 overflow-y-auto p-4">
                                                {(facilities.data ?? [])
                                                    .length > 0 ? (
                                                    (facilities.data ?? []).map(
                                                        (
                                                            facility: FacilityType,
                                                        ) => {
                                                            const isSelected =
                                                                selectedFacilityIds.has(
                                                                    Number(
                                                                        facility.id,
                                                                    ),
                                                                );

                                                            const isDisabled =
                                                                facilitiesInUsed.includes(
                                                                    facility.facility_name,
                                                                );

                                                            return (
                                                                <label
                                                                    key={
                                                                        facility.id
                                                                    }
                                                                    className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                                                                        isDisabled
                                                                            ? 'cursor-not-allowed opacity-50'
                                                                            : 'cursor-pointer hover:bg-accent/30'
                                                                    } ${
                                                                        isSelected
                                                                            ? 'border-primary/40 bg-accent/20'
                                                                            : ''
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={
                                                                            isSelected
                                                                        }
                                                                        disabled={
                                                                            isDisabled
                                                                        }
                                                                        onCheckedChange={() =>
                                                                            handleCluster(
                                                                                'facilities',
                                                                                Number(
                                                                                    facility.id,
                                                                                ),
                                                                                index,
                                                                            )
                                                                        }
                                                                        className="mt-0.5"
                                                                    />

                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="text-sm font-medium">
                                                                            {
                                                                                facility.facility_name
                                                                            }
                                                                        </p>
                                                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                                                            {isDisabled
                                                                                ? 'Unavailable because it already has registered participants'
                                                                                : isSelected
                                                                                  ? 'Selected'
                                                                                  : 'Available'}
                                                                        </p>
                                                                    </div>
                                                                </label>
                                                            );
                                                        },
                                                    )
                                                ) : (
                                                    <div className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
                                                        No facilities available
                                                        for this selected area.
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between border-t px-4 py-4">
                                                <p className="text-xs text-muted-foreground">
                                                    {item.facilities?.length ??
                                                        0}{' '}
                                                    selected
                                                </p>

                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        setShown(false)
                                                    }
                                                >
                                                    Done
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="col-span-1 space-y-2 md:col-span-2">
                        <Label htmlFor={`cluster-name-${index}`}>
                            Cluster Name
                        </Label>
                        <Input
                            id={`cluster-name-${index}`}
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
                        />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                        <FieldGroup className="flex flex-row rounded-xl border p-4">
                            <div className="space-y-1">
                                <FieldLabel>Custom Signatory</FieldLabel>
                                <p className="text-xs text-muted-foreground">
                                    Enable this if the cluster needs its own
                                    signatory and position.
                                </p>
                                <Switch
                                    checked={!!item.require_signatory}
                                    onCheckedChange={(checked) => {
                                        if (!checked) {
                                            handleCluster(
                                                'signatory',
                                                null,
                                                index,
                                            );
                                            handleCluster(
                                                'position',
                                                null,
                                                index,
                                            );
                                        }
                                        handleCluster(
                                            'require_signatory',
                                            checked,
                                            index,
                                        );
                                    }}
                                />
                            </div>
                        </FieldGroup>
                    </div>

                    {!!item.require_signatory && (
                        <>
                            <div className="col-span-1 space-y-2 md:col-span-2">
                                <Label htmlFor={`signatory-${index}`}>
                                    Signatory
                                </Label>
                                <Input
                                    id={`signatory-${index}`}
                                    name="signatory"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        handleCluster(
                                            'signatory',
                                            e.target.value,
                                            index,
                                        )
                                    }
                                    value={item.signatory ?? ''}
                                    placeholder="Enter signatory name"
                                    required
                                />
                            </div>

                            <div className="col-span-1 space-y-2 md:col-span-2">
                                <Label htmlFor={`position-${index}`}>
                                    Position
                                </Label>
                                <Input
                                    id={`position-${index}`}
                                    name="position"
                                    onChange={(
                                        e: ChangeEvent<HTMLInputElement>,
                                    ) =>
                                        handleCluster(
                                            'position',
                                            e.target.value,
                                            index,
                                        )
                                    }
                                    value={item.position ?? ''}
                                    placeholder="Enter signatory position"
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div className="col-span-1 space-y-3 md:col-span-2">
                        <div className="space-y-2">
                            <Label htmlFor={`logo-${index}`}>
                                Municipality Logo
                            </Label>
                            <Input
                                type="file"
                                accept="image/*"
                                id={`logo-${index}`}
                                name="logo"
                                onChange={(
                                    e: ChangeEvent<HTMLInputElement>,
                                ) => {
                                    if (e.target.files && e.target.files[0]) {
                                        handlePreviewImage(e, index);
                                    }
                                }}
                            />
                        </div>

                        {objectPreview && (
                            <div className="flex items-center gap-3 rounded-xl border p-3">
                                <img
                                    src={objectPreview}
                                    alt="Logo Preview"
                                    className="h-20 w-20 rounded-lg border object-cover"
                                />
                                <div className="space-y-1">
                                    <p className="text-sm font-medium">
                                        Logo preview
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        This image will be used as the cluster
                                        logo.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default React.memo(ClusterRow);
