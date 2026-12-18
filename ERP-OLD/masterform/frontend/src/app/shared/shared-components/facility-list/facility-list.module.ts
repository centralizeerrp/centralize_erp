import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FacilityListComponent } from './facility-list.component';
import { FacilityFormComponent } from './modals/facility-form/facility-form.component';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { FacilityStatusFormComponent } from './modals/facility-status-form/facility-status-form.component';


@NgModule({
        imports: [
                CommonModule,
                ReactiveFormsModule,
                FormsModule,
                FontAwesomeModule,
                NgSelectModule,
                NgOptionHighlightModule,
                FacilityListComponent,
                FacilityFormComponent,
                FacilityStatusFormComponent,
                FormsModule,
        ],
        /* providers: [
                provideHttpClient(withInterceptorsFromDi())
        ]  */
})

export class FacilityListModule { }

