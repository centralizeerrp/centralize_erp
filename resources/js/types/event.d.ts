// Event types

type EventTypeSelection = 'Training' | 'Meeting' | 'Cluster' | 'Workshop' | '';

type ClusterType = {
    id?: number | null;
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
type AttendanceType = {
    created_at: string;
    date_on: string;
    event_participants_id: number;
    hasAttended: number;
    hours_attended: number;
    // THE ATTENDANCE ID
    id: number;
    updated_at: string;
};

type EagerLoadedParticipantType = {
    age: number;
    created_at: string;
    designaation: string;
    email: string;
    // DIKO ALAM, PWEDE I REMOVE TO
    facility_name: string | null;
    first_name: string;
    last_name: string;
    middle_initial: string;
    gender: string;
    // PARTICIPANT ID
    id: number;
    mobile_number: string;
    suffix: string;
    updated_at: string;
};

type EventParticipantType = {
    attendace_code: string;
    attendances: AttendancType[];
    cluster_id: number | null;
    event_id: number;
    facility_name: string | null;
    //   EVENT PARTICIPANT ID
    id: number;
    image_cert: string | null;
    participant: ParticipantType[];
    participant_id: number;
    registration_id: number;
    total_hours_attended: number;
    updated_at: string;
};
