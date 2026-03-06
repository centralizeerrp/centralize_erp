import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupInput } from '@/components/ui/input-group';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { useState } from 'react';
import toast from 'react-hot-toast';

import { motion } from 'motion/react';
import Lottie from 'lottie-react';

// adjust this path to where your lottie json actually lives (match your VerifySurvey)
import success from '../../../lottie/success.json';

type Props = {
  eventId: number;
  examType: 'pre' | 'post';
  examTitle: string;
};

export default function VerifyParticipant({ eventId, examType, examTitle }: Props) {
  const [code, setCode] = useState('');

  const start = () => {
    router.post(
      route('exam.startAttempt', { eventId, examType }),
      { attendance_code: code },
      {
        onError: (e: any) => toast.error(e.attendance_code ?? 'Invalid code'),
      }
    );
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-linear-to-br from-black via-indigo-950 to-purple-950">
      <motion.div
        key="verify-participant"
        initial={{ opacity: 0.1, y: -10, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
      >
        <Card className="px-5 py-6 w-[420px]">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center">
              <Lottie animationData={success} className="h-50 w-auto" />

              <div className="mb-4 text-center">
                <div className="text-white text-lg font-semibold">{examTitle}</div>
                <div className="text-white/70 text-sm">
                  Enter your attendance code to start.
                </div>
              </div>

              <Field className="max-w-sm w-full">
                <FieldLabel>Attendance Code</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter your attendance code"
                  />
                </InputGroup>

                <Button onClick={start} disabled={!code} className="mt-3 w-full">
                  Start
                </Button>
              </Field>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}