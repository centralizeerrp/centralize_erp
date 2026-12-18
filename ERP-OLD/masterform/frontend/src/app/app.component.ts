import { AfterViewChecked, Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { HttpService } from './shared/services/http.service';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import { faEye, faEyeSlash, faSpinner, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Location } from '@angular/common';
import { filter, tap } from 'rxjs/operators';
import { TermsandConditionsComponent } from './shared/shared-components/termsand-conditions/termsand-conditions.component';
import { DataPrivacyComponent } from './shared/shared-components/data-privacy/data-privacy.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'masterform-client';

  faEye = faEye;
  faEyeSlash = faEyeSlash;
  faTimesCircle = faTimesCircle;
  faSpinner = faSpinner;

  showPrivacyStatement: boolean = false;
  showTermsConditions: boolean = false;
  show_pass: boolean = false;
  isAuthenticated: boolean = true;
  hideLogin: boolean | null = null;
  is_saving: boolean = false;
  auth_error: boolean = false;
  show_form: boolean = false;
  auth_error_message!: string;


  loginForm: FormGroup = new FormGroup({
    email: new FormControl<string| null> (''),
    password: new FormControl<string| null>(''),
  });

  onSubmit() {
    this.auth_error = false;
    this.is_saving = true;

    if(this.loginForm.valid){
      this.http.login(this.loginForm.value).subscribe({
        next: (data: any) => {
          this.http.saveUserToLocalStorage(data.user);
          this.cookieService.set('access_token', data.access_token, { path: '/' });
          this.isAuthenticated = true;
          this.hideLogin = false;

          this.router.navigate(['facilities']);
          // window.location.reload();
        },
        error: err => {
          console.log(err);
          this.auth_error = true;
          this.is_saving = false;
          this.auth_error_message = err.error.message
        }
      });
    }
  }

  navigateTo(name: string) {
    this.router.navigate([name]);
    this.hideLogin = true;
  }

  forgotPass() {
    this.router.navigate(['forgot-password']);
    this.hideLogin = true;
  }

  goRegister() {
    this.router.navigate(['register']);
    this.hideLogin = true;
  }

  get f(): { [key: string]: AbstractControl } {
    return this.loginForm.controls;
  }

  checkAuth(){
    // console.log(this.cookieService.check('access_token'))
    this.hideLogin = this.cookieService.check('access_token');
    this.isAuthenticated = this.cookieService.get('access_token') ? true : false;

    this.show_form = true;
    /* setTimeout(() => {
      this.show_form = true;
    }, 2000); */
  }

  /* navigationEnd$ = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    tap(() => {
      this.checkAuth();
    })
  ); */

  navigationStart$ = this.router.events.pipe(
    filter(event => event instanceof NavigationStart),
    tap(() => {
      this.checkAuth();
    })
  );

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
    private cookieService: CookieService,
    private location: Location,
  ) { }

  ngOnInit(): void {
    this.checkAuth();
    this.navigationStart$.subscribe();

    this.loginForm = this.formBuilder.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(2)]]
    });
  }
}
