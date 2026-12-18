import { FormControl, FormGroup } from "@angular/forms";

export function EquipmentForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id: new FormControl<string|null>(null),
        date_acquired: new FormControl<string|null>(null),
        date_divested: new FormControl<string|null>(null),
        device_type: new FormControl<bigint|null>(null),
        device_brand: new FormControl<bigint|null>(null),
        brand_others: new FormControl<string|null>(null),
        device_specs: new FormControl<string|null>(null),
        quantity: new FormControl<string|null>(null),
    })
}