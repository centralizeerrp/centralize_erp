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
import event from '@/routes/event';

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
    const [accredCode, setAccredCode] = useState(''); // Stores the "MDW-YYYY-XXX-XXXX"


const isInvalid = accredCode.length > 4 && accredCode.length < 17;

const isComplete = accredCode.length === 17;
    

    const [isDropdownShown, setDropdownShown] = useState(false);
    const [selectedModules, setSelectedModules] = useState<EHRModule[]>(EHR_OPTIONS); // Default to all selected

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
                id: event.id,
                name: event.name,
                type: event.type,
                participants: Array.isArray(data) ? data : [],
                clusters: data.clusters || [], // Assuming clusters come in the same response
            });
        } catch (error) {
            console.error("Fetch failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppLayout>
            <Head title="Certificates" />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="min-w-[70%] max-h-[90vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>{eventInfo.name}</DialogTitle>
                        <DialogDescription>Select Participant to Manage Certificates</DialogDescription>
                        
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            {/* CPD Section */}
                            <div className="space-y-4">
                                <div className="flex items-center space-x-2">
                                    <Switch id="cpd-type" checked={isCPD} onCheckedChange={setIsCPD} />
                                    <Label htmlFor="cpd-type" className="font-bold">Include CPD Units</Label>
                                </div>
                                
                                <Field className={!isCPD ? "hidden" : "animate-in fade-in duration-300"}>
                                    <FieldLabel htmlFor="CPD-input">CPD Units Value</FieldLabel>
                                    <Input 
                                        id="CPD-input" 
                                        type="text" 
                                        placeholder="e.g. 5.0" 
                                        value={cpdCode}
                                        onChange={(e) => setCpdCode(e.target.value)} 
                                    />
                                </Field>
                            </div>
                            
                       <div className="relative">
                                <Label className="block mb-2 font-bold">Included EHR Topics</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full justify-between overflow-hidden"
                                    onClick={() => setDropdownShown(!isDropdownShown)}
                                >
                                    <span className="truncate">
                                        {selectedModules.length} Topics Selected
                                    </span>
                                    <span>▼</span>
                                </Button>

                                <AnimatePresence>
                                    {isDropdownShown && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            className="absolute z-[60] w-full mt-1 bg-white border rounded-md shadow-2xl"
                                        >
                                            <div className="p-2 border-b bg-slate-50 flex items-center space-x-2">
                                                <Checkbox 
                                                    id="all" 
                                                    checked={selectedModules.length === EHR_OPTIONS.length} 
                                                    onCheckedChange={toggleSelectAll}
                                                />
                                                <label htmlFor="all" className="text-xs font-bold cursor-pointer">Select All</label>
                                            </div>
                                            <div className="max-h-60 overflow-y-auto p-1">
                                                {EHR_OPTIONS.map((opt) => (
                                                    <div key={opt} className="flex items-center space-x-2 p-2 hover:bg-slate-100 rounded">
                                                        <Checkbox 
                                                            id={opt} 
                                                            checked={selectedModules.includes(opt)} 
                                                            onCheckedChange={() => toggleModule(opt)}
                                                        />
                                                        <label htmlFor={opt} className="text-xs cursor-pointer flex-1 leading-tight">{opt}</label>
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            <Label className='mt-3'>Select Cluster</Label>
                                <Select>

                                <SelectTrigger className="w-full mt-2 max-w-48">
                                    <SelectValue placeholder="Select a Cluster" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                    <SelectLabel>Clusters</SelectLabel>
                                    {eventInfo.clusters?.map((cluster: any) => (
                                        <SelectItem key={cluster.id} value={cluster.id.toString()}>
                                            {cluster.name}
                                        </SelectItem>
                                    ))}
                                    </SelectGroup>
                                </SelectContent>
                                </Select>
                            </div>
                        
                           <div>
                                    <div className="flex items-center space-x-2">
            
                                    <Label htmlFor="Accred-code" className="font-bold mb-2">Accreditation Code</Label>
                                </div>
                                
                                <div className="flex flex-col gap-1 w-full max-w-sm">
        <Label className="text-xs font-bold text-slate-600 ml-1">Accreditation Code</Label>
        
        <Field 
            className={`animate-in fade-in duration-300 flex flex-row items-center gap-2 border-2 rounded-md px-3 bg-white transition-all ${
                isInvalid ? 'border-red-300 bg-red-50/30' : 'border-slate-200 focus-within:border-blue-500'
            }`}
        >
            {/* The Prefix */}
            <p className="whitespace-nowrap font-black text-sm text-slate-400 border-r pr-2 py-2">
                MDW-
            </p>

            {/* The Masked Input */}
            <Input 
                id="Accred-code" 
                type="text" 
                placeholder="2026-000-0000" 
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent p-0 h-9 font-mono text-sm tracking-widest"
                maxLength={13}
                onChange={(e) => {

                    const digits = e.target.value.replace(/\D/g, '');
                    
                    let pattern = '';
                    if (digits.length > 0) {
                        pattern += digits.substring(0, 4);
                        if (digits.length > 4) {
                            pattern += '-' + digits.substring(4, 7);
                        }
                        if (digits.length > 7) {
                            pattern += '-' + digits.substring(7, 11);
                        }
                    }

                    setAccredCode(pattern ? `MDW-${pattern}` : '');
                }} 
            />

            {/* Success checkmark */}
            {isComplete && (
                <motion.span 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    className="text-green-500 text-xs"
                >
                    ✔
                </motion.span>
            )}
        </Field>

        {/* Dynamic Validation Message */}
        <AnimatePresence>
            {isInvalid && (
                <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[10px] text-red-500 font-bold ml-1 flex items-center gap-1"
                >
                    <span className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
                    Incomplete pattern: YYYY-XXX-XXXX
                </motion.p>
            )}
        </AnimatePresence>

        {/* Debug info - remove in production */}
        <p className="text-[10px] text-slate-400 mt-2">
            Value: <code className="bg-slate-100 px-1">{accredCode}</code>
        </p>
    </div>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto mt-4 border rounded-md">
                        <Table>
                            <TableHeader className="sticky top-0 bg-white z-10">
                                <TableRow>
                                    <TableHead className="w-[100px]">ID</TableHead>
                                    <TableHead>Full Name</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-10">Loading participants...</TableCell>
                                    </TableRow>
                                ) : eventInfo.participants?.length > 0 ? (
                                    eventInfo.participants.map((participant: any) => (
                                        <TableRow key={participant.id} className="hover:bg-slate-50">
                                            <TableCell className="font-mono text-xs text-slate-500">{participant.id}</TableCell>
                                            <TableCell className="font-medium">
                                                {participant.first_name} {participant.last_name}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button 
                                                    size="sm" 
                                                    onClick={() => {
                                                        const topics = encodeURIComponent(JSON.stringify(selectedModules));
                                                        window.open(
                                                            `/certificates/${participant.id}/${eventInfo.id}?cpd=${isCPD}&cpd_code=${cpdCode}&topics=${topics}&accred_code=${encodeURIComponent(accredCode)}`, 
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
                                        <TableCell colSpan={3} className="text-center p-10 text-gray-400">No participants found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <DialogFooter className="mt-4">
                        <DialogClose asChild>
                            <Button variant="outline">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Main Page Layout */}
            <div className="flex flex-col p-10 md:p-20">
                <h1 className="text-3xl font-black mb-8 text-slate-800 uppercase tracking-tight">Certificates Management</h1>
                <Card className="shadow-lg border-none bg-slate-50/50">
                    <CardContent className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="font-bold">Event Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="font-bold">Start Date</TableHead>
                                    <TableHead className="font-bold">End Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {events?.data.map((event: any) => (
                                    <TableRow 
                                        key={event.id} 
                                        className="cursor-pointer hover:bg-white transition-colors group"
                                        onClick={() => handleRowClick(event)}
                                    >
                                        <TableCell className="font-semibold group-hover:text-blue-600">
                                            {event.name}
                                        </TableCell>
                                        <TableCell>{event.type}</TableCell>
                                        <TableCell>{new Date(event.start_at).toLocaleDateString()}</TableCell>
                                        <TableCell>{new Date(event.end_at).toLocaleDateString()}</TableCell>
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