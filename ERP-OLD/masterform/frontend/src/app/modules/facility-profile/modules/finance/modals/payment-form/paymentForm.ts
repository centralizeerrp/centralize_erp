import { FormControl, FormGroup } from "@angular/forms";

export function PaymentForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        finance_id: new FormControl<string|null>(null),
        finance_billing_id: new FormControl<string|null>(null),
        paid_amount: new FormControl<number|null>(null),
        tax_amount: new FormControl<number|null>(null),
        date: new FormControl<string|null>(null),
        remarks: new FormControl<string|null>(null),
    })
}