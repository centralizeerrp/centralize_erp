export const eventType: string[] = [
    'Training',
    'Cluster',
    'Workshop',
    'Meeting',
] as const;
export const initialValue: EventType = {
    id: '',
    name: '',
    start_at: '',
    end_at: '',
    type: '',
    clusters: [
        {
            region: '',
            province: '',
            municipality: '',
            barangay: '',
            cluster_name: '',
            facilities: [],
            address: '',
            logo: null,
        },
    ],
    logo: null,
    province: '',
    region: '',
    municipality: '',
    barangay: '',
    facility_code: '',
    address: '',
    leader: '',
    position: '',
};

export const suffix = [
    'Sr.',
    'Jr.',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
] as const;

export const gender = ['Male', 'Female', 'Others'] as const;

export const designations = [
    'Barangay Health Worker',
    'Clerk',
    'Dental Aide',
    'Dentist',
    'Encoder',
    'Lab Aide',
    'Physician',
    'Medical Technologist',
    'Municipal Social Welfare and Development Officer',
    'Midwife',
    'Nursing Attendant',
    'Nurse Deployment Program',
    'Nutritionists/Dietitians',
    'Public Health Assistant',
    'Pharmacist',
    'Radiologist',
    'Rural Health Midwives Placement Program',
    'Nurse',
    'Sanitary Engineers',
    'Sanitation Inspector',
    "Women and Children's Protection Desk Officer",
    'Facility Owner',
    'Admin Officer',
] as const;

export const choices = ['text', 'radio', 'multiple', 'rating'] as const;
