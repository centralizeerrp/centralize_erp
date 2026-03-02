import axios from 'axios';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { TablePagination } from '@/components/attendance/forms/table-pagination';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from 'react';

import { MedTechCertPdfDocument } from './certificateTemps/MedTechCert.pdf';
import { pdf } from '@react-pdf/renderer';

// --- TypeScript Types ---
type EHRModule = string;

const EHR_OPTIONS: EHRModule[] = [
    "User Accounts Management", "Patient Information Recording and Management",
    "Medical Consultation Recording and Management", "Laboratory and Diagnostics Services Management",
    "Philippine PEN Risk Assessment Management", "DOH's Maternal Care Program",
    "DOH's Child Care Program", "DOH's Family Planning Program",
    "DOH's TB DOTS Program", "DOH's Animal Bite Program",
    "DOH's Dental Care Program", "DOH's Environmental and Sanitation Program",
    "Adolescent Sexual and Reproductive Health Module", "Mental Health Module",
    "Electronic Inter-facility Referral Module", "Death Record Module",
    "PhilHealth e-Claims and Konsulta Orientation", "Health Reports Generation and Data Analytics"
];

// Helper: trigger browser download for a Blob
async function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

const Certificates = ({ events }: any) => {
    const [eventInfo, setEventInfo] = useState<any>({
        id: "",
        name: "",
        type: "",
        participants: [] as any[],
        clusters: [] as any[],
    });

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Track which participant is currently downloading (so only that row shows "Preparing...")
    const [downloadingId, setDownloadingId] = useState<number | null>(null);

    // Global Configuration
    const [isCPD, setIsCPD] = useState(false);
    const [accredCode, setAccredCode] = useState('');
    const [clusteSort, setClusteSort] = useState('all');

    // MDW Validation Logic
    const isInvalid = accredCode.length > 4 && accredCode.length < 17;
    const isComplete = accredCode.length === 17;
    const [isMdwError, setIsMdwError] = useState(false);

    // Topics Logic
    // Keep checkbox dropdown + clonable input list, and send merged topics for certificate generation.
    const [isDropdownShown, setDropdownShown] = useState(false);
    const [selectedModules, setSelectedModules] = useState<EHRModule[]>(EHR_OPTIONS);
    const [customTopics, setCustomTopics] = useState<string[]>(['']);

    // --- INDIVIDUAL PARTICIPANT STATES ---
    const [includeWAHSignatories, setIncludeWAHSignatories] = useState<Record<number, boolean>>({});
    const [cpdValues, setCpdValues] = useState<Record<number, string>>({});

    const [designation, setDesignation] = useState<string[]>([]);
    const [designationSort, setDesignationSort] = useState('all');

    const addTopic = () => setCustomTopics((prev) => [...prev, '']);
    const removeTopic = (index: number) => setCustomTopics((prev) => prev.filter((_, i) => i !== index));
    const updateTopic = (index: number, value: string) => {
        setCustomTopics((prev) => {
            const next = [...prev];
            next[index] = value;
            return next;
        });
    };

    const toggleModule = (module: EHRModule) => {
        setSelectedModules((prev) =>
            prev.includes(module) ? prev.filter((item) => item !== module) : [...prev, module]
        );
    };

    const toggleSelectAll = () => {
        setSelectedModules(selectedModules.length === EHR_OPTIONS.length ? [] : [...EHR_OPTIONS]);
    };

    // Merge: selected checkbox topics + custom input topics (trimmed + non-empty + de-duped)
    const getTopicsForCertificate = () => {
        const custom = customTopics.map((t) => t.trim()).filter(Boolean);
        const merged = [...selectedModules, ...custom];
        return Array.from(new Set(merged));
    };

    const handleRowClick = async (event: any) => {
        setOpen(true);
        setLoading(true);
        setClusteSort('all');
        setDropdownShown(false);
        setDesignation([]);

        // Optional reset per event (uncomment if you want per-event fresh topics)
        // setSelectedModules(EHR_OPTIONS);
        // setCustomTopics(['']);

        setEventInfo((prev: any) => ({
            ...prev,
            ...event,
            participants: [],
            clusters: [],
        }));

        try {
            const response = await fetch(`/certificates/get-participants/${event.id}`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            const data = await response.json();

            setEventInfo((prev: any) => ({
                ...prev,
                ...data,
                id: data.id ?? prev.id,
                name: data.name ?? prev.name,
                type: data.type ?? prev.type,
                participants: Array.isArray(data.participants) ? data.participants : [],
                clusters: data.clusters || [],
            }));

            for (const participant of (data.participants || [])) {
                setDesignation((prev) => [...prev, participant.designation]);
            }
        } catch (error) {
            console.error("Fetch failed:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = (participant: any) => {
        if (!isComplete) {
            setIsMdwError(true);
            setTimeout(() => setIsMdwError(false), 3000);
            return;
        }

        const topicsSource = getTopicsForCertificate();
        const topicsParam = encodeURIComponent(JSON.stringify(topicsSource));

        const isWahForUser = !!includeWAHSignatories[participant.id];
        const cpdValForUser = cpdValues[participant.id] || '0';

        window.open(
            `/certificates/${participant.id}/${eventInfo.id}?cpd=${isCPD}&cpd_code=${cpdValForUser}&topics=${topicsParam}&accred_code=${encodeURIComponent(accredCode)}${isWahForUser ? '&include_wah_signatories=true' : ''}`,
            '_blank'
        );
    };

    // Programmatic PDF download (no new tab)
    const handleDownloadPdf = async (participant: any) => {
        if (!isComplete) {
            setIsMdwError(true);
            setTimeout(() => setIsMdwError(false), 3000);
            return;
        }

        try {
            setDownloadingId(participant.id);

            const topicsSource = getTopicsForCertificate();

            const isWahForUser = !!includeWAHSignatories[participant.id];
            const cpdValForUser = cpdValues[participant.id] || "0";

            const eventData = eventInfo;

            const doc = (
                <MedTechCertPdfDocument
                    data={participant}
                    eventData={eventData}
                    region={undefined}
                    province={eventData?.province ?? ""}
                    municipality={eventData?.municipality ?? ""}
                    barangay={eventData?.barangay ?? ""}
                    isCPD={isCPD}
                    cpdCode={cpdValForUser}
                    totalHours={eventData?.totalHours ?? eventData?.total_hours ?? 0}
                    fac_id={eventData?.fac_id ?? eventData?.facility_id ?? ""}
                    selectedTopics={topicsSource}
                    accreditationCode={accredCode}
                    includeWAHSignatories={isWahForUser}
                    assetBaseUrl={window.location.origin}
                />
            );

            const blob = await pdf(doc).toBlob();

            const filename = `Certificate-26-${eventData?.fac_id ?? "FAC"}-${participant.id}.pdf`;
            await downloadBlob(blob, filename);
        } catch (e) {
            console.error("PDF download failed:", e);
        } finally {
            setDownloadingId(null);
        }
    };

    const filteredParticipants = eventInfo.participants.filter((p: any) => {
        const matchesCluster =
            eventInfo.type !== 'Cluster' ||
            clusteSort === 'all' ||
            p.pivot?.cluster_id?.toString() === clusteSort;

        const matchesDesignation =
            designationSort === 'all' ||
            p.designation === designationSort;

        return matchesCluster && matchesDesignation;
    });

    const uniqueDesignations = Array.from(
        new Set(eventInfo.participants.map((p: any) => p.designation))
    ).filter(Boolean).sort();

    return (
        <AppLayout>
            <Head title="Certificates" />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="min-w-[85%] max-h-[95vh] flex flex-col overflow-hidden">
                    <DialogHeader className="border-b pb-4">
                        <DialogTitle className="text-xl font-black text-blue-600">{eventInfo.name}</DialogTitle>
                        <DialogDescription>Configure certificate details and select participants.</DialogDescription>

                        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mt-6 text-left">
                            {/* Column 1: Accreditation */}
                            <div className="space-y-4">
                                <div className="flex flex-col gap-1">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 ml-1">Accreditation Code</Label>
                                    <Field className={`flex flex-row items-center border-2 rounded-md bg-white transition-all h-10 overflow-hidden
                                            ${isMdwError ? 'border-red-500 animate-pulse bg-red-50' :
                                            isInvalid ? 'border-red-300 bg-red-50/30' :
                                            'border-slate-200 focus-within:border-blue-500'}`}>
                                        <div className="flex items-center justify-center bg-slate-50 h-full px-3 border-r border-slate-200">
                                            <p className="whitespace-nowrap font-black text-xs text-slate-400">MDW-</p>
                                        </div>
                                        <Input
                                            id="Accred-code"
                                            type="text"
                                            placeholder="2026-000-0000"
                                            className="flex-1.5  border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent h-full font-mono text-sm tracking-widest px-3"
                                            maxLength={13}
                                            onChange={(e) => {
                                                const digits = e.target.value.replace(/\D/g, '');
                                                let pattern = '';
                                                if (digits.length > 0) {
                                                    pattern += digits.substring(0, 4);
                                                    if (digits.length > 4) pattern += '-' + digits.substring(4, 7);
                                                    if (digits.length > 7) pattern += '-' + digits.substring(7, 11);
                                                }
                                                setAccredCode(pattern ? `MDW-${pattern}` : '');
                                            }}
                                        />
                                        <div className="flex items-center px-3 h-full">
                                            {isComplete && <span className="text-green-500 text-sm font-bold">✔</span>}
                                        </div>
                                    </Field>
                                    {isMdwError && <span className="text-[10px] text-red-500 font-bold ml-1 italic">Valid 17-character MDW code required</span>}
                                </div>

                                {/* Topics: checkbox dropdown + clonable input list (both included in generation) */}
                                <div className="relative flex flex-col gap-1">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 ml-1">
                                        Topics
                                    </Label>

                                    {/* Checkbox dropdown */}
                                    <div className="relative">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full h-10 justify-between overflow-hidden text-xs border-2"
                                            onClick={() => setDropdownShown(!isDropdownShown)}
                                        >
                                            <span className="truncate font-bold">
                                                {getTopicsForCertificate().length} Topics Selected
                                            </span>
                                            <span>{isDropdownShown ? '▲' : '▼'}</span>
                                        </Button>

                                        <AnimatePresence>
                                            {isDropdownShown && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="absolute left-0 right-0 z-[100] mt-1 bg-white border-2 rounded-md shadow-2xl"
                                                >
                                                    <div className="p-2 border-b bg-slate-50 flex items-center space-x-2 sticky top-0">
                                                        <Checkbox
                                                            id="all"
                                                            checked={selectedModules.length === EHR_OPTIONS.length}
                                                            onCheckedChange={toggleSelectAll}
                                                        />
                                                        <label htmlFor="all" className="text-[10px] font-black cursor-pointer">
                                                            SELECT ALL TOPICS
                                                        </label>
                                                    </div>

                                                    <div className="max-h-56 overflow-y-auto p-1 bg-white">
                                                        {EHR_OPTIONS.map((opt) => (
                                                            <div key={opt} className="flex items-center space-x-2 p-2 hover:bg-blue-50 rounded group transition-colors">
                                                                <Checkbox
                                                                    id={opt}
                                                                    checked={selectedModules.includes(opt)}
                                                                    onCheckedChange={() => toggleModule(opt)}
                                                                />
                                                                <label htmlFor={opt} className="text-[11px] cursor-pointer flex-1 leading-tight group-hover:text-blue-700">
                                                                    {opt}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Clonable inputs */}
                                    <div className="border rounded-md bg-slate-50 p-2 max-h-[140px] overflow-y-auto space-y-2 border-dashed border-slate-300">
                                        {customTopics.map((topic, index) => (
                                            <div key={index} className="flex items-center gap-1">
                                                <Input
                                                    placeholder="Enter additional topic..."
                                                    value={topic}
                                                    className="h-8 text-xs bg-white"
                                                    onChange={(e) => updateTopic(index, e.target.value)}
                                                />
                                                <div className="flex">
                                                    {customTopics.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-red-500 hover:text-red-700"
                                                            onClick={() => removeTopic(index)}
                                                        >
                                                            <span className="text-lg">−</span>
                                                        </Button>
                                                    )}
                                                    {index === customTopics.length - 1 && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-blue-600 hover:text-blue-800"
                                                            onClick={addTopic}
                                                        >
                                                            <span className="text-lg">+</span>
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Column 2: Filter and Topics */}
                            <div className="space-y-4">
                                <div className="flex flex-col gap-1">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 ml-1">
                                        {eventInfo.type === 'Cluster' ? 'Cluster Filter' : 'Configuration'}
                                    </Label>
                                    {eventInfo.type === 'Cluster' ? (
                                        <Select value={clusteSort} onValueChange={(value) => setClusteSort(value)}>
                                            <SelectTrigger className="w-full h-10">
                                                <SelectValue placeholder="All Clusters" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Clusters</SelectItem>
                                                {eventInfo.clusters.map((cluster: any) => (
                                                    <SelectItem key={cluster.id} value={cluster.id.toString()}>{cluster.cluster_name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <div className="h-10 flex items-center text-slate-400 text-[11px] border rounded-md px-3 bg-slate-50 italic">
                                            Training Event Mode
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1">
                                    <Select value={designationSort} onValueChange={setDesignationSort}>
                                        <SelectTrigger className="w-full h-10">
                                            <SelectValue placeholder="All Designations" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Designations</SelectItem>
                                            {uniqueDesignations.map((item: any) => (
                                                <SelectItem key={item} value={item}>{item}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Participant Table */}
                    <div className="flex-1 overflow-y-auto mt-4 border rounded-lg shadow-inner bg-slate-50/20">
                        <Table>
                            <TableHeader className="sticky top-0 bg-white shadow-sm z-20">
                                <TableRow>
                                    <TableHead className="w-[80px]">ID</TableHead>
                                    <TableHead>Participant Name</TableHead>
                                    <TableHead>Designation</TableHead>
                                    <TableHead className="w-[180px]">
                                        <div className="flex items-center gap-2">
                                            CPD Units
                                            <Switch checked={isCPD} onCheckedChange={setIsCPD} className="data-[state=checked]:bg-blue-600" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[160px]">WAH Signatory</TableHead>
                                    <TableHead className="text-right px-6">Action</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-20">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                                <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Loading Records...</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredParticipants.length > 0 ? (
                                    filteredParticipants.map((participant: any) => (
                                        <TableRow key={participant.id} className="hover:bg-blue-50/30 transition-colors border-b last:border-0">
                                            <TableCell className="font-mono text-[10px] text-slate-400">{participant.id}</TableCell>
                                            <TableCell className="font-bold text-slate-700 whitespace-nowrap">
                                                {participant.first_name} {participant.last_name}
                                            </TableCell>
                                            <TableCell className="text-xs text-slate-500 uppercase">{participant.designation}</TableCell>
                                            <TableCell>
                                                <Input
                                                    type="text"
                                                    placeholder="0.0"
                                                    value={cpdValues[participant.id] || ''}
                                                    onChange={(e) => setCpdValues(prev => ({ ...prev, [participant.id]: e.target.value }))}
                                                    className="h-8 w-20 text-center font-bold border-slate-300"
                                                    disabled={!isCPD}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <Switch
                                                        checked={!!includeWAHSignatories[participant.id]}
                                                        onCheckedChange={() => setIncludeWAHSignatories(prev => ({ ...prev, [participant.id]: !prev[participant.id] }))}
                                                        className="data-[state=checked]:bg-emerald-500"
                                                    />
                                                    <Label className="text-[10px] font-black text-slate-400 uppercase">Include</Label>
                                                </div>
                                            </TableCell>

                                            <TableCell className="text-right px-6">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="border-blue-600 text-blue-600 hover:bg-blue-50 font-bold"
                                                        onClick={() => handleGenerate(participant)}
                                                    >
                                                        View
                                                    </Button>

                                                    {/* If you want download button, uncomment and wire it up */}
                                                    {/*
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-bold"
                                                        onClick={() => handleDownloadPdf(participant)}
                                                        disabled={downloadingId === participant.id}
                                                    >
                                                        {downloadingId === participant.id ? "Preparing..." : "Download"}
                                                    </Button>
                                                    */}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-20 text-slate-400 italic">No participants found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <DialogFooter className="mt-4 border-t pt-4">
                        <DialogClose asChild><Button variant="ghost">Close Window</Button></DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Main Page Content */}
            <div className="flex flex-col p-10 md:p-20">
                <h1 className="text-4xl font-black mb-8 text-slate-800 uppercase italic tracking-tighter">Certificates</h1>
                <Card className="shadow-2xl border-none rounded-2xl overflow-hidden bg-white">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead className="font-black py-5 px-8 text-slate-500 uppercase text-[11px]">Event Name</TableHead>
                                <TableHead className="font-black text-slate-500 uppercase text-[11px]">Classification</TableHead>
                                <TableHead className="font-black text-slate-500 uppercase text-[11px]">Start Date</TableHead>
                                <TableHead className="font-black text-slate-500 uppercase text-[11px]">End Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {events?.data.map((event: any) => (
                                <TableRow
                                    key={event.id}
                                    className="cursor-pointer hover:bg-blue-50/50 transition-all group"
                                    onClick={() => handleRowClick(event)}
                                >
                                    <TableCell className="font-bold group-hover:text-blue-600 py-6 px-8 text-lg">
                                        {event.name}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${event.type === 'Cluster' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                            {event.type}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-slate-500 font-bold">{new Date(event.start_at).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-slate-500 font-bold">{new Date(event.end_at).toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
                <div className="mt-6"><TablePagination links={events.links} /></div>
            </div>
        </AppLayout>
    );
};

export default Certificates;