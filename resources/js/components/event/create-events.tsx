import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Label } from '@radix-ui/react-label';
import {
    ChangeEvent,
    Dispatch,
    SetStateAction,
    useMemo,
    useState,
} from 'react';
import { Card, CardContent, CardDescription } from '../ui/card';

import { renderOptions } from './render-options';
import { eventType } from '@/constants/constant';
import { AnimatePresence, motion } from 'motion/react';
import { allowNumbersOnly, removeEmojis } from '@/hooks/utils/textRestrictions';
import { toast } from 'sonner';
import { Spinner } from '../ui/spinner';

type CreateEventsType = {
    pageOneMissing: (keyof EventType)[];
    pageTwoMissing: (keyof EventType)[];
    pageThreeMissing: (keyof EventType)[];
    clusterMissing: { index: number; missing: (keyof ClusterType)[] }[];
    isCreateModalShown: boolean;
    toggleCreateModal: Dispatch<SetStateAction<boolean>>;
    onSubmit: (e: any, onSuccessClose?: () => void) => void;
    event: any;
    onChangeInput: (fieldName: keyof EventType, value: any) => void;
    regions: RegionsType[];
    provinces: ProvinceType[];
    municipalities: MunicipalityType[];
    barangays: BarangayType[];
    facilities: FacilityType[];
    handleCluster: (
        fieldName: keyof ClusterType | 'addNew' | 'delete',
        value?: any,
        index?: number,
    ) => void;
    clusters?: any;
    eventAction: 'Updating' | 'Creating';
    eventProcessing: boolean;
};

