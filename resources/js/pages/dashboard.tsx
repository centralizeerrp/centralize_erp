import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ChangeEvent, useRef } from 'react';

import { toast } from 'sonner';

import { Html5Qrcode } from 'html5-qrcode';
import { useMutation } from '@tanstack/react-query';
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: 'Dashboard',
    },
];

const Dashboard = ({ eventCount, participantCount, facilityCount }: any) => {
    // Ref use for cleaning
    const inputRef = useRef<HTMLInputElement | null>(null);
    const qr = useMutation({
        mutationKey: ['qr'],
        mutationFn: async (e: ChangeEvent<HTMLInputElement>) => {
            if (!e.target.files || e.target.files.length === 0) return;
            const uploadedQR = e.target.files[0];

            // Create instance of qr reader
            const htmlQrCode = new Html5Qrcode('qr-reader');
            const decoded = await htmlQrCode.scanFile(uploadedQR);
            return decoded;
        },
        onSuccess: (data) => {
            toast.success(`QR Code scanned succesfully!: ${data}`, {
                position: 'top-center',
            });
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        },

        onError: (e) => {
            toast.error('Uploaded image not QR code, please try again.' + e, {
                position: 'top-center',
            });
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        },
    });

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="min-h-screen p-8">
                <div className="mx-auto flex max-w-4xl flex-col gap-6">
                    {/* Page Title */}
                    <Label className="mb-8 text-3xl font-bold">
                        Dashboard Overview
                    </Label>

                    <Input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        id="qr-reader"
                        onChange={qr.mutate}
                    ></Input>
                    {/* Total Events Card */}
                    <div className="flex items-center justify-between rounded-2xl bg-white p-6 shadow-lg transition duration-300 hover:shadow-xl">
                        {/* Left Content */}
                        <div>
                            <p className="text-sm tracking-wide text-gray-500 uppercase">
                                Total Events
                            </p>
                            <h2 className="mt-2 text-4xl font-bold text-gray-900">
                                {eventCount}
                            </h2>
                            <p className="mt-2 text-sm text-green-600">
                                with {participantCount} participants
                            </p>
                        </div>

                        {/* Right Icon */}
                        <div className="rounded-full bg-blue-100 p-4">
                            <svg
                                className="h-8 w-8 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M8 7V3m8 4V3m-9 8h10m-13 8h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* Total Facilities Card */}
                    <div className="flex items-center justify-between rounded-2xl bg-white p-6 shadow-lg transition duration-300 hover:shadow-xl">
                        {/* Left Content */}
                        <div>
                            <p className="text-sm tracking-wide text-gray-500 uppercase">
                                Total Participating Facilities
                            </p>
                            <h2 className="mt-2 text-4xl font-bold text-gray-900">
                                {facilityCount}
                            </h2>
                            <p className="mt-2 text-sm text-green-600">
                                with {participantCount} participants
                            </p>
                        </div>

                        {/* Right Icon */}
                        <div className="rounded-full bg-blue-100 p-4">
                            <svg
                                className="h-8 w-8 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                {/* Building */}
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M3 21V7a2 2 0 012-2h4V3h6v2h4a2 2 0 012 2v14"
                                />

                                {/* Windows */}
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M7 10h2M7 14h2M15 10h2M15 14h2"
                                />

                                {/* Door */}
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10 21v-4h4v4"
                                />

                                {/* Medical Cross */}
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 7v4m-2-2h4"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default Dashboard;
