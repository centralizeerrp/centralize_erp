import AppLayout from '@/layouts/app-layout';
import { useEffect, useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
axios.defaults.withCredentials = true;
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
import { MoreHorizontal, Trash2, Pencil, Mail, Plus, X } from 'lucide-react';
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
    DialogDescription,
} from '@/components/ui/dialog';
const CalendarOfActivities = ({ activitiess }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isOpen, setIsOpen] = useState(false);
    const [participantsList, setParticipantsList] = useState([]);
    const [currentParticipant, setCurrentParticipant] = useState({
        name: '',
        email: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [activities, setActivities] = useState([]);

    const [formData, setFormData] = useState({
        event: '',
        email: '',
        startDate: '',
        endDate: '',
        status: '',
    });

    const addParticipant = () => {
        const name = currentParticipant.name.trim();
        const email = currentParticipant.email.trim();

        if (!name || !email) {
            alert('Both name and email are required.');
            return;
        }

        const exists = participantsList.some(
            (p) => p.email.toLowerCase() === email.toLowerCase(),
        );

        if (exists) {
            alert('This email is already added.');
            return;
        }

        setParticipantsList([...participantsList, { name, email }]);

        setCurrentParticipant({ name: '', email: '' });
    };

    const removeParticipant = (index) => {
        setParticipantsList(participantsList.filter((_, i) => i !== index));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting) return;
        // Ensure at least one participant
        if (participantsList.length === 0) {
            alert('Please add at least one participant.');
            return;
        }
        setIsSubmitting(true);
        try {
            const payload = {
                event: formData.event,
                email: formData.email,
                startDate: formData.startDate,
                endDate: formData.endDate,
                status: formData.status,
                participants: participantsList.map((p) => ({
                    name: p.name?.trim(),
                    email: p.email?.trim(),
                })),
            };

            const { data } = await axios.post('/activities', payload);

            if (data.success && data.activity) {
                const savedActivity = {
                    id: data.activity.id,
                    event: data.activity.event_name,
                    email: data.activity.organizer_email,
                    startDate: data.activity.start_date,
                    endDate: data.activity.end_date,
                    status: data.activity.status,
                    createdAt: data.activity.created_at
                        ? new Date(data.activity.created_at)
                              .toISOString()
                              .split('T')[0]
                        : new Date().toISOString().split('T')[0],
                    participants:
                        data.activity.participants || participantsList,
                    googleEventId: data.activity.google_event_id || null,
                };

                setActivities((prev) => [savedActivity, ...prev]);

                setFormData({
                    event: '',
                    email: '',
                    startDate: '',
                    endDate: '',
                    status: '',
                });
                setParticipantsList([]);
                setCurrentParticipant({ name: '', email: '' });
                setIsOpen(false);
            }
        } catch (error: any) {
            console.error('Failed to save activity:', error);
            if (error.response?.data?.message) {
                alert(
                    `Failed to save activity: ${error.response.data.message}`,
                );
            } else {
                alert('Failed to save activity. Check console for details.');
            }
        } finally {
            setIsSubmitting(false); // STOP LOADING
        }
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this activity?')) {
            setActivities(activities.filter((activity) => activity.id !== id));
        }
    };

    const filteredActivities = useMemo(() => {
        return activities.filter((item: any) => {
            const matchesSearch =
                item.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.participants.some(
                    (p: any) =>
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

    useEffect(() => {
        const normalized = activitiess.map((a: any) => ({
            id: a.id,
            event: a.event_name,
            email: a.organizer_email,
            startDate: a.start_date.split(' ')[0],
            endDate: a.end_date.split(' ')[0],
            status: a.status,
            createdAt: a.created_at ? a.created_at.split(' ')[0] : '',
            participants: Array.isArray(a.participants) ? a.participants : [],
            googleEventId: a.google_event_id || null,
        }));
        setActivities(normalized);
    }, [activitiess]);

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

                        <div className="flex flex-wrap items-center gap-2 md:justify-end">
                            <Input
                                placeholder="Search events..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full md:max-w-[200px]"
                            />
                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-[130px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="Sure">Sure</SelectItem>
                                    <SelectItem value="Not Sure">
                                        Not Sure
                                    </SelectItem>
                                    <SelectItem value="Cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Dialog
                                open={isOpen}
                                onOpenChange={(open) => {
                                    setIsOpen(open);

                                    if (!open) {
                                        setFormData({
                                            event: '',
                                            email: '',
                                            startDate: '',
                                            endDate: '',
                                            status: '',
                                        });

                                        setParticipantsList([]);
                                        setCurrentParticipant({
                                            name: '',
                                            email: '',
                                        });
                                    }
                                }}
                            >
                                <DialogTrigger asChild>
                                    <Button className="gap-2">
                                        <Plus className="h-4 w-4" /> Create
                                        Activity
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[500px]">
                                    <form onSubmit={handleSave}>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Create New Activity
                                            </DialogTitle>
                                            <DialogDescription>
                                                Add event details and
                                                participants.
                                            </DialogDescription>
                                        </DialogHeader>

                                        <div className="grid max-h-[60vh] gap-4 overflow-y-auto px-1 py-4">
                                            <div className="grid gap-2">
                                                <label className="text-sm font-medium">
                                                    Event Name
                                                </label>
                                                <Input
                                                    placeholder="Event name"
                                                    required
                                                    value={formData.event}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            event: e.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <label className="text-sm font-medium">
                                                    Organizer Email
                                                </label>
                                                <Input
                                                    placeholder="Email"
                                                    type="email"
                                                    required
                                                    value={formData.email}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            email: e.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="grid gap-2">
                                                    <label className="text-sm font-medium">
                                                        Start Date
                                                    </label>
                                                    <Input
                                                        type="date"
                                                        required
                                                        value={
                                                            formData.startDate
                                                        }
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                startDate:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <label className="text-sm font-medium">
                                                        End Date
                                                    </label>
                                                    <Input
                                                        type="date"
                                                        required
                                                        value={formData.endDate}
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                endDate:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <hr />

                                            <div className="grid gap-2">
                                                <label className="text-sm font-medium">
                                                    Initial Status
                                                </label>
                                                <Select
                                                    value={formData.status}
                                                    onValueChange={(value) =>
                                                        setFormData({
                                                            ...formData,
                                                            status: value,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Select event status" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Sure">
                                                            <div className="flex items-center">
                                                                <span className="mr-2 flex h-2 w-2 rounded-full bg-primary" />
                                                                Sure
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="Not Sure">
                                                            <div className="flex items-center">
                                                                <span className="mr-2 flex h-2 w-2 rounded-full bg-slate-400" />
                                                                Not Sure
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="Cancelled">
                                                            <div className="flex items-center text-destructive">
                                                                <span className="mr-2 flex h-2 w-2 rounded-full bg-destructive" />
                                                                Cancelled
                                                            </div>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <hr />

                                            <div className="space-y-3">
                                                <label className="text-sm font-semibold">
                                                    Invite Participants
                                                </label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="Name"
                                                        value={
                                                            currentParticipant.name
                                                        }
                                                        onChange={(e) =>
                                                            setCurrentParticipant(
                                                                {
                                                                    ...currentParticipant,
                                                                    name: e
                                                                        .target
                                                                        .value,
                                                                },
                                                            )
                                                        }
                                                    />

                                                    <Input
                                                        placeholder="Email"
                                                        type="email"
                                                        value={
                                                            currentParticipant.email
                                                        }
                                                        onChange={(e) =>
                                                            setCurrentParticipant(
                                                                {
                                                                    ...currentParticipant,
                                                                    email: e
                                                                        .target
                                                                        .value,
                                                                },
                                                            )
                                                        }
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="secondary"
                                                        onClick={addParticipant}
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {participantsList.map(
                                                        (p, index) => (
                                                            <Badge
                                                                key={index}
                                                                variant="outline"
                                                                className="flex items-center gap-1 px-2 py-1"
                                                            >
                                                                {p.name} (
                                                                {p.email})
                                                                <button
                                                                    type="button"
                                                                    onClick={(
                                                                        e,
                                                                    ) => {
                                                                        e.stopPropagation();
                                                                        removeParticipant(
                                                                            index,
                                                                        );
                                                                    }}
                                                                    className="ml-1 flex items-center"
                                                                >
                                                                    <X className="h-3 w-3 text-gray-500 hover:text-red-500" />
                                                                </button>
                                                            </Badge>
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex justify-end gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => {
                                                    setIsOpen(false);
                                                    setFormData({
                                                        event: '',
                                                        email: '',
                                                        startDate: '',
                                                        endDate: '',
                                                        status: '',
                                                    });
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="submit"
                                                disabled={isSubmitting}
                                            >
                                                {isSubmitting ? (
                                                    <span className="flex items-center gap-2">
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Saving...
                                                    </span>
                                                ) : (
                                                    'Save Activity'
                                                )}
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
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
                                {filteredActivities.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="py-6 text-center text-muted-foreground"
                                        >
                                            No activities found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredActivities.map((item: any) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">
                                                {item.event}
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {item.email}
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                {item.startDate} to{' '}
                                                {item.endDate}
                                            </TableCell>
                                            <TableCell>
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Badge
                                                            variant="outline"
                                                            className="cursor-pointer hover:bg-slate-100"
                                                        >
                                                            {
                                                                item
                                                                    .participants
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
                                                >
                                                    {item.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {item.createdAt}
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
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
                                                                alert(
                                                                    'Edit logic here',
                                                                )
                                                            }
                                                        >
                                                            <Pencil className="mr-2 h-4 w-4" />{' '}
                                                            Edit Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-red-600"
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
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </AppLayout>
    );
};

export default CalendarOfActivities;
