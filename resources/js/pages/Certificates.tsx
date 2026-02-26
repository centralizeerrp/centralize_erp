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
} from "@/components/ui/select"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useState } from 'react';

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

const Certificates = ({ events }: any) => {
    const [eventInfo, setEventInfo] = useState({ id: "", name: "", type: "", participants: [] as any[], clusters: [] as any[] });
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isCPD, setIsCPD] = useState(false);
    const [cpdCode, setCpdCode] = useState('');
    const [accredCode, setAccredCode] = useState('');
    const [clusteSort, setClusteSort] = useState('all'); 
    const isInvalid = accredCode.length > 4 && accredCode.length < 17;
    const isComplete = accredCode.length === 17;
    const [isDropdownShown, setDropdownShown] = useState(false);
    const [selectedModules, setSelectedModules] = useState<EHRModule[]>(EHR_OPTIONS);
    const [customTopics, setCustomTopics] = useState<string[]>(['']);

    const addTopic = () => setCustomTopics([...customTopics, '']);
    const removeTopic = (index: number) => setCustomTopics(customTopics.filter((_, i) => i !== index));
    const updateTopic = (index: number, value: string) => {
        const newTopics = [...customTopics];
        newTopics[index] = value;
        setCustomTopics(newTopics);
    };

    const toggleModule = (module: EHRModule) => {
        setSelectedModules((prev) =>
            prev.includes(module) ? prev.filter((item) => item !== module) : [...prev, module]
        );
    };

    const toggleSelectAll = () => {
        setSelectedModules(selectedModules.length === EHR_OPTIONS.length ? [] : [...EHR_OPTIONS]);
    };

    const handleRowClick = async (event: any) => {
        setOpen(true);
        setLoading(true);
        setClusteSort('all');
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
            setEventInfo({
                id: data.id,
                name: data.name,
                type: data.type,
                participants: Array.isArray(data.participants) ? data.participants : [],
                clusters: data.clusters || [],
            });

        } catch (error) {
            console.error("Fetch failed:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredParticipants = eventInfo.participants.filter((p: any) => {
        if (eventInfo.type !== 'Cluster' || clusteSort === 'all' || !clusteSort) {
            return true;
        }
        return p.pivot?.cluster_id == clusteSort;
    });

    return (
        <AppLayout>
            <Head title="Certificates" />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="min-w-[80%] max-h-[95vh] flex flex-col overflow-hidden">
                    <DialogHeader className="border-b pb-4">
                        <DialogTitle className="text-xl font-black text-blue-600">{eventInfo.name}</DialogTitle>
                        <DialogDescription>Configure certificate details and select participants.</DialogDescription>

                        {/* 2-Column Controls Grid */}
                        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mt-6 text-left">
                            
                            {/* Column 1: CPD and Accreditation */}
                            <div className="space-y-4">
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <Switch id="cpd-type" checked={isCPD} onCheckedChange={setIsCPD} />
                                        <Label htmlFor="cpd-type" className="font-bold text-sm">Include CPD Units</Label>
                                    </div>
                                    <AnimatePresence>
                                        {isCPD && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                                <Input
                                                    id="CPD-input"
                                                    type="text"
                                                    placeholder="e.g. 5.0"
                                                    value={cpdCode}
                                                    onChange={(e) => setCpdCode(e.target.value)}
                                                    className="h-9"
                                                />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <div className="flex flex-col gap-1">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 ml-1">Accreditation Code</Label>
                                    <Field className={`flex flex-row items-center gap-2 border-2 rounded-md px-3 bg-white transition-all h-10 ${isInvalid ? 'border-red-300 bg-red-50/30' : 'border-slate-200 focus-within:border-blue-500'}`}>
                                        <p className="whitespace-nowrap font-black text-xs text-slate-400 border-r pr-2">MDW-</p>
                                        <Input
                                            id="Accred-code"
                                            type="text"
                                            placeholder="2026-000-0000"
                                            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent p-0 h-full font-mono text-sm tracking-widest"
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
                                        {isComplete && <span className="text-green-500 text-sm">✔</span>}
                                    </Field>
                                </div>
                            </div>

                            {/* Column 2: Filter and Topics */}
                            <div className="space-y-4">
                                {eventInfo.type === 'Cluster' ? (
                                    <div className="flex flex-col gap-1">
                                        <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 ml-1">Cluster Filter</Label>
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
                                    </div>
                                ) : (
                                    <div className="h-[52px] flex items-center text-slate-400 text-xs italic">Standard Event Mode</div>
                                )}

                                <div className="relative flex flex-col gap-1">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 ml-1">
                                        {eventInfo.type === 'Cluster' ? 'Custom Topics' : 'EHR Topics'}
                                    </Label>

                                    {eventInfo.type === 'Cluster' ? (
                                        <div className="border rounded-md bg-slate-50 p-2 max-h-[100px] overflow-y-auto space-y-2 border-dashed">
                                            {customTopics.map((topic, index) => (
                                                <div key={index} className="flex items-center gap-1">
                                                    <Input 
                                                        placeholder="Add topic..." 
                                                        value={topic}
                                                        className="h-8 text-xs bg-white"
                                                        onChange={(e) => updateTopic(index, e.target.value)}
                                                    />
                                                    <div className="flex">
                                                        {customTopics.length > 1 && (
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => removeTopic(index)}>
                                                                <span className="text-lg">−</span>
                                                            </Button>
                                                        )}
                                                        {index === customTopics.length - 1 && (
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600" onClick={addTopic}>
                                                                <span className="text-lg">+</span>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="w-full h-10 justify-between overflow-hidden text-xs"
                                                onClick={() => setDropdownShown(!isDropdownShown)}
                                            >
                                                <span className="truncate">{selectedModules.length} Topics Selected</span>
                                                <span>{isDropdownShown ? '▲' : '▼'}</span>
                                            </Button>
                                            <AnimatePresence>
                                                {isDropdownShown && (
                                                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute z-[70] w-full mt-1 bg-white border rounded-md shadow-2xl">
                                                        <div className="p-2 border-b bg-slate-50 flex items-center space-x-2">
                                                            <Checkbox id="all" checked={selectedModules.length === EHR_OPTIONS.length} onCheckedChange={toggleSelectAll} />
                                                            <label htmlFor="all" className="text-[10px] font-bold cursor-pointer">SELECT ALL</label>
                                                        </div>
                                                        <div className="max-h-48 overflow-y-auto p-1">
                                                            {EHR_OPTIONS.map((opt) => (
                                                                <div key={opt} className="flex items-center space-x-2 p-2 hover:bg-slate-100 rounded">
                                                                    <Checkbox id={opt} checked={selectedModules.includes(opt)} onCheckedChange={() => toggleModule(opt)} />
                                                                    <label htmlFor={opt} className="text-[11px] cursor-pointer flex-1 leading-tight">{opt}</label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Scrollable Table Area */}
                    <div className="flex-1 overflow-y-auto mt-4 border rounded-lg shadow-inner bg-slate-50/30">
                        <Table>
                            <TableHeader className="sticky top-0 bg-white shadow-sm z-20">
                                <TableRow>
                                    <TableHead className="w-[100px]">ID</TableHead>
                                    <TableHead>Participant Name</TableHead>
                                    <TableHead className="text-right px-6">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-20">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                                <p className="text-slate-500 font-medium">Fetching records...</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredParticipants.length > 0 ? (
                                    filteredParticipants.map((participant: any) => (
                                        <TableRow key={participant.id} className="hover:bg-white transition-colors border-b last:border-0">
                                            <TableCell className="font-mono text-[10px] text-slate-400">{participant.id}</TableCell>
                                            <TableCell className="font-bold text-slate-700">
                                                {participant.first_name} {participant.last_name}
                                            </TableCell>
                                            <TableCell className="text-right px-6">
                                                <Button
                                                    size="sm"
                                                    className="bg-blue-600 hover:bg-blue-700 shadow-md"
                                                    disabled={isInvalid || (eventInfo.type === 'Cluster' && customTopics.filter(t => t.trim()).length === 0)}
                                                    onClick={() => {
                                                        const topicsSource = eventInfo.type === 'Cluster' 
                                                            ? customTopics.filter(t => t.trim() !== "") 
                                                            : selectedModules;

                                                        const topicsParam = encodeURIComponent(JSON.stringify(topicsSource));

                                                        window.open(
                                                            `/certificates/${participant.id}/${eventInfo.id}?cpd=${isCPD}&cpd_code=${cpdCode}&topics=${topicsParam}&accred_code=${encodeURIComponent(accredCode)}`, 
                                                            '_blank'
                                                        );
                                                    }}
                                                >
                                                    Generate
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-20 text-slate-400 italic">
                                            No participants found for the selected cluster.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <DialogFooter className="mt-4 border-t pt-4">
                        <DialogClose asChild>
                            <Button variant="ghost">Dismiss</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Main Page Layout */}
            <div className="flex flex-col p-10 md:p-20">
                <h1 className="text-3xl font-black mb-8 text-slate-800 uppercase tracking-tight">Certificates Management</h1>
                <Card className="shadow-xl border-none bg-slate-50/50 overflow-hidden">
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-slate-100">
                                <TableRow>
                                    <TableHead className="font-bold py-4 px-6">Event Name</TableHead>
                                    <TableHead className="font-bold">Type</TableHead>
                                    <TableHead className="font-bold">Start Date</TableHead>
                                    <TableHead className="font-bold">End Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {events?.data.map((event: any) => (
                                    <TableRow
                                        key={event.id}
                                        className="cursor-pointer hover:bg-white transition-all group"
                                        onClick={() => handleRowClick(event)}
                                    >
                                        <TableCell className="font-bold group-hover:text-blue-600 py-4 px-6">
                                            {event.name}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${event.type === 'Cluster' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {event.type}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-slate-500 text-sm">{new Date(event.start_at).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-slate-500 text-sm">{new Date(event.end_at).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <div className="mt-6">
                    <TablePagination links={events.links} />
                </div>
            </div>
        </AppLayout>
    );
};

export default Certificates;