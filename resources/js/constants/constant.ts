export const eventType: string[] = [
    'Training',
    'Cluster',
    'Workshop',
    'Meeting',
];
export const initialValue: EventType = {
    name: '',
    start_at: '',
    end_at: '',
    type: 'Training',
    cluster: [
        {
            region: '',
            province: '',
            municipality: '',
            barangay: '',
            cluster_name: '',
            facilities: [],
            address: '',
        },
    ],
    province: '',
    region: '',
    municipality: '',
    barangay: '',
    facility_code: '',
    address: '',
    leader: '',
    position: '',
};
