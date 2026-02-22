/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/rules-of-hooks */
import { useForm } from '@inertiajs/react';
import type { Dispatch, SetStateAction } from 'react';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';

type ParticpantHandlerType = {
    event: {
        type: string;
        facility: string;
        id: string;
    };
    participantId?: string | undefined;
    toggleEditModal?: Dispatch<SetStateAction<boolean>>;
    setSelectedParticipant?: Dispatch<
        SetStateAction<ParticipantType | undefined>
    >;
};
export const participantHandler = ({
    event,
    participantId,
    toggleEditModal,
    setSelectedParticipant,
}: ParticpantHandlerType) => {
    const participantForm = useForm<ParticipantType>();
    const onChangeVal = (
        fieldName: keyof ParticipantType,
        value: string | number,
    ) => {
        participantForm.setData(fieldName, value);
    };

    const onCreateNewParticipant = (e: any) => {
        e.preventDefault();
        participantForm.transform((dataset) => {
            if (event.type === 'Training') {
                return { ...dataset, facility_name: event.facility };
            }
            return dataset;
        });
        participantForm.post(
            route('register-event.store', { event: event.id }),
            {
                onSuccess: () => {
                    toast.success('User Registered!');

                    return;
                },
                onError: (error) => {
                    console.log(participantForm.data);
                    console.log(error);

                    toast.error('Failed to Register!');
                    return;
                },
            },
        );
    };

    const onUpdateParticipant = (e: any) => {
        e.preventDefault();
        participantForm.transform((dataset) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { facility_name, ...rest } = dataset;
            return rest;
        });

        if (!participantId) {
            toast.error('No participant selected.');
            return;
        }

        console.log(participantId);
        participantForm.put(
            route('update-user.update', {
                participant: participantId,
            }),
            {
                onSuccess: () => {
                    toast.success('User Registered!');
                    if (toggleEditModal) toggleEditModal(false);

                    participantForm.reset();
                    if (setSelectedParticipant)
                        setSelectedParticipant(undefined);
                },
                onError: (error) => {
                    console.log(error);
                    console.log(participantId);
                    toast.error('Failed to Update!');
                    return;
                },
            },
        );
    };
    return {
        onChangeVal,
        onCreateNewParticipant,
        onUpdateParticipant,
        participantForm,
    };
};
