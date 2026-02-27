/* eslint-disable @typescript-eslint/no-explicit-any */
import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import Missing from '@/components/missing';

const Attendance = () => {
    return (
        <AppLayout>
            <Head title="Attendance" />
            <Missing></Missing>
        </AppLayout>
    );
};

export default Attendance;
