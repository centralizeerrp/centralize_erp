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
import useParticipantActions from '@/hooks/utils/useParticiapantActions.utils';
import AttendanceModal from '@/components/attendance/attendance-modal';
import AttendanceCodeModal from '@/components/event/attendance-code-modal';

import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const SpecificEvents = ({
    event,
    eventParticipants,
    filters,
    hasExam,
}: any) => {
    const [isFacilitiesIncludedModalShown, toggleFacilitiesIncludedModal] =
        useState<boolean>(false);
    const [isEditEventShown, toggleEditEvent] = useState<boolean>(false);
    const [isExamsModalOpen, setExamsModalOpen] = useState<boolean>(false);

    const {
        attendanceModal,
        participantAttendance,
        openAttendance,
        closeAttendance,

        handleDeleteParticipant,
        deleteRequest,
        closeDeleteRequest,
        isDeleteParticipantShown,

        openAttendanceCode,
        closeAttendanceCode,
        attendanceCode,
        attendanceCodeModal,

        handleEditClick,
        closeEditModal,
        isRegistrationModalShown,

        toggleRegistraionModal,
        selectedParticipant,
    } = useParticipantActions();

    const {
        participantForm,
        onChangeVal,
        onCreateNewParticipant,
        onUpdateParticipant,
    } = participantHandler({
        event: event,
        closeEditModal: closeEditModal,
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

        pageOneMissing,
        pageThreeMissing,
        clusterMissing,
        pageTwoMissing,
    } = useEventHandler();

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

    const dbPreIsActive = Boolean(event?.exams?.[0]?.isActive);
    const dbPostIsActive = Boolean(event?.exams?.[1]?.isActive);

    const [showPreQr, setShowPreQr] = useState<boolean>(dbPreIsActive);
    const [showPostQr, setShowPostQr] = useState<boolean>(dbPostIsActive);

    const switchesHydratedRef = useRef(false);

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

    useEffect(() => {
        if (!switchesHydratedRef.current) return;
        if (showPreQr === dbPreIsActive) return;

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
    const regex = window.location.href.match(
        /^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/gim,
    );
    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="w-full overflow-x-hidden px-3 pb-6">
                <div className="mt-5 flex flex-col-reverse gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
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
                    </div>

                    <div className="mx-auto w-full max-w-70 shrink-0 sm:max-w-[320px] lg:mx-0">
                        <Card>
                            <CardContent className="p-4">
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
                                        value={`${regex}/user-register/${event.id}`}
                                        viewBox="0 0 256 256"
                                    />
                                </Link>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="mt-10">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <InputGroup className="w-full lg:max-w-md">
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

                        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            <Button
                                size="lg"
                                onClick={() => exportXLXS(event.id)}
                                className="w-full sm:w-auto"
                            >
                                <Download />
                                Download as XLSX
                            </Button>

                            {event.status === 'Upcoming' && (
                                <Button
                                    size="lg"
                                    className="w-full sm:w-auto"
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

                    <Card className="mt-4 w-full overflow-hidden">
                        <ParticipantTable
                            eventParticipants={eventParticipants.data}
                            handleEditClick={handleEditClick}
                            eventType={event.type}
                            openAttendance={openAttendance}
                            openAttendanceCode={openAttendanceCode}
                            deleteRequest={deleteRequest}
                            event_status={event.status}
                        />
                    </Card>

                    <Dialog
                        open={isExamsModalOpen}
                        onOpenChange={() => setExamsModalOpen(false)}
                    >
                        <DialogContent className="max-h-[90vh] max-w-4xl min-w-7xl overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Event Exams</DialogTitle>
                                <DialogDescription>
                                    Tap the QR button to open the verification
                                    page, or scan it using a phone.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-4 grid gap-4 md:grid-cols-2">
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
                                            onClick={() =>
                                                router.get(preVerifyUrl)
                                            }
                                            className={[
                                                'group w-full rounded-lg border bg-background p-4 text-left transition-colors',
                                                'hover:bg-accent/40 focus:ring-2 focus:ring-ring focus:outline-none',
                                            ].join(' ')}
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="text-base font-semibold">
                                                        Pre Test
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        Click to open • Scan to
                                                        open on phone
                                                    </div>
                                                </div>
                                                <div className="shrink-0 text-xs text-muted-foreground">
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
                                            onClick={() =>
                                                router.get(postVerifyUrl)
                                            }
                                            className={[
                                                'group w-full rounded-lg border bg-background p-4 text-left transition-colors',
                                                'hover:bg-accent/40 focus:ring-2 focus:ring-ring focus:outline-none',
                                            ].join(' ')}
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="text-base font-semibold">
                                                        Post Test
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        Click to open • Scan to
                                                        open on phone
                                                    </div>
                                                </div>
                                                <div className="shrink-0 text-xs text-muted-foreground">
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

                    <Dialog
                        open={isRegistrationModalShown}
                        onOpenChange={closeEditModal}
                    >
                        <DialogContent className="max-h-[90vh] w-[95vw] max-w-3xl overflow-y-auto">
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
                        pageOneMissing={pageOneMissing}
                        pageThreeMissing={pageThreeMissing}
                        clusterMissing={clusterMissing}
                        pageTwoMissing={pageTwoMissing}
                    />

                    <InvolvedFacilitiesModal
                        clusters={event.clusters}
                        isFacilitiesIncludedModalShown={
                            isFacilitiesIncludedModalShown
                        }
                        toggleFacilitiesIncludedModal={
                            toggleFacilitiesIncludedModal
                        }
                    />

                    {isDeleteParticipantShown && (
                        <DeleteConfirmation
                            toggleDeleteModal={() => closeDeleteRequest()}
                            onAction={() => handleDeleteParticipant()}
                            isDeleteShown={isDeleteParticipantShown}
                        />
                    )}

                    {participantAttendance && (
                        <AttendanceModal
                            participantAttendance={participantAttendance}
                            attendanceModal={attendanceModal}
                            toggleAttendanceModal={() => closeAttendance()}
                        />
                    )}

                    {attendanceCode && (
                        <AttendanceCodeModal
                            attendanceCode={attendanceCode}
                            attendanceCodeModal={attendanceCodeModal}
                            toggleAttendanceCodeModal={() => {
                                closeAttendanceCode();
                            }}
                        />
                    )}

                    {isDeleteShown && (
                        <DeleteConfirmation
                            onAction={() => handleDelete(Number(eventId))}
                            isDeleteShown={isDeleteShown}
                            toggleDeleteModal={() =>
                                toggleDeleteModal((prev) => !prev)
                            }
                        />
                    )}

                    <div className="mt-4">
                        <TablePagination links={eventParticipants.links} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default SpecificEvents;
