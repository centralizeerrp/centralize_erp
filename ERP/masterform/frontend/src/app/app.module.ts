import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { provideHttpClient, withFetch, HTTP_INTERCEPTORS, HttpClientModule, withInterceptorsFromDi, withInterceptors } from '@angular/common/http';
import { TermsandConditionsComponent } from './shared/shared-components/termsand-conditions/termsand-conditions.component';
import { DataPrivacyComponent } from './shared/shared-components/data-privacy/data-privacy.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { CookieService } from 'ngx-cookie-service';
import { NavbarComponent } from './components/navbar/navbar.component';
import { EmployeeListComponent } from './modules/admin/modules/employee-list/employee-list.component';
import { ToastrModule } from 'ngx-toastr';
import { httpInterceptor } from './shared/interceptor/http/http.interceptor';



@NgModule({
    declarations: [
        AppComponent
    ],
    providers: [
      provideHttpClient(
        withFetch(),
        withInterceptors([httpInterceptor])
      ),
      provideAnimationsAsync(),
      CookieService,
    ],
    bootstrap: [AppComponent],
    imports: [
        BrowserModule,
        BrowserAnimationsModule,
        AppRoutingModule,
        ReactiveFormsModule,
        FormsModule,
        FontAwesomeModule,
        NgSelectModule,
        NavbarComponent,
        TermsandConditionsComponent,
        DataPrivacyComponent,
        EmployeeListComponent,
        ToastrModule.forRoot()
    ]
})
export class AppModule { }
