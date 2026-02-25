import axios from 'axios';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { TablePagination } from '@/components/attendance/forms/table-pagination';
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
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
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
import { use, useEffect, useState } from 'react';

const Certificates = ({ events }: any) => {
    const [eventInfo, setEventInfo] = useState({ id:"",name: "", participants: [] as any[] });
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isCPD, setIsCPD] = useState(false);
    const [cpdCode, setCpdCode] = useState('');

    useEffect(() => {console.log(isCPD, cpdCode)}, [cpdCode,isCPD]);

    const handleRowClick = async (event:any) => {
    setOpen(true);
    setLoading(true);

    try {
        const response = await fetch(`/certificates/get-participants/${event.id}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest', // Tells Laravel this is an AJAX call
            },
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json(); 
        console.log("API Response Data:", data); // Fetch requires this manual step
        setEventInfo({
            id: event.id,
            name: event.name,
            participants: Array.isArray(data) ? data : [], // Adjust based on your API response structure
        });
    } catch (error) {
        console.error("Fetch failed:", error);
    } finally {
        setLoading(false);
    }
};

    return (
        <AppLayout >
            <Head title="Certificates" />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{eventInfo.name}</DialogTitle>
                        <DialogDescription>
                            Select Participant to Manage Certificates
                        </DialogDescription>
                        
                        <div className="flex items-center space-x-2">
                            <Switch id="cpd-type" checked={isCPD} onCheckedChange={setIsCPD} />
                            <Label htmlFor="cpd-type">CPD Type</Label>
                            </div>
                    
                            <Field className={!isCPD ? "hidden " : ""}  >
                            <FieldLabel htmlFor="CPD-input">CPD Units</FieldLabel>
                            <Input disabled={!isCPD} id="CPD-input" type="number" placeholder="sk-..." onChange={(e)=>{setCpdCode(e.target.value)}} />
                          
                            </Field>
                    </DialogHeader>
                    
                    <div className=" overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-4">Loading...</TableCell>
                                    </TableRow>
                                ) : eventInfo.participants?.length > 0 ? (
                                    eventInfo.participants.map((participant: any) => (
                                        //TODO
                                        <tr key={participant.id} className="border-b hover:bg-slate-50 text-sm">
                                            <td className="p-2">{participant.id}</td>
                                          
                                            <td className="p-2 font-medium">
                                                {participant.first_name} {participant.last_name}
                                            </td>
                                            <td className="p-2 text-right">
                                                <Button size="sm" variant="outline" onClick={() => window.open(`/certificates/${participant.id}/${eventInfo.id}?cpd=${isCPD}&cpd_code=${cpdCode}`, '_blank')}>
                                                    Generate Certificate
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center p-4 text-gray-500">
                                            No participants found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="flex flex-col p-20">
                <h1 className="ml-10 text-2xl font-bold mb-5">Certificates</h1>
                <div className="px-5">
                    <Card>
                        <CardContent className="pt-6">
                            <Table className="w-full">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Event</TableHead>
                                        <TableHead>Start Date</TableHead>
                                        <TableHead>End Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {events?.data.map((event: any) => (
                                        <TableRow 
                                            key={event.id} 
                                            className="cursor-pointer"
                                            onClick={() => handleRowClick(event)}
                                        >
                                            <TableCell className="font-medium">
                                                {event.name || event.title}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(event.start_at).toLocaleDateString('en-US', {
                                                    month: '2-digit', day: '2-digit', year: 'numeric',
                                                }).replace(/\//g, '-')}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(event.end_at).toLocaleDateString('en-US', {
                                                    month: '2-digit', day: '2-digit', year: 'numeric',
                                                }).replace(/\//g, '-')}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <div className="mt-4">
                        <TablePagination links={events.links} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default Certificates;