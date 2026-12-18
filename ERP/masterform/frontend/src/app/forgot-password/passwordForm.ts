import { FormControl, FormGroup } from "@angular/forms";

export function passwordForm(){
  return new FormGroup ({
    email: new FormControl<string| null>(''),
    code: new FormControl<string| null>(''),
    password: new FormControl<string| null>(''),
    password_confirmation: new FormControl<string| null>(''),
  })
  }
