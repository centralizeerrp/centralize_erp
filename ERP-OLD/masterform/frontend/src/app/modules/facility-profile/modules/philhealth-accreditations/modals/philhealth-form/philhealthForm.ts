import { FormControl, FormGroup } from "@angular/forms";

export function PhilhealthForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id : new FormControl<string|null>(null),
        year: new FormControl<string|null>(null),
        category_id: new FormControl<bigint|null>(null),
        doh_status: new FormControl<bigint|null>(null),
        doh_date: new FormControl<string|null>(null),
        doh_date_end: new FormControl<string|null>(null),
        accreditation_status: new FormControl<string|null>(null),
        accreditation_date: new FormControl<string|null>(null),
        accreditation_date_end: new FormControl<string|null>(null),
        cipher_keys: new FormControl<string|null>(null),
        cipher_keys_status: new FormControl<string|null>(null),
        cipher_keys_date: new FormControl<string|null>(null),
        filing_claims_status: new FormControl<string|null>(null),
        accreditation_code: new FormControl<string|null>(null),
        pmcc_no: new FormControl<string|null>(null),
        remarks: new FormControl<string|null>(null),
    })
}