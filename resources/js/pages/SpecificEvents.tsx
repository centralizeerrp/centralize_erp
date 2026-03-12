/* eslint-disable @typescript-eslint/no-explicit-any */
import { Head, Link, router } from '@inertiajs/react';
import { Download, Plus, Search } from 'lucide-react';

import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import { route } from 'ziggy-js';

import RenderRegisterForms from '@/components/attendance/forms/render-register-forms';
import InvolvedFacilitiesModal from '@/components/event/involved-facilities-modal';
import { ParticipantTable } from '@/components/event/participant-table';
import { TablePagination } from '@/components/reusable/table-pagination';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import useEventHandler from '@/hooks/eventHandler';
import { participantHandler } from '@/hooks/participantsHandler';

import { usePSGC } from '@/hooks/queries/usePSGC';
import AppLayout from '@/layouts/app-layout';
import { DeleteConfirmation } from '@/components/reusable/delete-modal';

import { CreateEvents } from '@/components/event/create-events';
import { Header } from '@/components/event/header';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';

import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const SpecificEvents = ({ event, eventParticipants, filters, hasExam, exams }: any) => {
    const [isRegistrationModalShown, toggleRegistraionModal] =
        useState<boolean>(false);
    const [isFacilitiesIncludedModalShown, toggleFacilitiesIncludedModal] =
        useState<boolean>(false);

    const [isEditEventShown, toggleEditEvent] = useState<boolean>(false);

    const [isExamsModalOpen, setExamsModalOpen] = useState<boolean>(false);

    const [selectedParticipant, setSelectedParticipant] =
        useState<ParticipantType>();

    const handleEditClick = (participant: ParticipantType) => {
        setSelectedParticipant(participant);
        toggleRegistraionModal(true);
    };

    const {
        participantForm,
        onChangeVal,
        onCreateNewParticipant,
        onUpdateParticipant,
    } = participantHandler({
        event: event,
        setSelectedParticipant: setSelectedParticipant,
        toggleEditModal: toggleRegistraionModal,
        participantId: selectedParticipant?.id,
    });

    const {
        event: currentEvent,
        onChangeInput,
        handleCluster,
        onUpdateEvent,
        handleDelete,
        isDeleteShown,
        toggleDeleteModal,
        eventId,
        setEventId,
        exportXLXS,
    } = useEventHandler();

    console.log('Current Event in SpecificEvents:', currentEvent.data, exams);

    useEffect(() => {
        if (event) {
            currentEvent.setData({
                id: event.id || '',
                name: event.name || '',
                start_at: event.start_at || '',
                end_at: event.end_at || '',
                type: event.type || 'Training',
                clusters: event.clusters || [],
                logo: event.logo || null,
                province: event.province || '',
                region: event.region || '',
                municipality: event.municipality || '',
                barangay: event.barangay || '',
                facility_code: event.facility_code || '',
                address: event.address || '',
                leader: event.leader || '',
                position: event.position || '',
                required_hours: event.required_hours || 0,
                exam_bank: event.exams?.[0]?.bank || '',
                preExamisactive: event.exams?.[0]?.isActive || false,
                postExamisactive: event.exams?.[1]?.isActive || false,
            });
        }
    }, [event]);

    /**
     * IMPORTANT:
     * - Switches must reflect DB values on page load/refresh.
     * - Do NOT update `isActive` just because the page refreshed.
     *
     * So we:
     * 1) Hydrate local switch state from `event.exams` (DB-provided props).
     * 2) Skip posting on initial hydration.
     * 3) Only POST when the user actually toggles and the new value differs from DB.
     */
    const dbPreIsActive = Boolean(event?.exams?.[0]?.isActive);
    const dbPostIsActive = Boolean(event?.exams?.[1]?.isActive);

    const [showPreQr, setShowPreQr] = useState<boolean>(dbPreIsActive);
    const [showPostQr, setShowPostQr] = useState<boolean>(dbPostIsActive);

    const switchesHydratedRef = useRef(false);

    // Re-hydrate if server props change (refresh/navigation)
    useEffect(() => {
        setShowPreQr(dbPreIsActive);
        setShowPostQr(dbPostIsActive);
        switchesHydratedRef.current = true;
    }, [dbPreIsActive, dbPostIsActive]);

    const { regions, provinces, municipalities, barangays, facilities } =
        usePSGC({
            region: currentEvent.data.region,
            province: currentEvent.data.province,
            municipality: currentEvent.data.municipality,
            barangay: currentEvent.data.barangay,
        });

    console.log(showPreQr, showPostQr);
    console.log('from db', dbPreIsActive, dbPostIsActive);

    useEffect(() => {
        if (selectedParticipant) {
            participantForm.setData({
                first_name: selectedParticipant.first_name || '',
                last_name: selectedParticipant.last_name || '',
                middle_initial: selectedParticipant.middle_initial || '',
                suffix: selectedParticipant.suffix || '',
                age: Number(selectedParticipant.age) || 0,
                birthday: selectedParticipant.birthday || '',
                designation: selectedParticipant.designation || '',
                gender: selectedParticipant.gender || '',
                facility_name: selectedParticipant.facility_name || '',
                email: selectedParticipant.email || '',
                mobile_number: selectedParticipant.mobile_number || '',
                cluster_id: selectedParticipant?.cluster_id || '',
                cpd: selectedParticipant?.cpd || false,
                prc_license: selectedParticipant.prc_license || '',
                expiry_date: selectedParticipant.expiry_date || '',
            });
        } else {
            participantForm.reset();
        }
    }, [selectedParticipant]);

    // Search
    const [search, setSearch] = useState(filters.search || '');
    useEffect(() => {
        if ((filters.search ?? '') === search) return;

        const timer = setTimeout(() => {
            router.get(
                route('event.show', { event: event.id }),
                { search },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['eventParticipants', 'filters'],
                },
            );
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    // Verification URLs encoded in QR
    const preVerifyUrl = useMemo(() => {
        return route('exam.verifyParticipantEligibility', {
            eventId: event.id,
            examType: 'pre',
        });
    }, [event.id]);

    const postVerifyUrl = useMemo(() => {
        return route('exam.verifyParticipantEligibility', {
            eventId: event.id,
            examType: 'post',
        });
    }, [event.id]);

    // POST only after hydration AND only if user changed state away from DB value
    useEffect(() => {
        if (!switchesHydratedRef.current) return;
        if (showPreQr === dbPreIsActive) return;

        console.log('isActiveExamLink set to (pre):', showPreQr);

        router.post(
            route('examAttempts.setIsActive', {
                eventId: event.id,
                examType: 'pre',
                isActive: showPreQr ? 1 : 0,
            }),
            {},
            { preserveScroll: true },
        );
    }, [showPreQr, dbPreIsActive, event.id]);

    useEffect(() => {
        if (!switchesHydratedRef.current) return;
        if (showPostQr === dbPostIsActive) return;

        console.log('isActiveExamLink set to (post):', showPostQr);

        router.post(
            route('examAttempts.setIsActive', {
                eventId: event.id,
                examType: 'post',
                isActive: showPostQr ? 1 : 0,
            }),
            {},
            { preserveScroll: true },
        );
    }, [showPostQr, dbPostIsActive, event.id]);

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="flex flex-row items-center justify-between">
                <Header
                    event={event}
                    involvedFacilities={() =>
                        toggleFacilitiesIncludedModal((prev) => !prev)
                    }
                    editEvent={() => toggleEditEvent((prev) => !prev)}
                    deleteEvent={() => {
                        toggleDeleteModal(true);
                        setEventId(event.id);
                    }}
                    exams={() => setExamsModalOpen(true)}
                    hasExam={hasExam}
                />

                <div className="transition-scale mr-5 w-[50%] duration-100 hover:scale-[1.01] md:w-[25%]">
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
                                    value={`${event.id}`}
                                    viewBox={`0 0 256 256`}
                                />
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="mx-3 mt-10">
                <div className="flex flex-row justify-between">
                    <InputGroup className="w-[30%]">
                        <InputGroupInput
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search something!"
                            className="w-full"
                        />
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                    </InputGroup>

                    <div className="mb-2 flex flex-row gap-5">
                        <Button size="lg" onClick={() => exportXLXS(event.id)}>
                            <Download />
                            Download as XLSX
                        </Button>

                        {event.status === 'Upcoming' && (
                            <Button
                                size="lg"
                                onClick={() => {
                                    toggleRegistraionModal((prev) => !prev);
                                    participantForm.reset();
                                }}
                            >
                                <Plus />
                                Add Participant
                            </Button>
                        )}
                    </div>
                </div>

                <Card className="h-fit">
                    <ParticipantTable
                        eventParticipants={eventParticipants.data}
                        event_id={event.id}
                        handleEditClick={handleEditClick}
                        eventType={event.type}
                        event_status={event.status}
                    />
                </Card>

                {/* EXAMS MODAL */}
                <Dialog
                    open={isExamsModalOpen}
                    onOpenChange={() => setExamsModalOpen(false)}
                >
                    <DialogContent className="min-w-[50vw]">
                        <DialogHeader>
                            <DialogTitle>Event Exams</DialogTitle>
                            <DialogDescription>
                                Tap the QR button to open the verification page,
                                or scan it using a phone.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            {/* PRE: switch + card */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between rounded-lg border bg-background px-4 py-3">
                                    <div className="space-y-0.5">
                                        <div className="text-sm font-semibold">
                                            Pre Test QR
                                        </div>
                                        <Label className="text-xs text-muted-foreground">
                                            {showPreQr
                                                ? 'QR code is visible'
                                                : 'QR code is hidden'}
                                        </Label>
                                    </div>

                                    <Switch
                                        checked={showPreQr}
                                        onCheckedChange={setShowPreQr}
                                    />
                                </div>

                                {showPreQr && (
                                    <button
                                        type="button"
                                        onClick={() => router.get(preVerifyUrl)}
                                        className={[
                                            'group w-full rounded-lg border bg-background p-4 text-left transition-colors',
                                            'hover:bg-accent/40 focus:ring-2 focus:ring-ring focus:outline-none',
                                        ].join(' ')}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <div className="text-base font-semibold">
                                                    Pre Test
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    Click to open • Scan to open
                                                    on phone
                                                </div>
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Open
                                            </div>
                                        </div>

                                        <div className="mt-3 rounded-md border bg-background p-3">
                                            <QRCode
                                                size={220}
                                                style={{
                                                    height: 'auto',
                                                    maxWidth: '100%',
                                                    width: '100%',
                                                }}
                                                value={preVerifyUrl}
                                                viewBox="0 0 256 256"
                                            />
                                        </div>
                                    </button>
                                )}
                            </div>

                            {/* POST: switch + card */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between rounded-lg border bg-background px-4 py-3">
                                    <div className="space-y-0.5">
                                        <div className="text-sm font-semibold">
                                            Post Test QR
                                        </div>
                                        <Label className="text-xs text-muted-foreground">
                                            {showPostQr
                                                ? 'QR code is visible'
                                                : 'QR code is hidden'}
                                        </Label>
                                    </div>

                                    <Switch
                                        checked={showPostQr}
                                        onCheckedChange={setShowPostQr}
                                    />
                                </div>

                                {showPostQr && (
                                    <button
                                        type="button"
                                        onClick={() => router.get(postVerifyUrl)}
                                        className={[
                                            'group w-full rounded-lg border bg-background p-4 text-left transition-colors',
                                            'hover:bg-accent/40 focus:ring-2 focus:ring-ring focus:outline-none',
                                        ].join(' ')}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <div className="text-base font-semibold">
                                                    Post Test
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    Click to open • Scan to open
                                                    on phone
                                                </div>
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Open
                                            </div>
                                        </div>

                                        <div className="mt-3 rounded-md border bg-background p-3">
                                            <QRCode
                                                size={220}
                                                style={{
                                                    height: 'auto',
                                                    maxWidth: '100%',
                                                    width: '100%',
                                                }}
                                                value={postVerifyUrl}
                                                viewBox="0 0 256 256"
                                            />
                                        </div>
                                    </button>
                                )}
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* CREATE NEW  OR EDIT PARTICIPANT */}
                <Dialog
                    open={isRegistrationModalShown}
                    onOpenChange={toggleRegistraionModal}
                >
                    <DialogContent className="min-w-[50%]">
                        <form
                            onSubmit={
                                selectedParticipant
                                    ? onUpdateParticipant
                                    : onCreateNewParticipant
                            }
                        >
                            <DialogHeader>
                                <DialogTitle>Add a Participant</DialogTitle>
                                <DialogDescription>
                                    Fill the following fields to a new
                                    participant to the event
                                </DialogDescription>
                            </DialogHeader>

                            {RenderRegisterForms({
                                event_type: event.type,
                                clusters: event.clusters,
                                facility_name: event.facility,
                                participantForm: participantForm,
                                onChangeVal: onChangeVal,
                            }) ?? <p></p>}
                        </form>
                    </DialogContent>
                </Dialog>

                {/* EDIT EVENT MODAL */}
                <CreateEvents
                    eventAction="Updating"
                    isCreateModalShown={isEditEventShown}
                    toggleCreateModal={toggleEditEvent}
                    onSubmit={(e: any) => onUpdateEvent(e)}
                    event={currentEvent.data}
                    onChangeInput={onChangeInput}
                    regions={regions.data}
                    provinces={provinces.data}
                    municipalities={municipalities.data}
                    barangays={barangays.data}
                    facilities={facilities.data}
                    handleCluster={handleCluster}
                    clusters={currentEvent.data.clusters}
                />

                {/* MODALS */}
                <InvolvedFacilitiesModal
                    clusters={event.clusters}
                    isFacilitiesIncludedModalShown={
                        isFacilitiesIncludedModalShown
                    }
                    toggleFacilitiesIncludedModal={
                        toggleFacilitiesIncludedModal
                    }
                />

                {isDeleteShown && (
                    <DeleteConfirmation
                        onAction={() => handleDelete(Number(eventId))}
                        isDeleteShown={isDeleteShown}
                        toggleDeleteModal={toggleDeleteModal}
                    />
                )}

                <TablePagination links={eventParticipants.links} />
            </div>
        </AppLayout>
    );
};

export default SpecificEvents;
//    <div className="mx-10 mt-20 flex flex-col justify-between md:flex-row">
//                 <div className="ml-5 flex flex-1 flex-col items-start justify-center">
//                     <div className="flex flex-row">
//                         <img
//                             src={event.logo}
//                             className="h-25 w-auto rounded-full"
//                         ></img>
//                         <h1 className="scroll-m-20 text-center text-8xl font-extrabold tracking-tight text-balance">
//                             {event.name}
//                         </h1>
//                     </div>

//                     <div className="flex flex-row gap-2">
//                         <Badge className="mt-5">{event.type}</Badge>
//                         <Badge variant="destructive" className="mt-5">
//                             {event.status}
//                         </Badge>
//                     </div>

//                     <div className="mt-5">
//                         {event.type === 'Training' && (
//                             <div className="mb-5 flex flex-row gap-5">
//                                 <Building />
//                                 <p>{event.facility}</p>
//                             </div>
//                         )}
//                         <div className="mb-5 flex flex-row gap-5">
//                             <CalendarCheck2 />
//                             <p>Start Date: {event.start_at}</p>
//                         </div>
//                         <div className="mb-2 flex flex-row gap-5">
//                             <CalendarX2 />
//                             <p>End Date: {event.end_at}</p>
//                         </div>
//                     </div>

//                     <div className="mt-5 flex flex-row gap-3">
//                         {event.status === 'Upcoming' && (
//                             <Button
//                                 variant="default"
//                                 size="lg"
//                                 onClick={() => toggleEditEvent((prev) => !prev)}
//                             >
//                                 <Pencil />
//                                 Edit
//                             </Button>
//                         )}
//                         <Button
//                             variant="destructive"
//                             size="lg"
//                             onClick={() => {
//                                 toggleDeleteModal(true);
//                                 setEventId(event.id);
//                             }}
//                         >
//                             <Trash />
//                             Delete
//                         </Button>

//                         {event.type === 'Cluster' && (
//                             <Button
//                                 size="lg"
//                                 type="button"
//                                 onClick={() =>
//                                     toggleFacilitiesIncludedModal(
//                                         (prev) => !prev,
//                                     )
//                                 }
//                             >
//                                 <Building />
//                                 Involved Facilities
//                             </Button>
//                         )}
//                     </div>
//                 </div>
//                 <div className="transition-scale w-[50%] duration-100 hover:scale-[1.01] md:w-[25%]">
//                     <Card className="transition-bg col-span-1">
//                         <CardContent>
//                             <Link
//                                 href={route('user-register-event.show', {
//                                     eventId: event.id,
//                                 })}
//                             >
//                                 <QRCode
//                                     size={500}
//                                     style={{
//                                         height: 'auto',
//                                         maxWidth: '100%',
//                                         width: '100%',
//                                     }}
//                                     value={`${window.location.href}/register/${event.id}`}
//                                     viewBox={`0 0 256 256`}
//                                 />
//                             </Link>
//                         </CardContent>
//                     </Card>
//                 </div>
//             </div>

//  <Dialog open={isEditEventShown} onOpenChange={toggleEditEvent}>
//                 <DialogContent className="min-w-[50%]">
//                     <form>
//                         <DialogHeader>
//                             <DialogTitle>Edit Event</DialogTitle>
//                             <DialogDescription>
//                                 Edit the following event
//                             </DialogDescription>
//                         </DialogHeader>

//                         <div className="no-scrollbar -mx-4 flex max-h-[50vh] flex-col gap-5 overflow-y-auto px-4">
//                             <Card>
//                                 <CardContent className="flex flex-col gap-5">
//                                     <div className="flex flex-col">
//                                         <Label htmlFor="ename">Name</Label>
//                                         <Input
//                                             value={
//                                                 currentEvent.data.name || ''
//                                             }
//                                             onChange={(
//                                                 e: ChangeEvent<HTMLInputElement>,
//                                             ) =>
//                                                 onChangeInput(
//                                                     'name',
//                                                     e.target.value,
//                                                 )
//                                             }
//                                             id="name"
//                                             name="name"
//                                             required
//                                             className="mt-2 rounded border px-2 py-2 shadow-2xs"
//                                         />
//                                     </div>
//                                     <div className="flex flex-col">
//                                         <Label htmlFor="start_at">
//                                             Start Date
//                                         </Label>
//                                         <Input
//                                             value={
//                                                 currentEvent.data
//                                                     .start_at || ''
//                                             }
//                                             type="date"
//                                             id="start_at"
//                                             name="start_at"
//                                             min={
//                                                 currentEvent.data
//                                                     .start_at || ''
//                                             }
//                                             onChange={(
//                                                 e: ChangeEvent<HTMLInputElement>,
//                                             ) =>
//                                                 onChangeInput(
//                                                     'start_at',
//                                                     e.target.value,
//                                                 )
//                                             }
//                                             required
//                                             className="mt-2 rounded border px-2 py-2 shadow-2xs"
//                                         />
//                                     </div>
//                                     <div className="flex flex-col">
//                                         <Label htmlFor="end_date">
//                                             End Date
//                                         </Label>
//                                         <Input
//                                             value={
//                                                 currentEvent.data.end_at ||
//                                                 ''
//                                             }
//                                             type="date"
//                                             id="end_at"
//                                             name="end_at"
//                                             min={
//                                                 currentEvent.data
//                                                     .start_at || ''
//                                             }
//                                             onChange={(
//                                                 e: ChangeEvent<HTMLInputElement>,
//                                             ) =>
//                                                 onChangeInput(
//                                                     'end_at',
//                                                     e.target.value,
//                                                 )
//                                             }
//                                             required
//                                             className="mt-2 rounded border px-2 py-2 shadow-2xs"
//                                         />
//                                     </div>
//                                     <div className="flex flex-col">
//                                         <Label htmlFor="type">Type</Label>
//                                         <Select
//                                             value={
//                                                 currentEvent.data.type || ''
//                                             }
//                                             required
//                                             name="type"
//                                             onValueChange={(event) =>
//                                                 onChangeInput('type', event)
//                                             }
//                                             disabled={
//                                                 !!currentEvent.data.type
//                                             }
//                                         >
//                                             <SelectTrigger
//                                                 className={`mt-2 rounded border px-2 py-2 text-left ${currentEvent.data.type ? 'cursor-not-allowed' : ''}`}
//                                             >
//                                                 Training
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 {eventType.map(
//                                                     (type: string) => (
//                                                         <option
//                                                             key={type}
//                                                             value={type}
//                                                         >
//                                                             {type}
//                                                         </option>
//                                                     ),
//                                                 )}
//                                             </SelectContent>
//                                         </Select>
//                                     </div>
//                                 </CardContent>
//                             </Card>

//                             {/* Conditional Rendering, Training, Cluster Assembly, Workshop, Meeting   */}

//                             {renderOptions({
//                                 toRender: currentEvent.data.type,
//                                 event: currentEvent.data,
//                                 regions: regions.data ?? [],
//                                 provinces: provinces.data ?? [],
//                                 municipalities: municipalities.data ?? [],
//                                 barangays: barangays.data ?? [],
//                                 facilities: facilities.data ?? [],
//                                 clusters: currentEvent.data.clusters,
//                                 handleCluster: handleCluster,
//                                 onChangeInput: onChangeInput,
//                             }) ?? (
//                                 <>
//                                     <p>No event type selected.</p>
//                                 </>
//                             )}

//                             <Card>
//                                 <CardContent className="flex flex-col gap-5">
//                                     <div className="flex flex-col">
//                                         <Label htmlFor="leader">
//                                             Name of Signatory
//                                         </Label>
//                                         <Input
//                                             id="leader"
//                                             name="leader"
//                                             onChange={(
//                                                 e: ChangeEvent<HTMLInputElement>,
//                                             ) =>
//                                                 onChangeInput(
//                                                     'leader',
//                                                     e.target.value,
//                                                 )
//                                             }
//                                             value={
//                                                 currentEvent.data.leader ||
//                                                 ''
//                                             }
//                                             required
//                                             className="mt-2 rounded border px-2 py-2 shadow-2xs"
//                                             placeholder="Hon. (Name of the Municipal Head)"
//                                         />
//                                     </div>
//                                     <div className="flex flex-col">
//                                         <Label htmlFor="position">
//                                             Position/Designation
//                                         </Label>
//                                         <Input
//                                             id="position"
//                                             name="position"
//                                             onChange={(
//                                                 e: ChangeEvent<HTMLInputElement>,
//                                             ) =>
//                                                 onChangeInput(
//                                                     'position',
//                                                     e.target.value,
//                                                 )
//                                             }
//                                             value={
//                                                 currentEvent.data
//                                                     .position || ''
//                                             }
//                                             required
//                                             className="mt-2 rounded border px-2 py-2 shadow-2xs"
//                                             placeholder="ex. Mayor/Kagawad/Kapitan"
//                                         />
//                                     </div>
//                                 </CardContent>
//                             </Card>
//                         </div>
//                         <DialogFooter>
//                             <DialogClose asChild>
//                                 <Button variant="outline">Cancel</Button>
//                             </DialogClose>
//                             <button onClick={onUpdateEvent} type="submit">
//                                 Update Event
//                             </button>
//                         </DialogFooter>
//                     </form>
//                 </DialogContent>
//             </Dialog>
