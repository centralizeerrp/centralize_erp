import { FormControl, FormGroup } from "@angular/forms";

export function FinanceForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id: new FormControl<string|null>(null),
        moa_id: new FormControl<string|null>(null),
        start_date: new FormControl<string|null>(null),
        end_date: new FormControl<string|null>(null),
        remarks: new FormControl<string|null>(null),
        status: new FormControl<string|null>(null),
    })
}