// Event types

type EventTypeSelection = 'Training' | 'Meeting' | 'Cluster' | 'Workshop';

type ClusterType = {
    region: string;
    province: string;
    municipality: string;
    barangay: string;
    cluster_name: string;
    facilities?: string[];
    address: string;
};

type EventType = {
    name: string;
    start_at: string;
    end_at: string;
    type: EventTypeSelection;
    cluster?: ClusterType[];
    region?: string;
    province?: string;
    municipality?: string;
    barangay?: string;
    facility_code?: string;

    address: string;
    leader: string;
    position: string;
};

type EventListType = EventType & {
    id: number;
    facility: string;
};
