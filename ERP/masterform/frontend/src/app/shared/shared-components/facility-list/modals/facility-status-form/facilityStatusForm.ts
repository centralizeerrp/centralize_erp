import { FormControl, FormGroup } from "@angular/forms";

export function FacilityStatusForm() {
  return new FormGroup ({
    id: new FormControl<string|null>(null),
    facility_id: new FormControl<string|null>(null),
    status_id: new FormControl<bigint|null>(null),
    date: new FormControl<string|null>(null),
  })
}
