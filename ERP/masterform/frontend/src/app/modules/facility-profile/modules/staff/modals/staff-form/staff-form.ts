import { FormControl, FormGroup } from "@angular/forms";

export function StaffForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id : new FormControl<string|null>(null),
        status_id: new FormControl<bigint|null>(null),
        first_name: new FormControl<string| null>(''),
        middle_name: new FormControl<string| null>(''),
        last_name: new FormControl<string| null>(''),
        suffix_name: new FormControl<string| null>(''),
        email: new FormControl<string| null>(''),
        contact_number: new FormControl<number| null>(null),
        designation: new FormControl<BigInt| null>(null),
        point_person: new FormControl<boolean|null>(null),
        status: new FormControl<bigint|null>(null),
        admin_roles: new FormControl<BigInt| null>(null)
    })
}