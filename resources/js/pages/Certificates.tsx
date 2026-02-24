import { Head } from '@inertiajs/react';
import Missing from '@/components/missing';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { TablePagination } from '@/components/forms/table-pagination';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useState } from 'react';


const Certificates = ({ events }: any) => {


    const [eventInfo,setEventInfo]=useState({
        name:"",
        start_at:"",
        end_at:""
    });
    const [open, setOpen] = useState(false);

    return (
        <AppLayout >
            <Head title="Certificates" />


            {/* DIALOG BOX FOR PARTICIPANTS */}
              <Dialog open={open} onOpenChange={setOpen}>
    
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{eventInfo.name}</DialogTitle>
          <DialogDescription>
            Select Participant to Manage Certificates
          </DialogDescription>
        </DialogHeader>
            <table>
                <th>
                    <td>
                        id
                    </td>
                    <td>
                        
                    </td>
                </th>
            </table>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>


            <div className="flex flex-col p-20">
                <h1 className=" ml-10 text-2xl font-bold">Certificates</h1>
             <div className="px-5">
                <Card>
                    <CardContent>
                           <Table className="w-[70%] place-self-center">
               

                <TableHeader>
                    <TableRow>
                        <TableHead>Event</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                      
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {events?.data.map((event: any) => (
                        <TableRow key={event.id} onClick={()=> {setEventInfo(event); setOpen(true)}}>
                            <TableCell className="font-medium">
                                {event.name}
                            </TableCell>
                            <TableCell className="font-medium">
                               {new Date(event.start_at).toLocaleDateString('en-US', {
                                month: '2-digit',
                                day: '2-digit',
                                year: 'numeric',
                            }).replace(/\//g, '-')}
                            </TableCell>
                            <TableCell className="font-medium">
                               {new Date(event.end_at).toLocaleDateString('en-US', {
                                month: '2-digit',
                                day: '2-digit',
                                year: 'numeric',
                            }).replace(/\//g, '-')}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
                    </CardContent>
                </Card>

                 <TablePagination links={events.links}></TablePagination>
            </div>

            </div>
            
        </AppLayout>
    );
};

export default Certificates;
