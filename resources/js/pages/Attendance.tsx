import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { route } from 'ziggy-js';
import AppLayout from '@/layouts/app-layout';
import { ListTable } from '@/components/event/list-table';
import { TablePagination } from '@/components/reusable/table-pagination';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { CalendarCheck2, Search, SlidersHorizontal } from 'lucide-react';

const MiniBadge = ({ children }: { children: React.ReactNode }) => (
    <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
        {children}
    </span>
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Attendance({ eventsList, filters }: any) {
    const [search, setSearch] = useState<string>(filters.search || '');
    const [filterBy, setFilterBy] = useState<string>(filters.filterBy || 'All');
    const [statusBy, setStatusBy] = useState<string>(filters.statusBy || 'All');

    useEffect(() => {
        if (
            (filters.search ?? '') === search &&
            (filters.filterBy ?? 'All') === filterBy &&
            (filters.statusBy ?? 'All') === statusBy
        ) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                route('attendance.index'),
                {
                    search,
                    filterBy,
                    statusBy,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 500);

        return () => clearTimeout(timer);
    }, [search, filterBy, statusBy]);

    return (
        <AppLayout>
            <Head title="Attendance" />

            <div className="flex flex-col gap-6 p-6 md:p-12">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <CalendarCheck2 className="h-6 w-6 text-primary" />
                            <h1 className="text-2xl font-black text-foreground md:text-3xl">
                                Attendance
                            </h1>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Review attendance-eligible events and filter them by
                            type or status.
                        </p>
                    </div>
                </div>

                <Card className="w-full">
                    <CardHeader className="border-b border-border bg-muted/20">
                        <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                                    Filters
                                </CardTitle>
                                <CardDescription>
                                    Search and narrow down the attendance event
                                    list.
                                </CardDescription>
                            </div>

                            <MiniBadge>
                                {eventsList?.data?.length ?? 0} shown
                            </MiniBadge>
                        </div>
                    </CardHeader>

                    <CardContent className="p-4 md:p-5">
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_180px_180px_auto]">
                            <InputGroup>
                                <InputGroupInput
                                    name="search_event"
                                    className="px-3 py-2"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search event name..."
                                />
                                <InputGroupAddon>
                                    <Search className="h-4 w-4" />
                                </InputGroupAddon>
                            </InputGroup>

                            <Select
                                value={filterBy}
                                onValueChange={(e) => setFilterBy(e)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Filter by type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Training">
                                            Training
                                        </SelectItem>
                                        <SelectItem value="Workshop">
                                            Workshop
                                        </SelectItem>
                                        <SelectItem value="Meeting">
                                            Meeting
                                        </SelectItem>
                                        <SelectItem value="Cluster">
                                            Cluster
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <Select
                                value={statusBy}
                                onValueChange={(e) => setStatusBy(e)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Upcoming">
                                            Upcoming
                                        </SelectItem>
                                        <SelectItem value="Finished">
                                            Finished
                                        </SelectItem>
                                        <SelectItem value="Ongoing">
                                            Ongoing
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setFilterBy('All');
                                    setStatusBy('All');
                                }}
                                className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                            >
                                Reset
                            </button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="w-full overflow-hidden">
                    <CardHeader className="border-b border-border bg-muted/20">
                        <div className="space-y-1">
                            <CardTitle className="text-base">
                                Attendance Events
                            </CardTitle>
                            <CardDescription>
                                Review available events for attendance
                                management.
                            </CardDescription>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="max-h-[70vh] overflow-auto px-5">
                            <ListTable
                                actionType="Attendance"
                                eventsList={eventsList.data ?? []}
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-2">
                    <TablePagination links={eventsList.links} />
                </div>
            </div>
        </AppLayout>
    );
}
