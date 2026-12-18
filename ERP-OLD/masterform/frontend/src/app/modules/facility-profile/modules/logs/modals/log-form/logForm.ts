import { FormControl, FormGroup } from "@angular/forms";

export function logForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id : new FormControl<string|null>(null),
        // user_id : new FormControl<string|null>(null),
        start_date: new FormControl<string|null>(null),
        end_date: new FormControl<string|null>(null),
        department_id: new FormControl<bigint|null>(null), //
        status_id: new FormControl<bigint|null>(null),
        category_id : new FormControl<bigint|null>(null),
        sub_category_id : new FormControl<bigint|null>(null),
        title: new FormControl<string|null>(null), //
        details: new FormControl<string|null>(null),
        action_feedback: new FormControl<string|null>(null),
        action_partner: new FormControl<string|null>(null)
    })
}
