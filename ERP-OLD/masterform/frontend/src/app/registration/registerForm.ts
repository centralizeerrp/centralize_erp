import { FormControl, FormGroup } from "@angular/forms";

export function registerForm(){
  return new FormGroup ({
    email: new FormControl<string| null>(''),
    code: new FormControl<string| null>(''),
    first_name: new FormControl<string| null>(''),
    middle_name: new FormControl<string| null>(''),
    last_name: new FormControl<string| null>(''),
    suffix_name: new FormControl<string| null>(''),
    mobile_number: new FormControl<number| null>(null),
    department_id: new FormControl<BigInt| null>(null),
    employee_number: new FormControl<number| null>(null),
    password: new FormControl<string| null>(''),
    password_confirmation: new FormControl<string| null>(''),
    privacy: new FormControl<boolean| null>(false),
  })
}