import { FormControl, FormGroup } from "@angular/forms";

export function MoaForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id : new FormControl<string|null>(null),
        moa_status: new FormControl<boolean|null>(null),
        backup: new FormControl<boolean|null>(null),
        invalid_moa: new FormControl<boolean|null>(null),
        mayor_signatory : new FormControl<string|null>(null),
        health_officer_signatory : new FormControl<string|null>(null),
        start_date: new FormControl<string| null>('') ,
        notarial_date: new FormControl<string| null>('') ,
        expiry_date: new FormControl<string| null>('') ,
        request_date: new FormControl<string| null>('') ,
        no_file: new FormControl<boolean|null>(null),
    })
}