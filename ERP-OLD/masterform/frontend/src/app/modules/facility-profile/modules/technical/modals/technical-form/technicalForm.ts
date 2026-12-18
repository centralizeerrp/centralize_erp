import { FormControl, FormGroup } from "@angular/forms";

export function TechnicalForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id: new FormControl<string|null>(null),
        system_id: new FormControl<bigint|null>(null),
        year: new FormControl<string|null>(null),
        purchased_date: new FormControl<string|null>(null),
        server_password: new FormControl<string|null>(null),
        sql_password: new FormControl<string|null>(null),
        remarks: new FormControl<string|null>(null),
    })
}