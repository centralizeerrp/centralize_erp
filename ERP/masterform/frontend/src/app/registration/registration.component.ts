import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { faEye, faEyeSlash, faSpinner, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import { registerForm } from './registerForm';
import { Router, RouterModule } from '@angular/router';
import { HttpService } from '../shared/services/http.service';
import { forkJoin } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { TermsandConditionsComponent } from '../shared/shared-components/termsand-conditions/termsand-conditions.component';
import { DataPrivacyComponent } from '../shared/shared-components/data-privacy/data-privacy.component';
import { SuccessPromptComponent } from '../shared/shared-components/success-prompt/success-prompt.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-registration',
  standalone: true,
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.scss',
  imports: [RouterModule,
            ReactiveFormsModule,
            FontAwesomeModule,
            CommonModule,
            NgSelectModule,
            TermsandConditionsComponent,
            DataPrivacyComponent,
          
            ],
})
export class RegistrationComponent implements OnInit{


  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
    private toastr: ToastrService
  ) { }


  show_form: boolean = false;
  showPrivacyStatement: boolean = false;
  showTermsConditions: boolean = false;
  loading: boolean = false;
  is_saving: boolean = false;

  isPersonalInfo: boolean = true;
  isSetupAccount: boolean = false;
  isUserRegistration: boolean = true;


  registerForm: FormGroup=registerForm();

  faTimesCircle = faTimesCircle;
  faEye = faEye;
  faEyeSlash = faEyeSlash;
  faSpinner = faSpinner;

  submit_errors: any;

  selectedDepartment: any;
  selectedSuffix: any;
  department_list: any;
  suffix_list: any;

  required_message: string = "Required field";

  show_pass: boolean = false;
  show_pass2: boolean = false;
  showRegisterSuccess: any;


  togglePersonalInfo() {
    this.isUserRegistration = false;
    this.isPersonalInfo = true;
  }

  goSetupAccount() {
    this.isPersonalInfo = false;
    this.isSetupAccount = true;
  }


  togglePrivacyStatementModal() {
    this.showPrivacyStatement = !this.showPrivacyStatement;
  }

  toggleTermsConditionsModal() {
    this.showTermsConditions = !this.showTermsConditions;
  }


  goBack() {
    this.router.navigate(['/']);
  }


  onSubmit() {
    this.is_saving = true;
    this.loading = true;

   /*  console.log(this.registerForm.value); */
      if (!this.registerForm.invalid){
        this.http.post('register', this.registerForm.value).subscribe({
          next: (data:any) => {
        /*     console.log('Registration Successful:', data); */
            this.toastr.success('Registration Successful');
            /* this.attemptLogin(this.registerForm); */
          },
          error: err => {
            console.error('Registration Error:', err);

            this.submit_errors = err.error.errors;
            this.loading = false;
            this.is_saving = false;
            this.toastr.error('Registration Error');

            if (err.status === 422) {
              this.submit_errors = err.error.errors;
          } else {
              this.submit_errors = { general: 'An error occurred. Please try again.' };
          }
            console.log('Form has validation errors.');
          },
          complete: () => console.log('Request Complete')

        })
      } else {
        this.loading = false;
        console.log('Form is invalid');
      }
  }
  

  get f(): { [key: string]: AbstractControl } {
    return this.registerForm.controls;
  }

  get passwordMatchError() {
    return ((this.registerForm.controls['password'].value != this.registerForm.controls['password_confirmation'].value) && this.registerForm.get('password_confirmation')?.touched);
  }

  loadFormLibraries() {
    const getDepartment = this.http.get('libraries/user-department');
    const getSuffix = this.http.get('libraries/suffix-name');

    forkJoin([getDepartment, getSuffix]).subscribe({
      next: ([dataDepartment, dataSuffix]: any) => {
        console.log(dataDepartment, 'lib loaded');
        this.department_list = dataDepartment.data;
        this.suffix_list = dataSuffix.data;

        this.createForm();
      },
      error: err => {
        console.log(err)
      },    complete: () => console.log('complete')
    })
  }



  createForm(){
    this.registerForm = this.formBuilder.nonNullable.group({
          email: ['', [Validators.required, Validators.email]],
          code: [''],
          first_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern('[a-zA-Z][a-zA-Z ]+')]],
          middle_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern('[a-zA-Z][a-zA-Z ]+')]],
          last_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern('[a-zA-Z][a-zA-Z ]+')]],
          suffix_name: [''],
          mobile_number: ['', [Validators.required, Validators.minLength(11), Validators.pattern('[0-9]*')]],
          department_id: ['', Validators.required],
          employee_number: ['', [Validators.required, Validators.pattern('[0-9]*')]],
          password: ['', [Validators.required, Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-_]).{8,}$')]],
          password_confirmation: ['', Validators.required],
          privacy: [false, Validators.requiredTrue]
        }, );
  }


  ngOnInit(): void {
    this.loadFormLibraries();
    console.log(this.loadFormLibraries);

  }
}
