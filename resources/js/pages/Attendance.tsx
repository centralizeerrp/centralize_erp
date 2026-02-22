/* eslint-disable @typescript-eslint/no-explicit-any */
import { Form, Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Building,
    CalendarCheck2,
    CalendarX2,
    Download,
    Pencil,
    Plus,
    Trash,
    User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import QRCode from 'react-qr-code';
import { route } from 'ziggy-js';
import RenderRegisterForms from '@/components/attendance/forms/render-register-forms';
import InvolvedFacilitiesModal from '@/components/attendance/involved-facilities-modal';
import { ParticipantTable } from '@/components/attendance/participant-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import AppLayout from '@/layouts/app-layout';

type FlashType = {
    success?: string | undefined;
    error?: string | undefined;
};

const Attendance = ({ event, eventParticipants }: any) => {
    const { flash } = usePage<{ flash: FlashType }>().props;
    const [isRegistrationModalShown, toggleRegistraionModal] =
        useState<boolean>(false);
    const [isFacilitiesIncludedModalShown, toggleFacilitiesIncludedModal] =
        useState<boolean>(false);

    const [isEditModalShow, toggleEditModal] = useState<boolean>(false);
    const [selectedParticipant, setSelectedParticipant] =
        useState<ParticipantType>();

    const participantForm = useForm<ParticipantType>();
    const handleEditClick = (participant: ParticipantType) => {
        setSelectedParticipant(participant);
        toggleEditModal(true);
    };
    useEffect(() => {
        if (selectedParticipant) {
            participantForm.setData({
                first_name: selectedParticipant.first_name || '',
                last_name: selectedParticipant.last_name || '',
                middle_initial: selectedParticipant.middle_initial || '',
                suffix: selectedParticipant.suffix || '',
                age: Number(selectedParticipant.age) || 0,
                designation: selectedParticipant.designation || '',
                gender: selectedParticipant.gender || '',
                email: selectedParticipant.email || '',
                mobile_number: Number(selectedParticipant.mobile_number) || 0,
            });
        } else {
            participantForm.reset(); // clear form for "Add Participant"
        }
    }, [participantForm, selectedParticipant]);

    useEffect(() => {
        if (flash.success) {
            toast.success('Event Registered!');
            toggleRegistraionModal((prev) => !prev);

            return;
        }
        if (flash.error) {
            toast.error('Failed to Register!');
            return;
        }
    }, [flash]);
    console.log(eventParticipants.data);

    const onChangeVal = (
        fieldName: keyof ParticipantType,
        value: string | number,
    ) => {
        participantForm.setData(fieldName, value);
    };

    return (
        <AppLayout>
            <Head title="Dashboard" />
            <div className="mx-10 mt-20 flex flex-col justify-between md:flex-row">
                <div className="transition-scale w-[50%] duration-100 hover:scale-[1.01] md:w-[25%]">
                    <Card className="transition-bg col-span-1">
                        <CardContent>
                            <Link
                                href={route('user-register-event.show', {
                                    eventId: event.id,
                                })}
                            >
                                <QRCode
                                    size={500}
                                    style={{
                                        height: 'auto',
                                        maxWidth: '100%',
                                        width: '100%',
                                    }}
                                    value={`${window.location.href}/register/${event.id}`}
                                    viewBox={`0 0 256 256`}
                                />
                            </Link>
                        </CardContent>
                    </Card>
                </div>
                <div className="ml-5 flex flex-1 flex-col items-start justify-center">
                    <h1 className="scroll-m-20 text-center text-8xl font-extrabold tracking-tight text-balance">
                        {event.name}
                    </h1>
                    <div className="flex flex-row gap-2">
                        <Badge className="mt-5">{event.type}</Badge>
                        <Badge variant="destructive" className="mt-5">
                            Finished
                        </Badge>
                    </div>

                    <div className="mt-5">
                        {event.type === 'Training' && (
                            <div className="mb-5 flex flex-row gap-5">
                                <Building />
                                <p>{event.facility}</p>
                            </div>
                        )}
                        <div className="mb-5 flex flex-row gap-5">
                            <CalendarCheck2 />
                            <p>Start Date: {event.start_at}</p>
                        </div>
                        <div className="mb-2 flex flex-row gap-5">
                            <CalendarX2 />
                            <p>End Date: {event.end_at}</p>
                        </div>
                    </div>

                    <div className="mt-5 flex flex-row gap-3">
                        <Button variant="default" size="lg">
                            <Pencil />
                            Edit
                        </Button>
                        <Button variant="destructive" size="lg">
                            <Trash />
                            Delete
                        </Button>

                        {event.type === 'Cluster' && (
                            <Button
                                size="lg"
                                type="button"
                                onClick={() =>
                                    toggleFacilitiesIncludedModal(
                                        (prev) => !prev,
                                    )
                                }
                            >
                                <Building />
                                Involved Facilities
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="mx-3 mt-20">
                <div className="flex flex-row justify-between">
                    <Input
                        placeholder="Search something!"
                        className="w-[30%]"
                    ></Input>

                    <div className="flex flex-row gap-5">
                        <Button size="lg">
                            <Download></Download>
                            Download as XLSX
                        </Button>
                        <Button
                            size="lg"
                            onClick={() => {
                                toggleRegistraionModal((prev) => !prev);
                                participantForm.reset();
                            }}
                        >
                            <Plus></Plus>
                            Add Participant
                        </Button>
                    </div>
                </div>
                <ParticipantTable
                    event={event}
                    eventParticipants={eventParticipants.data}
                    toggleEditModal={toggleEditModal}
                    handleEditClick={handleEditClick}
                ></ParticipantTable>
                <Dialog
                    open={isRegistrationModalShown}
                    onOpenChange={toggleRegistraionModal}
                >
                    <DialogContent className="min-w-[50%]">
                        <Form
                            method="post"
                            action={route('register-event.store', {
                                event: event.id,
                            })}
                        >
                            <DialogHeader>
                                <DialogTitle>Add a Participant</DialogTitle>
                                <DialogDescription>
                                    Fill the following fields to a new
                                    participant to the event
                                </DialogDescription>
                            </DialogHeader>

                            {/* Renders different forms depending on the event_type */}
                            {RenderRegisterForms({
                                event_type: event.type,
                                clusters: event.clusters,
                                facility_name: event.facility,
                                participantForm: participantForm,
                                onChangeVal: onChangeVal,
                            }) ?? <p></p>}

                            <button
                                type="submit"
                                className="mt-3 flex w-full cursor-pointer justify-center gap-2 rounded border bg-white py-2 text-black"
                            >
                                <User></User>
                                Register Participant
                            </button>
                        </Form>
                    </DialogContent>
                </Dialog>
                {/* EDIT MODAL */}
                <Dialog open={isEditModalShow} onOpenChange={toggleEditModal}>
                    <DialogContent className="min-w-[50%]">
                        <Form method="put">
                            <DialogHeader>
                                <DialogTitle>Edit a Participant</DialogTitle>
                                <DialogDescription>
                                    Modify the following fields
                                </DialogDescription>
                            </DialogHeader>

                            {/* Renders different forms depending on the event_type */}
                            {RenderRegisterForms({
                                event_type: event.type,
                                clusters: event.clusters,
                                facility_name: event.facility,

                                participantForm: participantForm,
                                onChangeVal: onChangeVal,
                            }) ?? <p></p>}

                            <button
                                type="submit"
                                className="mt-3 flex w-full cursor-pointer justify-center gap-2 rounded border bg-white py-2 text-black"
                            >
                                <User></User>
                                Update Participant
                            </button>
                        </Form>
                    </DialogContent>
                </Dialog>
                <InvolvedFacilitiesModal
                    clusters={event.clusters}
                    isFacilitiesIncludedModalShown={
                        isFacilitiesIncludedModalShown
                    }
                    toggleFacilitiesIncludedModal={
                        toggleFacilitiesIncludedModal
                    }
                ></InvolvedFacilitiesModal>{' '}
            </div>
        </AppLayout>
    );
};

export default Attendance;
