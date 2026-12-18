import { FormControl, FormGroup } from "@angular/forms";

export function BillingForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        finance_id: new FormControl<string|null>(null),
        category_id: new FormControl<string|null>(null),
        accreditation_id: new FormControl<string|null>(null),
        amount: new FormControl<number|null>(null),
    })
}