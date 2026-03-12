import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupInput } from '@/components/ui/input-group';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { motion } from 'motion/react';
import Lottie from 'lottie-react';

import success from '../../../lottie/success.json';

import useQrReader from '@/hooks/queries/useQrReader';

type Props = {
  eventId: number;
  examType: 'pre' | 'post';
  examTitle: string;
  isActive: boolean;
};

export default function ParticipationVerification({ eventId, examType, examTitle, isActive }: Props) {
  const [code, setCode] = useState('');
  const [ready, setReady] = useState(false);

  const proceed = () => {
    const attendance_code = code.trim();
    if (!attendance_code) return;

    router.post(
      route('exam.startAttempt', { eventId, examType }),
      { attendance_code },
      {
        onError: (e: any) => toast.error(e?.attendance_code ?? 'Invalid code'),
      },
    );
  };

  const cancel = () => {
    window.close();
    setTimeout(() => {
      try {
        window.history.back();
      } catch {}
    }, 100);
  };

  const { inputRef, textRef, qr, scanning, startScanner, stopScanner } = useQrReader({
    readerId: 'participation-verification-reader',
    setVerificationCode: (val) => {
      // FIX: val might not be a string (some typings end up as unknown/{}),
      // so coerce safely before calling trim().
      const v = typeof val === 'string' ? val.trim() : String(val ?? '').trim();
      setCode(v);
      setReady(v.length > 0);
    },
  });

  useEffect(() => {
    if (ready) stopScanner();
  }, [ready, stopScanner]);

  return (
   <div className="min-h-dvh w-full bg-linear-to-br from-black via-indigo-950 to-purple-950 px-4 py-6 sm:px-6 sm:py-10">
  {/* Center container (responsive width + safe spacing) */}
  <div className="mx-auto flex min-h-[calc(100dvh-theme(spacing.12))] w-full max-w-xl items-center justify-center">
    <motion.div
      key="participation-verification"
      initial={{ opacity: 0.1, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="w-full"
    >
      {/* Card becomes fluid on small screens, fixed-ish on larger screens */}
      <Card className="w-full max-w-[420px] sm:max-w-[480px] md:max-w-[520px] px-4 py-5 sm:px-6 sm:py-6">
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex flex-col items-center justify-center">
            {/* Lottie scales down/up nicely */}
            <Lottie
              animationData={success}
              className="h-28 w-auto sm:h-36 md:h-40"
            />

            <div className="mb-4 text-center">
              <div className="text-balance text-base font-semibold text-white sm:text-lg">
                {examTitle}
              </div>
              <div className="mt-1 text-pretty text-xs text-white/70 sm:text-sm">
                {isActive
                  ? 'Scan/upload your QR or enter your attendance code, then proceed.'
                  : 'This exam is not currently active.'}
              </div>
            </div>

            {/* CAMERA QR SCANNER */}
            <div className={['w-full', !isActive ? 'hidden' : 'block'].join(' ')}>
              <div
                id="participation-verification-reader"
                className={[
                  'w-full overflow-hidden rounded-md bg-black/30 transition-[height,margin] duration-200',
                  // smaller height on phones, larger on bigger screens
                  scanning ? 'h-[220px] sm:h-[260px] md:h-[280px] mb-4' : 'h-0 mb-0',
                ].join(' ')}
              />

              {/* Buttons stack on mobile, row on sm+ */}
              <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {!scanning ? (
                  <Button type="button" onClick={startScanner} className="w-full">
                    Scan QR
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={stopScanner}
                    className="w-full"
                  >
                    Stop
                  </Button>
                )}

                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => inputRef.current?.click()}
                >
                  Upload QR
                </Button>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={qr.mutate}
                />
              </div>
            </div>

            {/* MANUAL CODE INPUT */}
            <Field className={['w-full', !isActive ? 'hidden' : 'block'].join(' ')}>
              <FieldLabel>Attendance Code</FieldLabel>

              {/* Avoid max-w-sm on small screens; cap only on larger */}
              <div className="w-full sm:mx-auto sm:max-w-sm">
                <InputGroup ref={textRef as any} className="w-full">
                  <InputGroupInput
                    value={code}
                    onChange={(e) => {
                      const v = e.target.value;
                      setCode(v);
                      setReady(v.trim().length > 0);
                    }}
                    placeholder="Enter your attendance code"
                  />
                </InputGroup>

                {/* Buttons stack on mobile, 2 columns on sm+ */}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Button type="button" variant="secondary" onClick={cancel} className="w-full">
                    Cancel
                  </Button>

                  <Button type="button" onClick={proceed} disabled={!ready} className="w-full">
                    Proceed
                  </Button>
                </div>
              </div>
            </Field>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  </div>
</div>
  );
}