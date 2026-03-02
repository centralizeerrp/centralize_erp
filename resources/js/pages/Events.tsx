import { Head, router } from '@inertiajs/react';

import { useEffect, useState } from 'react';
import { ListTable } from '@/components/event/list-table';

import { TablePagination } from '@/components/event/table-pagination';
import { Button } from '@/components/ui/button';

import { Card, CardContent } from '@/components/ui/card';

import useEventHandler from '@/hooks/eventHandler';
import { usePSGC } from '@/hooks/queries/usePSGC';
import AppLayout from '@/layouts/app-layout';
import { CreateEvents } from '@/components/event/create-events';
import { route } from 'ziggy-js';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';
import { Search } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Events({ eventsList, filters }: any) {
    // Retrieves data
    const { event, onChangeInput, handleCluster, onSubmit } = useEventHandler();
    const { regions, provinces, municipalities, barangays, facilities } =
        usePSGC({
            region: event.data.region,
            province: event.data.province,
            municipality: event.data.municipality,
            barangay: event.data.barangay,
        });
    const [search, setSearch] = useState<string>(filters.search || '');
    const [filterBy, setFilterBy] = useState<string>(filters.filterBy || 'All');
    const [statusBy, setStatusBy] = useState<string>(filters.statusBy || 'All');
    useEffect(() => {
        if (
            (filters.search ?? '') === search &&
            (filters.filterBy ?? 'All') === filterBy &&
            (filters.statusBy ?? 'All') === statusBy
        )
            return;

        const timer = setTimeout(() => {
            router.get(
                route('event.index'),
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

    const [isCreateModalShown, toggleCreateModal] = useState<boolean>(false);
    return (
        <AppLayout>
            <Head title="Events" />
            <div className="my-5 flex flex-row gap-5 px-5">
                <InputGroup className="">
                    <InputGroupInput
                        name="search_event"
                        className="px-3 py-2"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search something"
                    />
                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                </InputGroup>

                <Select value={filterBy} onValueChange={(e) => setFilterBy(e)}>
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="Filter by.." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="All">All</SelectItem>
                            <SelectItem value="Training">Training</SelectItem>
                            <SelectItem value="Workshop">Workshop</SelectItem>
                            <SelectItem value="Meeting">Meeting</SelectItem>
                            <SelectItem value="Cluster">Cluster</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Select value={statusBy} onValueChange={(e) => setStatusBy(e)}>
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="Filter by.." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="All">All</SelectItem>
                            <SelectItem value="Upcoming">Upcoming</SelectItem>
                            <SelectItem value="Finished">Finished</SelectItem>
                            <SelectItem value="Ongoing">Ongoing</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Button
                    variant="outline"
                    size="default"
                    onClick={() => toggleCreateModal((prev) => !prev)}
                >
                    Create Event
                </Button>
            </div>

            <CreateEvents
                eventAction="Creating"
                isCreateModalShown={isCreateModalShown}
                toggleCreateModal={toggleCreateModal}
                onSubmit={(e: any) => onSubmit(e)}
                event={event.data}
                onChangeInput={onChangeInput}
                regions={regions.data}
                provinces={provinces.data}
                municipalities={municipalities.data}
                barangays={barangays.data}
                facilities={facilities.data}
                handleCluster={handleCluster}
                clusters={event.data.clusters}
            ></CreateEvents>

            <div className="px-5">
                <Card className="">
                    <CardContent>
                        <Card className="px-2">
                            <ListTable
                                actionType="Events"
                                eventsList={eventsList.data ?? []}
                            ></ListTable>
                        </Card>
                    </CardContent>
                </Card>
            </div>

            <TablePagination links={eventsList.links}></TablePagination>
        </AppLayout>
    );
}
