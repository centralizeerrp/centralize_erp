import { useForm } from '@inertiajs/react';
import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { route } from 'ziggy-js';
import { initialValue } from '@/constants/constant';

const useEventHandler = () => {
    const event = useForm<EventType>(initialValue);

    const onChangeInput = useCallback(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (fieldName: keyof EventType, value: any) => {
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

            if (fieldName === 'municipality') {
                event.setData((prev: EventType) => ({
                    ...prev,
                    municipality: value,
                    barangay: '',
                    facility_code: '',
                }));
                return;
            }
            // Add new cluster block, doesnt include any data
            console.log(fieldName, value);
            event.setData(fieldName, value);
        },
        [event],
    );

    const handleCluster = useCallback(
        (
            fieldName: keyof ClusterType | 'addNew' | 'delete',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            value?: any,
            index?: number,
        ) => {
            if (fieldName === 'addNew') {
                event.setData('clusters', [
                    ...(event.data.clusters ?? []),
                    {
                        id: null, // IMPORTANT: marks it as "new" for backend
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

            if (index === undefined || fieldName === undefined) return;

            const newCluster = event.data.clusters?.map((cluster, i) => {
                // If doesnt exist, return
                if (i !== index) return cluster;

                // Updates the facilities per cluster
                if (fieldName === 'facilities') {
                    const currentCluster = cluster.facilities ?? [];
                    console.log(typeof value);
                    // Check if the selected facility is already included
                    if (currentCluster.includes(value)) {
                        // If true, remove that facility (uncheck)
                        return {
                            ...cluster,
                            facilities: currentCluster.filter(
                                (i) => i !== value,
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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onSubmit = (e: any) => {
        e.preventDefault();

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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

    return { event, onChangeInput, handleCluster, onSubmit, onUpdateEvent };
};

export default useEventHandler;
