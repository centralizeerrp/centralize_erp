type StandardType = {
    code: string;
    created_at: string;
    id: number;
    name: string;
    population: number;
    psgc_10_digit_code: string;
    updated_at: string;
};

type RegionsType = StandardType;

type ProvinceType = StandardType & {
    region_id: string;
};

type MunicipalityType = StandardType & {
    province_id: string;
    geo_level: string;
    income_class: string;
};

type BarangayType = StandardType & {
    municipality_id: string;
    urab_rural: string;
};

type FacilityType = {
    id: number;
    code: string;
    facility_name: string;
};

type ParticipantType = {
    // ppARTICIPANT IDDDD
    id?: string;
    first_name: string;
    last_name: string;
    middle_initial: string;
    suffix: string;
    age: number;
    designation: string;
    gender: string;
    email: string;
    facility_name;
    mobile_number: string;

    cpd?: boolean;
    prc_license?: string;
    expiry_date?: string;

    // for cluster assembly/Training type
    cluster_id?: string;
    facility_name?: string;
};
