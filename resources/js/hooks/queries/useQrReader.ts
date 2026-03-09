import { useMutation } from '@tanstack/react-query';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { ChangeEvent, Dispatch, SetStateAction, useRef } from 'react';
import { toast } from 'sonner';
import { text } from 'stream/consumers';

type useQrReader = {
    setVerificationCode: Dispatch<SetStateAction<string | undefined>>;
};

const useQrReader = ({ setVerificationCode }: useQrReader) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const textRef = useRef<HTMLDivElement | null>(null);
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
            if (inputRef.current && data && textRef.current) {
                inputRef.current.value = '';
                textRef.current.classList.add(
                    'ring-1',
                    'ring-green-400/70',
                    'border',
                    'border-green-500',
                    'rounded-xl',
                    'bg-green-500/10',

                    'animate-pulse',
                    'transition-all',
                    'duration-300',
                );

                setTimeout(() => {
                    textRef.current?.classList.remove(
                        'ring-1',
                        'ring-green-400/70',
                        'border',
                        'border-green-500',
                        'rounded-xl',
                        'bg-green-500/10',
                        'animate-pulse',
                        'transition-all',
                        'duration-300',
                    );
                }, 1500);
                setVerificationCode(data);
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

    // const qrScanner = useMutation({
    //     mutationKey: ['qrScanner'],
    //     mutationFn: async () => {
    //         const htmlScanner = new Html5Qrcode('qr-reader');

    //         htmlScanner.start()
    //     },
    // });
    return { inputRef, qr, textRef };
};

export default useQrReader;
