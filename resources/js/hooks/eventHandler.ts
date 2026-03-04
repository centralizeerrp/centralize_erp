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
            value?: any,
            index?: number,
        ) => {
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

            if (fieldName === 'delete') {
                if (index === 0) {
                    toast.error('Cannot delete first Cluster!');
                    return;
                }

                const newCluster = (event.data.clusters ?? []).filter(
                    (_, i) => i !== index,
                );
                event.setData('clusters', newCluster);
                return;
            }

            if (index === undefined) return;

            const newCluster = (event.data.clusters ?? []).map((cluster, i) => {
                if (i !== index) return cluster;

                if (fieldName === 'region') {
                    return {
                        ...cluster,
                        region: value,
                        province: '',
                        municipality: '',
                        barangay: '',
                        facilities: [],
                    };
                }

                if (fieldName === 'province') {
                    return {
                        ...cluster,
                        province: value,
                        municipality: '',
                        barangay: '',
                        facilities: [],
                    };
                }

                if (fieldName === 'municipality') {
                    return {
                        ...cluster,
                        municipality: value,
                        barangay: '',
                        facilities: [],
                    };
                }

                if (fieldName === 'facilities') {
                    const currentCluster = (cluster.facilities ?? []).map(
                        (f: any) => (typeof f === 'number' ? f : Number(f.id)),
                    );
                    const numericValue = Number(value);

                    if (currentCluster.includes(numericValue)) {
                        return {
                            ...cluster,
                            facilities: currentCluster.filter(
                                (f) => f !== numericValue,
                            ),
                        };
                    }

                    return {
                        ...cluster,
                        facilities: [...currentCluster, numericValue],
                    };
                }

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
            onError: (e) => {
                toast.error('Failed to Create Event!');
                console.log(e);
            },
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

    const exportXLXS = (eventId: number) => {
        // console.log(eventId);
        if (!eventId) {
            toast.error('No eventid');
            return;
        }
        window.location.href = `/event/export/${eventId}`;
    };

    // Exports ALL;
    return {
        exportXLXS,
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
