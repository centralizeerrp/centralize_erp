import { FormControl, FormGroup } from "@angular/forms";

export function FacilityForm() {
  return new FormGroup ({
    id: new FormControl<string|null>(null),
    code: new FormControl<string|null>(null),
    record_id: new FormControl<string|null>(null),
    server_version: new FormControl<bigint|null>(null),
    region_code: new FormControl<string|null>(null),
    province_code: new FormControl<string|null>(null),
    municipality_code: new FormControl<string|null>(null),
    barangay_code: new FormControl<string|null>(null),
    address: new FormControl<string|null>(null),
    facility_email: new FormControl<string|null>(null),
    gida: new FormControl<boolean|null>(null),
    barangay_count: new FormControl<string|null>(null),
    population_count: new FormControl<string|null>(null),
    income_class: new FormControl<string|null>(null),
    facility_classification: new FormControl<bigint|null>(null),
    hpp_id: new FormControl<string|null>(null),
    tech_id: new FormControl<string|null>(null),
    hpp_ids: new FormControl<string[]|null>([]),
    tech_ids: new FormControl<string[]|null>([]),
    special: new FormControl<boolean|null>(null),
  })
}
