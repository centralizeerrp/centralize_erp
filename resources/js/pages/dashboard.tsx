import { Head } from '@inertiajs/react';
import Missing from '@/components/missing';

import AppLayout from '@/layouts/app-layout';

export default function Dashboard() {
    return (
        <AppLayout>
            <Head title="Dashboard" />

            <Missing></Missing>
        </AppLayout>
    );
}
