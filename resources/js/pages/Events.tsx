import { Head, router } from '@inertiajs/react';

import { useEffect, useState } from 'react';
import { ListTable } from '@/components/event/list-table';

import { TablePagination } from '@/components/event/table-pagination';
import { Button } from '@/components/ui/button';

import { Card, CardContent } from '@/components/ui/card';

import { Input } from '@/components/ui/input';

import useEventHandler from '@/hooks/eventHandler';
import { usePSGC } from '@/hooks/queries/usePSGC';
import AppLayout from '@/layouts/app-layout';
import { CreateEvents } from '@/components/event/create-events';
import { route } from 'ziggy-js';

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

    useEffect(() => {
        if ((filters.search ?? '') === search) return;

        const timer = setTimeout(() => {
            router.get(
                route('event.index'),
                {
                    search,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    const [isCreateModalShown, toggleCreateModal] = useState<boolean>(false);
    return (
        <AppLayout>
            <Head title="Events" />
            <div className="my-5 flex flex-row gap-5 px-5">
                <Input
                    name="search_event"
                    className="px-3 py-2"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search something"
                ></Input>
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
