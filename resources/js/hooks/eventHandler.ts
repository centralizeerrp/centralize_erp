/* eslint-disable @typescript-eslint/no-explicit-any */
import { router, useForm } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import { initialValue } from '@/constants/constant';

const useEventHandler = () => {
    // Form itself
    const event = useForm<EventType>(initialValue);

    // Setters for delete function
    const [isDeleteShown, toggleDeleteModal] = useState<boolean>(false);
    const [eventId, setEventId] = useState<number | null>(null);
    // Handle input change
    const onChangeInput = useCallback(
        (fieldName: keyof EventType, value: any) => {
            // Empties next droptown if new region select

            if (fieldName === 'region') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    region: value,
                    province: '',
                    municipality: '',
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }
            // Empties next droptown if new province select
            if (fieldName === 'province') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    province: value,
                    municipality: '',
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }
            // Empties next droptown if new municipality select
            if (fieldName === 'municipality') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    municipality: value,
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }
            // Add the input to respective field
            console.log(fieldName, value);
            event.setData(fieldName, value);
        },
        [event],
    );

    // Handles cluster types
    const handleCluster = useCallback(
        (
            fieldName: keyof ClusterType | 'addNew' | 'delete',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            value?: any,
            index?: number,
        ) => {
            // adds new block but empty
            if (fieldName === 'addNew') {
                event.setData('clusters', [
                    ...(event.data.clusters ?? []),
                    {
                        id: null,
                        region: '',
                        province: '',
                        municipality: '',
                        barangay: '',
                        cluster_name: '',
                        logo: null,
                        facilities: [],
                        address: '',
                    },
                ]);
                return;
            }

            // Delete cluster block
            if (fieldName === 'delete') {
                // Cant delete first
                if (index === 0) {
                    toast.error('Cannot delete first Cluster!');
                    return;
                }
                // Filter the delete target
                const newCluster = (event.data.clusters ?? []).filter(
                    (_, i) => i !== index,
                );

                event.setData('clusters', newCluster);
                return;
            }

            if (index === undefined || fieldName === undefined) return;
            const newCluster = event.data.clusters?.map((cluster, i) => {
                // If doesnt exist, return
                if (i !== index) return cluster;

                // Updates the facilities per cluster
                if (fieldName === 'facilities') {
                    const currentCluster = (cluster.facilities ?? []).map(
                        (f: any) => (typeof f === 'number' ? f : Number(f.id)),
                    );
                    const numericValue = Number(value);
                    // Check if the selected facility is already included
                    if (currentCluster.includes(value)) {
                        // If true, remove that facility (uncheck)
                        return {
                            ...cluster,
                            facilities: currentCluster.filter(
                                (f) => f !== numericValue,
                            ),
                        };
                    }

                    // Else, add that facility
                    return {
                        ...cluster,
                        facilities: [...currentCluster, value],
                    };
                }

                // Update al lthe fields normally
                return { ...cluster, [fieldName]: value };
            });

            event.setData('clusters', newCluster);
        },

        [event],
    );

    // Handle submit form
    const onSubmit = (e: any) => {
        e.preventDefault();

        // Cleanup before sending
        event.transform((payload) => {
            if (payload.type === 'Cluster') {
                console.log(payload);
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { facility_code, ...rest } = payload;

                return rest;
            }
            if (payload.type === 'Training') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { clusters, ...rest } = payload;
                console.log(rest);
                return rest;
            }
            if (payload.type === 'Workshop' || payload.type === 'Meeting') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { clusters, facility_code, ...rest } = payload;
                console.log(rest);
                return rest;
            }

            return payload;
        });

        event.post('/create-event', {
            // Image upload
            forceFormData: true,
            onSuccess: () => {
                toast.success('Success Create Event!');
                event.reset();
            },
            onError: () => toast.error('Failed to Create Event!'),
        });
    };

    const onUpdateEvent = (e: any) => {
        console.log(event.data);
        e.preventDefault();

        event.transform((payload) => {
            if (payload.type === 'Cluster') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { facility_code, ...rest } = payload;

                return rest;
            }
            if (payload.type === 'Training') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { clusters, ...rest } = payload;
                console.log(rest);
                return rest;
            }
            if (payload.type === 'Workshop' || payload.type === 'Meeting') {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { clusters, facility_code, ...rest } = payload;
                console.log(rest);
                return rest;
            }

            return payload;
        });

        event.put(route('event.update', event.data.id), {
            onSuccess: () => {
                toast.success('Event updated!');
                event.reset();
            },
            onError: (error) => {
                console.log(error);
                toast.error('Failed to Updated!');
            },
        });
    };

    const handleDelete = (eventId: number) => {
        router.delete(route('event.destroy', { eventId: eventId }), {
            onSuccess: () => {
                toast.success('Event Deleted!');
                toggleDeleteModal(false);
            },
        });
    };
    // Exports ALL;
    return {
        event,
        onChangeInput,
        handleCluster,
        onSubmit,
        onUpdateEvent,
        handleDelete,
        isDeleteShown,
        toggleDeleteModal,
        eventId,
        setEventId,
    };
};

export default useEventHandler;
