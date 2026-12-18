import { FormControl, FormGroup } from "@angular/forms";

export function TrainingForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_id : new FormControl<string|null>(null),
        system_id: new FormControl<bigint|null>(null),
        start_date: new FormControl<string| null>('') ,
        end_date: new FormControl<string| null>(''),
    })
}