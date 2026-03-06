import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import { Switch } from "@/components/ui/switch"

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
    useEffect,
    useMemo,
    useState,
} from 'react';
import { Card, CardContent, CardDescription } from '../ui/card';

import { renderOptions } from './render-options';
import { eventType } from '@/constants/constant';
import { AnimatePresence, motion, scale } from 'motion/react';
import { LucideAlignRight } from 'lucide-react';

type CreateEventsType = {
    isCreateModalShown: boolean;
    toggleCreateModal: Dispatch<SetStateAction<boolean>>;
    onSubmit: (e: any) => void;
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
};

export const CreateEvents = ({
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
    const [[step, direction], setStep] = useState<[number, number]>([0, 1]);
    const [questionBank, setQuestionBank] = useState<boolean>(false);
  

  useEffect(() => {
   const examBank = questionBank ? "private" : "lgu";
  onChangeInput("exam_bank" as any, examBank); 

    console.log(examBank)
  }, [questionBank]);

    const steps = [
        // STEP 1
        <Card className="h-full">
            <CardContent className="flex h-full flex-col gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        value={event.name}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            onChangeInput('name', e.target.value);
                        }}
                        id="name"
                        name="name"
                        required
                        placeholder="Event Name"
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                       <div className="flex items-center space-x-2 mt-2">
                          <Label htmlFor="facility-type">Private Facility</Label>
      <Switch id="facility-type" checked={questionBank} onCheckedChange={() => setQuestionBank(!questionBank)} />
    
    </div>
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="start_at">Start Date</Label>
                    <Input
                        value={event.start_at}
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
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                        value={event.end_at}
                        type="date"
                        id="end_at"
                        name="end_at"
                        disabled={!event.start_at}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput('end_at', e.target.value)
                        }
                        required
                        min={event.start_at || ''}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="type">Type</Label>
                    <Select
                        value={event.type}
                        onValueChange={(value) => onChangeInput('type', value)}
                        required
                        disabled={eventAction === 'Updating'}
                    >
                        <SelectTrigger
                            className={`mt-2 rounded border px-2 py-2 text-left ${eventAction === 'Updating' ? 'cursor-not-allowed' : ''}`}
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
            </CardContent>
        </Card>,
        // STEP 2

        <>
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
        </>,
        // STEP 3
        <Card>
            <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="leader">Name of Signatory</Label>
                    <Input
                        id="leader"
                        name="leader"
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput('leader', e.target.value)
                        }
                        value={event.leader}
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                        placeholder="Hon. (Name of the Municipal Head)"
                    />
                </div>

                <div className="flex flex-col">
                    <Label htmlFor="position">Position/Designation</Label>
                    <Input
                        id="position"
                        name="position"
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            onChangeInput('position', e.target.value)
                        }
                        value={event.position}
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                        placeholder="ex. Mayor/Kagawad/Kapitan"
                    />
                </div>
            </CardContent>
        </Card>,
    ];

    const totalSteps = 3;

    const go = (direction: number) => {
        setStep(([prev]) => {
            // Adds the prev state to the direction the user is going
            const tmp = prev + direction;
            if (tmp < 0 || tmp >= totalSteps) return [prev, 0]; // Makes sures steps (3) does not exceed by just returning the prev value
            return [tmp, direction];
        });
    };

    const stepsVariant = {
        enter: (direction: number) => ({
            x: direction > 0 ? 100 : -100,
            opacity: 0,
        }),
        center: { x: 0, opacity: 1 },
        exit: (direction: number) => ({
            x: direction > 0 ? -100 : 100,
            opacity: 0,
        }),
    };

    const progress = ((step + 1) / totalSteps) * 100;
    return (
        <Dialog open={isCreateModalShown} onOpenChange={toggleCreateModal}>
            <DialogContent className="flex h-[85vh] min-w-[50%] flex-col">
                <form onSubmit={onSubmit} className="flex flex-1 flex-col">
                    <DialogHeader>
                        <DialogTitle>Create Event</DialogTitle>
                        <CardDescription>
                            Fill in the following to create an Event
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
                                ></motion.div>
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
                                disabled={!(step !== 0)}
                            >
                                Prev
                            </Button>

                            <Button
                                type="button"
                                onClick={() => go(1)}
                                disabled={!(step < totalSteps - 1)}
                            >
                                Next
                            </Button>
                        </div>

                        <Button
                            type="submit"
                            disabled={step !== totalSteps - 1}
                        >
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
