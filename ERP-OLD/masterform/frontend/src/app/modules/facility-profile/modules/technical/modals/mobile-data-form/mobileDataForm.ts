import { FormControl, FormGroup } from "@angular/forms";

export function MobileDataForm() {
    return new FormGroup ({
        id: new FormControl<string|null>(null),
        technical_id: new FormControl<string|null>(null),
        data_id: new FormControl<bigint|null>(null),
        data_others: new FormControl<string|null>(null),
        provider_id: new FormControl<bigint|null>(null),
        provider_others: new FormControl<string|null>(null),
        upload_speed: new FormControl<number|null>(null),
        download_speed: new FormControl<number|null>(null),
        ping: new FormControl<number|null>(null),
    })
}