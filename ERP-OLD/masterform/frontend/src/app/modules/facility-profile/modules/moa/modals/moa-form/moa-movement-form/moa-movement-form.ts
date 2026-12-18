import { FormControl, FormGroup } from "@angular/forms";

export function MovementForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        moa_id: new FormControl<string|null>(null),
        movement_status: new FormControl<bigint|null>(null),
        sent_date: new FormControl<string| null>('') ,
        received_date: new FormControl<string| null>('') ,
        sent_by: new FormControl<string|null>(null),
        sent_by_others: new FormControl<string|null>(null),
        received_by: new FormControl<string|null>(null),
        received_by_others: new FormControl<string|null>(null),
        sent_by_staff: new FormControl<string|null>(null),
        received_by_staff: new FormControl<string|null>(null),
        tracking_number: new FormControl<string|null>(null),
        final_transaction: new FormControl<boolean|null>(null),
        remarks: new FormControl<string|null>(null),
    })
}