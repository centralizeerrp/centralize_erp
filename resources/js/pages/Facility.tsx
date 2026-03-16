import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    Pencil,
    Trash,
    Building2,
    MapPin,
    Plus,
    ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { usePSGC } from '@/hooks/queries/usePSGC';
import { TablePagination } from '@/components/reusable/table-pagination';
import { Label } from '@/components/ui/label';

const isWahCodeValid = (code: any) => {
    return /^WAH\d{15}$/.test(code);
};

// Simple local badge (since you don't have a Badge component)
const MiniBadge = ({ children }: { children: React.ReactNode }) => (
    <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
        {children}
    </span>
);

const Facility = ({ facilities }: any) => {
    const [region, setRegion] = React.useState<string>('');
    const [province, setProvince] = React.useState<string>('');
    const [municipality, setMunicipality] = React.useState<string>('');
    const [barangay, setBarangay] = React.useState<string>('');

    const { regions, provinces, municipalities, barangays } = usePSGC({
        region: region,
        province: province,
        municipality: municipality,
        barangay: barangay,
    });

    const { data, setData, post, patch, processing, errors, reset } = useForm({
        id: null as number | null,
        facility_name: '',
        wah_code: '',
        short_code: '',
        region_code: '',
        province_code: '',
        municipality_code: '',
        barangay_code: '',
    });

    const [open, setOpen] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this facility?')) {
            router.delete(`/delete-facility/${id}`, {
                onError: (errors) => {
                    if (errors.delete) toast.error(errors.delete);
                    else toast.error('An unexpected error occurred.');
                },
                onSuccess: () => {
                    toast.success('Facility deleted successfully!');
                },
            });
        }
    };

    const handleEdit = (facility: any) => {
        setRegion(facility.region_code);
        setProvince(facility.province_code);
        setMunicipality(facility.municipality_code);
        setBarangay(facility.barangay_code);

        setData({
            id: facility.id,
            facility_name: facility.facility_name,
            wah_code: facility.code,
            short_code: facility.short_code,
            region_code: facility.region_code,
            province_code: facility.province_code,
            municipality_code: facility.municipality_code,
            barangay_code: facility.barangay_code,
        });

        setOpenEdit(true);
    };

    function submitForm(e: React.FormEvent) {
        e.preventDefault();

        if (!isWahCodeValid(data.wah_code)) {
            toast.error(
                "Invalid WAH Code. Must start with 'WAH' followed by 15 digits.",
            );
            return;
        }

        post('/create-facility', {
            onSuccess: () => {
                toast.success('Facility created successfully!');
                reset();
                setRegion('');
                setProvince('');
                setMunicipality('');
                setBarangay('');
                setOpen(false);
            },
            onError: () => toast.error('Please fix the errors in the form.'),
        });
    }

    function updateForm(e: React.FormEvent) {
        e.preventDefault();

        if (!isWahCodeValid(data.wah_code)) {
            toast.error(
                "Invalid WAH Code. Must start with 'WAH' followed by 15 digits.",
            );
            return;
        }

        patch(`/update-facility/${data.id}`, {
            onSuccess: () => {
                toast.success('Facility updated successfully!');
                reset();
                setRegion('');
                setProvince('');
                setMunicipality('');
                setBarangay('');
                setOpenEdit(false);
            },
            onError: () => toast.error('Failed to update facility.'),
        });
    }

    return (
        <AppLayout>
            <Head title="Facility Management" />

            <div className="flex flex-col gap-6 p-6 md:p-12">
                {/* Header */}
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <CardHeader className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Building2 className="h-6 w-6 text-primary" />
                            <Label className="text-2xl font-black md:text-3xl">
                                Facility Management
                            </Label>
                        </div>
                        <CardDescription className="">
                            Manage private facilities and their PSGC address
                            details.
                        </CardDescription>
                    </CardHeader>

                    <Button
                        onClick={() => setOpen(true)}
                        size="lg"
                        className="gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Facility
                    </Button>
                </div>

                {/* CREATE FACILITY */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-h-[85vh] overflow-hidden sm:max-w-2xl">
                        <div className="flex max-h-[85vh] flex-col pb-10">
                            <DialogHeader className="shrink-0">
                                <DialogTitle className="flex items-center gap-2">
                                    <Plus className="h-4 w-4 text-primary" />
                                    Add Private Facility
                                </DialogTitle>
                                <DialogDescription>
                                    Add a private facility to the database.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
                                <form
                                    onSubmit={submitForm}
                                    className="flex flex-col gap-5"
                                >
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-base">
                                                Facility Details
                                            </CardTitle>
                                            <CardDescription>
                                                Basic facility identifiers.
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {errors.facility_name && (
                                                <div className="text-sm text-destructive">
                                                    {errors.facility_name}
                                                </div>
                                            )}

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Facility Name
                                                </label>
                                                <Input
                                                    required
                                                    type="text"
                                                    placeholder="Facility Name"
                                                    name="facility_name"
                                                    id="facility_name"
                                                    value={data.facility_name}
                                                    onChange={(e) =>
                                                        setData(
                                                            'facility_name',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                                    <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                                                    18 Digit WAH Code
                                                </label>
                                                <Input
                                                    required
                                                    id="wah_code"
                                                    type="text"
                                                    maxLength={18}
                                                    placeholder="WAHxxxxxxxxxxxxxxx"
                                                    name="wah_code"
                                                    value={data.wah_code}
                                                    onChange={(e) =>
                                                        setData(
                                                            'wah_code',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                {data.wah_code.length > 0 &&
                                                    data.wah_code.length <
                                                        18 && (
                                                        <span className="text-xs text-amber-500 italic">
                                                            Must be exactly 18
                                                            characters (Current:{' '}
                                                            {
                                                                data.wah_code
                                                                    .length
                                                            }
                                                            )
                                                        </span>
                                                    )}
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    WAH Short Code
                                                </label>
                                                <Input
                                                    required
                                                    maxLength={5}
                                                    id="short_code"
                                                    type="text"
                                                    placeholder="Wxxx1"
                                                    name="short_code"
                                                    value={data.short_code}
                                                    onChange={(e) =>
                                                        setData(
                                                            'short_code',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="flex items-center gap-2 text-base">
                                                <MapPin className="h-4 w-4 text-primary" />
                                                Address (PSGC)
                                            </CardTitle>
                                            <CardDescription>
                                                Select the official PSGC
                                                location fields.
                                            </CardDescription>
                                        </CardHeader>

                                        <CardContent className="space-y-3">
                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Region
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="region"
                                                    onChange={(e) => {
                                                        setRegion(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'region_code',
                                                            e.target.value,
                                                        );
                                                        setProvince('');
                                                        setMunicipality('');
                                                        setBarangay('');
                                                    }}
                                                    defaultValue=""
                                                >
                                                    <option value="" disabled>
                                                        Select Region
                                                    </option>
                                                    {regions?.data?.map(
                                                        (r: any) => (
                                                            <option
                                                                key={
                                                                    r.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    r.psgc_10_digit_code
                                                                }
                                                            >
                                                                {r.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Province
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="province"
                                                    onChange={(e) => {
                                                        setProvince(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'province_code',
                                                            e.target.value,
                                                        );
                                                        setMunicipality('');
                                                        setBarangay('');
                                                    }}
                                                    defaultValue=""
                                                >
                                                    <option value="" disabled>
                                                        Select Province
                                                    </option>
                                                    {provinces?.data?.map(
                                                        (p: any) => (
                                                            <option
                                                                key={
                                                                    p.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    p.psgc_10_digit_code
                                                                }
                                                            >
                                                                {p.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Municipality
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="municipality"
                                                    onChange={(e) => {
                                                        setMunicipality(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'municipality_code',
                                                            e.target.value,
                                                        );
                                                        setBarangay('');
                                                    }}
                                                    defaultValue=""
                                                >
                                                    <option value="" disabled>
                                                        Select Municipality
                                                    </option>
                                                    {municipalities?.data?.map(
                                                        (m: any) => (
                                                            <option
                                                                key={
                                                                    m.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    m.psgc_10_digit_code
                                                                }
                                                            >
                                                                {m.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Barangay
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="barangay"
                                                    onChange={(e) => {
                                                        setBarangay(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'barangay_code',
                                                            e.target.value,
                                                        );
                                                    }}
                                                    defaultValue=""
                                                >
                                                    <option value="" disabled>
                                                        Select Barangay
                                                    </option>
                                                    {barangays?.data?.map(
                                                        (b: any) => (
                                                            <option
                                                                key={
                                                                    b.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    b.psgc_10_digit_code
                                                                }
                                                            >
                                                                {b.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setOpen(false)}
                                            disabled={processing}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="gap-2"
                                        >
                                            {processing
                                                ? 'Submitting...'
                                                : 'Submit'}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* EDIT FACILITY */}
                <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                    <DialogContent className="max-h-[85vh] overflow-hidden sm:max-w-2xl">
                        <div className="flex max-h-[85vh] flex-col pb-10">
                            <DialogHeader className="shrink-0">
                                <DialogTitle className="flex items-center gap-2">
                                    <Pencil className="h-4 w-4 text-primary" />
                                    Edit Private Facility
                                </DialogTitle>
                                <DialogDescription>
                                    Update facility details.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
                                <form
                                    onSubmit={updateForm}
                                    className="flex flex-col gap-5"
                                >
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-base">
                                                Facility Details
                                            </CardTitle>
                                            <CardDescription>
                                                Update facility identifiers.
                                            </CardDescription>
                                        </CardHeader>

                                        <CardContent className="space-y-3">
                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Facility Name
                                                </label>
                                                <Input
                                                    required
                                                    type="text"
                                                    value={data.facility_name}
                                                    onChange={(e) =>
                                                        setData(
                                                            'facility_name',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    18 Digit WAH Code
                                                </label>
                                                <Input
                                                    required
                                                    value={data.wah_code}
                                                    onChange={(e) =>
                                                        setData(
                                                            'wah_code',
                                                            e.target.value,
                                                        )
                                                    }
                                                    maxLength={18}
                                                />
                                                {data.wah_code.length > 0 &&
                                                    data.wah_code.length <
                                                        18 && (
                                                        <span className="text-xs text-amber-500 italic">
                                                            Must be exactly 18
                                                            characters (Current:{' '}
                                                            {
                                                                data.wah_code
                                                                    .length
                                                            }
                                                            )
                                                        </span>
                                                    )}
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    WAH Short Code
                                                </label>
                                                <Input
                                                    required
                                                    value={data.short_code}
                                                    onChange={(e) =>
                                                        setData(
                                                            'short_code',
                                                            e.target.value,
                                                        )
                                                    }
                                                    maxLength={5}
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="flex items-center gap-2 text-base">
                                                <MapPin className="h-4 w-4 text-primary" />
                                                Address (PSGC)
                                            </CardTitle>
                                            <CardDescription>
                                                Update PSGC fields.
                                            </CardDescription>
                                        </CardHeader>

                                        <CardContent className="space-y-3">
                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Region
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="region"
                                                    value={data.region_code}
                                                    onChange={(e) => {
                                                        setRegion(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'region_code',
                                                            e.target.value,
                                                        );
                                                        setProvince('');
                                                        setMunicipality('');
                                                        setBarangay('');
                                                    }}
                                                >
                                                    <option value="" disabled>
                                                        Select Region
                                                    </option>
                                                    {regions?.data?.map(
                                                        (r: any) => (
                                                            <option
                                                                key={
                                                                    r.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    r.psgc_10_digit_code
                                                                }
                                                            >
                                                                {r.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Province
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="province"
                                                    value={data.province_code}
                                                    onChange={(e) => {
                                                        setProvince(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'province_code',
                                                            e.target.value,
                                                        );
                                                        setMunicipality('');
                                                        setBarangay('');
                                                    }}
                                                >
                                                    <option value="" disabled>
                                                        Select Province
                                                    </option>
                                                    {provinces?.data?.map(
                                                        (p: any) => (
                                                            <option
                                                                key={
                                                                    p.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    p.psgc_10_digit_code
                                                                }
                                                            >
                                                                {p.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Municipality
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="municipality"
                                                    value={
                                                        data.municipality_code
                                                    }
                                                    onChange={(e) => {
                                                        setMunicipality(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'municipality_code',
                                                            e.target.value,
                                                        );
                                                        setBarangay('');
                                                    }}
                                                >
                                                    <option value="" disabled>
                                                        Select Municipality
                                                    </option>
                                                    {municipalities?.data?.map(
                                                        (m: any) => (
                                                            <option
                                                                key={
                                                                    m.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    m.psgc_10_digit_code
                                                                }
                                                            >
                                                                {m.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>

                                            <div className="grid gap-2">
                                                <label className="text-xs font-bold text-muted-foreground">
                                                    Barangay
                                                </label>
                                                <select
                                                    required
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                                                    id="barangay"
                                                    value={data.barangay_code}
                                                    onChange={(e) => {
                                                        setBarangay(
                                                            e.target.value,
                                                        );
                                                        setData(
                                                            'barangay_code',
                                                            e.target.value,
                                                        );
                                                    }}
                                                >
                                                    <option value="" disabled>
                                                        Select Barangay
                                                    </option>
                                                    {barangays?.data?.map(
                                                        (b: any) => (
                                                            <option
                                                                key={
                                                                    b.psgc_10_digit_code
                                                                }
                                                                value={
                                                                    b.psgc_10_digit_code
                                                                }
                                                            >
                                                                {b.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setOpenEdit(false)}
                                            disabled={processing}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="gap-2"
                                        >
                                            {processing
                                                ? 'Updating...'
                                                : 'Update Facility'}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Table Card */}
                <Card className="w-full overflow-hidden">
                    <CardHeader className="border-b border-border bg-muted/20">
                        <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                                <CardTitle className="text-base">
                                    Facilities
                                </CardTitle>
                                <CardDescription>
                                    Review and manage saved facilities.
                                </CardDescription>
                            </div>

                            <MiniBadge>
                                {facilities?.data?.length ?? 0} shown
                            </MiniBadge>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="max-h-[70vh] overflow-auto px-5">
                            <Table className="w-full">
                                <TableHeader className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead>Facility</TableHead>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Short Code</TableHead>
                                        <TableHead>Region</TableHead>
                                        <TableHead>Province</TableHead>
                                        <TableHead>Municipality</TableHead>
                                        <TableHead>Barangay</TableHead>
                                        <TableHead className="pr-4 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {facilities?.data?.map((facility: any) => (
                                        <TableRow
                                            key={facility.id}
                                            className="transition-colors hover:bg-accent/40"
                                        >
                                            <TableCell className="font-medium">
                                                <div className="flex items-start gap-2">
                                                    <Building2 className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                                    <div className="min-w-0">
                                                        <div className="truncate">
                                                            {
                                                                facility.facility_name
                                                            }
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            ID: {facility.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            <TableCell className="font-mono text-xs text-muted-foreground">
                                                {facility.code}
                                            </TableCell>

                                            <TableCell className="font-mono text-xs">
                                                <MiniBadge>
                                                    {facility.short_code}
                                                </MiniBadge>
                                            </TableCell>

                                            <TableCell className="text-sm text-muted-foreground">
                                                {facility.region?.name}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {facility.province?.name}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {facility.municipality?.name}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {facility.barangay?.name}
                                            </TableCell>

                                            <TableCell className="pr-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <Button
                                                        onClick={() =>
                                                            handleEdit(facility)
                                                        }
                                                        variant="outline"
                                                        size="icon"
                                                        className="rounded-full"
                                                        aria-label="Edit"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="icon"
                                                        className="rounded-full"
                                                        onClick={() =>
                                                            handleDelete(
                                                                facility.id,
                                                            )
                                                        }
                                                        aria-label="Delete"
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                    {(!facilities?.data ||
                                        facilities.data.length === 0) && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="py-16"
                                            >
                                                <div className="flex items-center justify-center">
                                                    <div className="text-sm text-muted-foreground">
                                                        No facilities found.
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-4">
                    <TablePagination links={facilities.links} />
                </div>
            </div>
        </AppLayout>
    );
};

export default Facility;
