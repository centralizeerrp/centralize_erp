import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { HttpService } from '../shared/services/http.service';
import { faArrowLeft, faEye, faEyeSlash, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { Router, RouterModule } from '@angular/router';
import { passwordForm } from './passwordForm';
import { SuccessPromptComponent } from '../shared/shared-components/success-prompt/success-prompt.component';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  imports: [SuccessPromptComponent,
            RouterModule,
            ReactiveFormsModule,
            FontAwesomeModule,
            CommonModule,]
})
export class ForgotPasswordComponent implements OnInit {

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
  ) { }

  faArrowLeft = faArrowLeft;
  faEye = faEye;
  faEyeSlash = faEyeSlash;
  faSpinner = faSpinner;

  isVisible: boolean = true;
  show_pass: boolean = false;
  show_pass2: boolean = false;
  showPasswordReset: any;
  is_saving: boolean = false;
  loading: boolean = false;
  is_sending_code: boolean = false;
  is_sent: boolean = false;

  submit_errors: any;
  send_message: string | null = null;

  passwordForm: FormGroup=passwordForm();

  required_message: string = "Required field";

  sendResetLink(): void {
    const emailControl = this.passwordForm.get('email');
    emailControl?.markAsTouched();

    if (emailControl?.invalid) {
      return;
    }

    this.is_sending_code = true;
    this.send_message = null;
    this.submit_errors = null;

    this.http.post('forgot-password', { email: emailControl?.value }).subscribe({
      next: (data: any) => {
        this.is_sending_code = false;
        this.is_sent = true;
        this.send_message = data?.message || '6-digit reset token sent. Check your email and enter it below.';
      },
      error: err => {
        this.is_sending_code = false;
        this.submit_errors = err.error?.errors || err.error;
        this.send_message = err.error?.message
          || err.error?.errors?.email?.[0]
          || 'Unable to send reset email.';
      }
    });
  }

  onSubmit(){
    this.is_saving = true;
    this.submit_errors = null;

    if(this.passwordForm.valid){
      const payload = {
        email: this.passwordForm.value.email,
        token: this.passwordForm.value.code,
        password: this.passwordForm.value.password,
        password_confirmation: this.passwordForm.value.password_confirmation,
      };

      this.http.post('reset-password', payload).subscribe({
        next: (data: any) => {
          this.is_saving = false;
          this.showPasswordReset = true;
        },
        error: err => {
          this.submit_errors = err.error?.errors || err.error;
          this.is_saving = false;
        }
      })
    } else {
      this.is_saving = false;
    }
  }

  toggleVisibility(): void {
    this.isVisible = !this.isVisible;
  }

  goBack() {
    this.router.navigate(['/']);
  }

  get f(): { [key: string]: AbstractControl } {
    return this.passwordForm.controls;
  }

  get passwordMatchError() {
    return ((this.passwordForm.controls['password'].value != this.passwordForm.controls['password_confirmation'].value) && this.passwordForm.get('password_confirmation')?.touched);
  }

  ngOnInit(): void {
    this.passwordForm = this.formBuilder.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      password:  ['', [Validators.required, Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-_]).{8,}$')]],
      password_confirmation: ['', Validators.required]
    });
  }
}