export const CreateEvents = ({
    pageOneMissing,
    pageTwoMissing,
    clusterMissing,
    eventProcessing,
    regions,
    provinces,
    municipalities,
    barangays,
    facilities,
    isCreateModalShown,
    toggleCreateModal,
    onSubmit,
    event,
    onChangeInput,
    handleCluster,
    clusters,
    eventAction,
}: CreateEventsType) => {
    console.log(event);
    const [[step, direction], setStep] = useState<[number, number]>([0, 1]);

    const totalSteps = 3;

    // ✅ FIX: use `event.type` (not an undefined `type`)
    const isExamBankAllowed = useMemo(() => {
        return event?.type === 'Cluster' || event?.type === 'Training';
    }, [event?.type]);

    const go = (dir: number) => {
        const nextStep = step + dir;
        if (nextStep < 0 || nextStep >= totalSteps) return;

        if (dir > 0) {
            if (step === 0 && pageOneMissing.length > 0) {
                toast.error(
                    `${pageOneMissing.length} required field(s) are missing!`,
                    {
                        description: pageOneMissing.join(', '),
                    },
                );
                return;
            }

            if (
                step === 1 &&
                pageTwoMissing.length > 0 &&
                (event.type === 'Workshop' ||
                    event.type === 'Meeting' ||
                    event.type === 'Training' ||
                    event.type === 'Cluster')
            ) {
                toast.error(
                    `${pageTwoMissing.length} required field(s) are missing!`,
                    {
                        description: pageTwoMissing.join(', '),
                        classNames: {
                            description: 'text-red-500',
                        },
                    },
                );
                return;
            }

            if (step === 1 && event.type === 'Cluster') {
                const firstInvalidCluster = clusterMissing.find(
                    (item) => item.missing.length > 0,
                );

                if (firstInvalidCluster) {
                    toast.error('Some cluster fields are missing!', {
                        description: `Cluster ${firstInvalidCluster.index + 1}: ${firstInvalidCluster.missing.join(', ')}`,
                    });
                    return;
                }
            }
        }

        setStep([nextStep, dir]);
    };
    const stepsVariant = {
        enter: (dir: number) => ({
            x: dir > 0 ? 100 : -100,
            opacity: 0,
        }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({
            x: dir > 0 ? -100 : 100,
            opacity: 0,
        }),
    };

    const progress = ((step + 1) / totalSteps) * 100;
    const handleOpenChange = (open: boolean) => {
        toggleCreateModal(open);
        if (!open) {
            setStep([0, 1]);
        }
    };
    const steps = [
        // STEP 1
        <Card key="step-1" className="h-full">
            <CardContent className="flex h-full flex-col gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        value={event.name}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            onChangeInput('name', removeEmojis(e.target.value));
                        }}
                        id="name"
                        name="name"
                        required
                        placeholder="Event Name"
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>

                <div className="flex flex-col">
                    <Label htmlFor="start_at">Start Date</Label>
                    <Input
                        value={
                            event.start_at
                                ? String(event.start_at).split('T')[0]
                                : ''
                        }
                        type="date"
                        id="start_at"
                        name="start_at"
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput('start_at', e.target.value)
                        }
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>

                <div className="flex flex-col">
                    <Label htmlFor="end_at">End Date</Label>
                    <Input
                        value={
                            event.end_at
                                ? String(event.end_at).split('T')[0]
                                : ''
                        }
                        type="date"
                        id="end_at"
                        name="end_at"
                        disabled={!event.start_at}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput('end_at', e.target.value)
                        }
                        required
                        min={String(event.start_at).split('T')[0] || ''}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>

                <div className="flex flex-col">
                    <Label htmlFor="type">Type</Label>
                    <Select
                        value={event.type}
                        onValueChange={(value) => {
                            onChangeInput('type', value);

                            // ✅ Optional but recommended:
                            // when switching to a type that shouldn't have exam_bank,
                            // clear it so validation doesn't break.
                            if (value !== 'Cluster' && value !== 'Training') {
                                onChangeInput('exam_bank', '');
                            }
                        }}
                        required
                        disabled={eventAction === 'Updating'}
                    >
                        <SelectTrigger
                            className={`mt-2 rounded border px-2 py-2 text-left ${
                                eventAction === 'Updating'
                                    ? 'cursor-not-allowed'
                                    : ''
                            }`}
                        >
                            <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                            {eventType.map((type: string) => (
                                <SelectItem key={type} value={type}>
                                    {type}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {isExamBankAllowed && (
                    <div className="mt-2 flex flex-col space-y-2">
                        <Label htmlFor="exam_bank" className="place-self-start">
                            Exam Type
                        </Label>

                        <Select
                            value={event.exam_bank ?? ''}
                            onValueChange={(value) =>
                                onChangeInput('exam_bank', value)
                            }
                            required
                        >
                            <SelectTrigger className="mt-2 rounded border px-2 py-2 text-left">
                                <SelectValue placeholder="Select Exam Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="private">
                                    Private Facility Exam
                                </SelectItem>
                                <SelectItem value="lgu">
                                    RHU/CHC Exam
                                </SelectItem>
                                <SelectItem value="specialized">
                                    Specialized Facility Exam
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </CardContent>
        </Card>,

        // STEP 2
        <div key="step-2">
            {renderOptions({
                toRender: event.type,
                event: event,
                regions: regions ?? [],
                provinces: provinces ?? [],
                municipalities: municipalities ?? [],
                barangays: barangays ?? [],
                facilities: facilities ?? [],
                clusters: clusters,
                handleCluster: handleCluster,
                onChangeInput: onChangeInput,
            }) ?? (
                <Card>
                    <CardContent>
                        <p>No event type selected.</p>
                    </CardContent>
                </Card>
            )}
        </div>,

        // STEP 3
        <Card key="step-3">
            <CardContent className="flex flex-col gap-5">
                {event.type !== 'Cluster' && (
                    <>
                        <div className="flex flex-col">
                            <Label htmlFor="leader">Name of Signatory</Label>
                            <Input
                                id="leader"
                                name="leader"
                                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    onChangeInput(
                                        'leader',
                                        removeEmojis(e.target.value),
                                    )
                                }
                                value={event.leader}
                                required
                                className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                placeholder="Hon. (Name of the Municipal Head)"
                            />
                        </div>

                        <div className="flex flex-col">
                            <Label htmlFor="position">
                                Position/Designation
                            </Label>
                            <Input
                                id="position"
                                name="position"
                                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    onChangeInput(
                                        'position',
                                        removeEmojis(e.target.value),
                                    )
                                }
                                value={event.position}
                                required
                                className="mt-2 rounded border px-2 py-2 shadow-2xs"
                                placeholder="ex. Mayor/Kagawad/Kapitan"
                            />
                        </div>
                    </>
                )}

                <div className="flex flex-col">
                    <Label htmlFor="required_hours">
                        Required Number of Hours
                    </Label>
                    <Input
                        id="required_hours"
                        type="number"
                        name="required_hours"
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput(
                                'required_hours',
                                allowNumbersOnly(e.target.value),
                            )
                        }
                        value={event.required_hours}
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                        placeholder="ex. 8"
                    />
                </div>
            </CardContent>
        </Card>,
    ];

    return (
        <Dialog open={isCreateModalShown} onOpenChange={handleOpenChange}>
            <DialogContent
                className="flex h-[85vh] min-w-[50%] flex-col"
                // onInteractOutside={(e) => e.preventDefault()}
            >
                <form
                    onSubmit={(e) => onSubmit(e, () => handleOpenChange(false))}
                    className="flex flex-1 flex-col"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {eventAction === 'Updating'
                                ? 'Update Event'
                                : 'Create Event'}
                        </DialogTitle>
                        <CardDescription>
                            Fill in the following to {eventAction.toLowerCase()}{' '}
                            an Event
                        </CardDescription>

                        {eventAction === 'Creating' && (
                            <div className="mx-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                                <motion.div
                                    initial={false}
                                    className="h-full bg-green-300"
                                    animate={{ width: `${progress}%` }}
                                    transition={{
                                        duration: 0.35,
                                        ease: 'easeInOut',
                                    }}
                                />
                            </div>
                        )}
                    </DialogHeader>

                    <div className="flex-1 overflow-hidden px-4 py-2">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={step}
                                custom={direction}
                                variants={stepsVariant}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: 0.1, ease: 'linear' }}
                            >
                                {steps[step]}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="flex flex-row justify-between px-3">
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>

                        <div className="flex flex-row gap-5">
                            <Button
                                type="button"
                                onClick={() => go(-1)}
                                disabled={step === 0 || eventProcessing}
                            >
                                Prev
                            </Button>

                            <Button
                                type="button"
                                onClick={() => go(1)}
                                disabled={
                                    step >= totalSteps - 1 || eventProcessing
                                }
                            >
                                Next
                            </Button>
                        </div>

                        <Button
                            type="submit"
                            disabled={
                                step !== totalSteps - 1 || eventProcessing
                            }
                        >
                            {eventProcessing && <Spinner></Spinner>}
                            {eventAction === 'Updating'
                                ? 'Update Event'
                                : 'Create Event'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
