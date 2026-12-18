import { FormControl, FormGroup } from "@angular/forms";

export function ModulesForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        facility_training_id : new FormControl<string|null>(null),
        modules: new FormControl<bigint|null>(null),
        module_date: new FormControl<string| null>(''),
        status: new FormControl<boolean|null>(null),
        hpp_id: new FormControl<string|null>(null),
        tech_id: new FormControl<string|null>(null)
    })
}