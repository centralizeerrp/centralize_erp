/* eslint-disable import/order */
import AppLayout from '@/layouts/app-layout';
import React, { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2, Pencil, Mail } from 'lucide-react'; // Icons
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

const CalendarOfActivities = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Moved data to state to allow for updates and deletions
    const [activities, setActivities] = useState([
        {
            id: 1,
            event: 'Quarterly Planning',
            email: 'admin@company.com',
            startDate: '2026-03-10',
            endDate: '2026-03-11',
            participants: [
                { name: 'Alice Smith', email: 'alice@test.com' },
                { name: 'Bob Johnson', email: 'bob@test.com' },
            ],
            status: 'Sure',
            createdAt: '2026-01-01',
        },
        {
            id: 2,
            event: 'Community Outreach',
            email: 'hr@company.com',
            startDate: '2026-03-15',
            endDate: '2026-03-15',
            participants: [
                { name: 'Volunteer Team', email: 'volunteers@org.com' },
            ],
            status: 'Not Sure',
            createdAt: '2026-01-05',
        },
        {
            id: 3,
            event: 'Community Planning',
            email: 'finance@company.com',
            startDate: '2026-05-10',
            endDate: '2026-06-11',
            participants: [
                { name: 'Alice Smith', email: 'alice@test.com' },
                { name: 'Bob Johnson', email: 'bob@test.com' },
            ],
            status: 'Cancelled',
            createdAt: '2026-01-01',
        },
    ]);

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this activity?')) {
            setActivities(activities.filter((activity) => activity.id !== id));
        }
    };

    const handleEdit = (activity) => {
        console.log('Edit activity:', activity);
        alert(`Edit mode for: ${activity.event}`);
    };

    const filteredActivities = useMemo(() => {
        return activities.filter((item) => {
            const matchesSearch =
                item.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.participants.some(
                    (p) =>
                        p.name
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                        p.email
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()),
                );
            const matchesStatus =
                statusFilter === 'all' || item.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [searchTerm, statusFilter, activities]);

    return (
        <AppLayout>
            <Card className="m-4 p-4 md:m-8 md:p-6 lg:m-12">
                <CardHeader>
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div>
                            <CardTitle>Calendar of Activities</CardTitle>
                            <CardDescription>
                                Manage and track upcoming events.
                            </CardDescription>
                        </div>
                        <div className="flex flex-1 items-center gap-2 md:justify-end">
                            <Input
                                placeholder="Search events or people..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="max-w-[250px]"
                            />
                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    <SelectItem value="Sure">Sure</SelectItem>
                                    <SelectItem value="Not Sure">
                                        Not Sure
                                    </SelectItem>

                                    <SelectItem value="Cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardHeader>

                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Event Name</TableHead>
                                    <TableHead>Organizer</TableHead>
                                    <TableHead>Dates</TableHead>
                                    <TableHead>Participants</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredActivities.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">
                                            {item.event}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {item.email}
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            {item.startDate} to {item.endDate}
                                        </TableCell>
                                        <TableCell>
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Badge
                                                        variant="outline"
                                                        className="cursor-pointer hover:bg-slate-100"
                                                    >
                                                        {
                                                            item.participants
                                                                .length
                                                        }{' '}
                                                        View
                                                    </Badge>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>
                                                            Participants:{' '}
                                                            {item.event}
                                                        </DialogTitle>
                                                    </DialogHeader>
                                                    <div className="space-y-2 py-4">
                                                        {item.participants.map(
                                                            (p) => (
                                                                <div
                                                                    key={
                                                                        p.email
                                                                    }
                                                                    className="flex items-center justify-between border-b pb-2 last:border-0"
                                                                >
                                                                    <div>
                                                                        <p className="text-sm font-medium">
                                                                            {
                                                                                p.name
                                                                            }
                                                                        </p>
                                                                        <p className="text-xs text-muted-foreground">
                                                                            {
                                                                                p.email
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        asChild
                                                                    >
                                                                        <a
                                                                            href={`mailto:${p.email}`}
                                                                        >
                                                                            <Mail className="h-4 w-4" />
                                                                        </a>
                                                                    </Button>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    item.status === 'Sure'
                                                        ? 'default'
                                                        : item.status ===
                                                            'Cancelled'
                                                          ? 'destructive'
                                                          : 'secondary'
                                                }
                                                className={
                                                    item.status === 'Cancelled'
                                                        ? 'bg-red-600 hover:bg-red-700'
                                                        : ''
                                                }
                                            >
                                                {item.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {item.createdAt}
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>
                                                        Actions
                                                    </DropdownMenuLabel>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleEdit(item)
                                                        }
                                                    >
                                                        <Pencil className="mr-2 h-4 w-4" />{' '}
                                                        Edit Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:bg-red-50 focus:text-red-600"
                                                        onClick={() =>
                                                            handleDelete(
                                                                item.id,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />{' '}
                                                        Delete Activity
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </AppLayout>
    );
};

export default CalendarOfActivities;
