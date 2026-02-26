import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Lottie from 'lottie-react';
import { motion } from 'motion/react';
import { useRef } from 'react';
import QRCode from 'react-qr-code';
import success from '../../lottie/success.json';
import { ClipboardCopy, Download } from 'lucide-react';
import toast from 'react-hot-toast';
const EventQr = ({ participant, attendance_code }: any) => {
    const qrRef = useRef<HTMLDivElement>(null);

    const downloadPng = async () => {
        const svg = qrRef.current?.querySelector('svg');
        if (!svg) return;

        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);

        const svgBlob = new Blob([svgString], {
            type: 'image/svg+xml;charset=utf-8',
        });
        const svgUrl = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = () => {
            const size = 700;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            ctx.drawImage(img, 0, 0, size, size);

            const pngUrl = canvas.toDataURL('image/png');

            const a = document.createElement('a');
            a.href = pngUrl;
            a.download = `QR-${participant.last_name}-${participant.first_name}-${attendance_code}.png`;
            a.click();

            URL.revokeObjectURL(svgUrl);
        };

        img.src = svgUrl;
    };

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(attendance_code);
            toast.success('Attendance code copied!');
        } catch (e) {
            console.error(e);
        }
    };
    return (
        <div className="flex min-h-screen w-screen items-center justify-center bg-linear-to-br from-black via-indigo-950 to-purple-950">
            <motion.div
                key={'show-register'}
                initial={{ opacity: 0.1, y: -10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
            >
                <Card className="">
                    <div className="flex flex-col items-center justify-center">
                        <Lottie
                            animationData={success}
                            className="h-auto w-30"
                        ></Lottie>

                        <Label className="px-5 text-center text-3xl">
                            You've been registered to the event!
                        </Label>
                        <p className="text-sm">
                            Please save this QR code for your attendance
                        </p>
                    </div>
                    <CardContent className="flex flex-col items-center">
                        <Card
                            className="flex flex-row items-center justify-end font-bold"
                            ref={qrRef}
                        >
                            <CardContent>
                                <QRCode value={attendance_code}></QRCode>
                            </CardContent>
                        </Card>
                        <h1 className="my-2 text-lg">
                            {participant.last_name}, {participant.first_name}{' '}
                            {participant.middle_initial}
                        </h1>
                        <div className="flex flex-row gap-5">
                            <Button onClick={downloadPng}>
                                {' '}
                                <Download></Download>
                                Download QR
                            </Button>
                            <Button size="icon" onClick={copyToClipboard}>
                                <ClipboardCopy></ClipboardCopy>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
};

export default EventQr;
