// Event types

type EventTypeSelection = 'Training' | 'Meeting' | 'Cluster' | 'Workshop';

type ClusterType = {
    id?: string | null;
    region: string;
    province: string;
    municipality: string;
    barangay: string;
    cluster_name: string;
    facilities?: number[];
    logo: File | null;
    address: string;
};

type EventType = {
    id?: string;
    name: string;
    start_at: string;
    end_at: string;
    type: EventTypeSelection;
    clusters?: ClusterType[];
    region?: string;
    province?: string;
    municipality?: string;
    barangay?: string;
    facility_code?: string;
    logo: File | null;
    address: string;
    leader: string;
    position: string;
};

type EventListType = EventType & {
    id: number;
    facility: string;
    status?: string;
};

type ReturnedClusterType = {
    id: number;
    cluster_name: string;
    event_id: number;
    cluster_logo: string | null;
    region: string;
    province: string;
    municipality: string;
    barangay: string;
    address: string;
    facilities?: FacilityType[] | undefined;
    created_at: string;
    updated_at: string;
};

type FacilityType = {
    id: number;
    code: string;
    short_code: string;
    facility_name: string;
    region_code: string;
    province_code: string;
    municipality_code: string;
    barangay_code: string;
};
