import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FacilityProfileRoutingModule } from './facility-profile-routing.module';
import { FacilityProfileComponent } from './facility-profile.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FacilityFormComponent } from '../../shared/shared-components/facility-list/modals/facility-form/facility-form.component';
import { StaffFormComponent } from './modules/staff/modals/staff-form/staff-form.component';
import { PhilhealthFormComponent } from './modules/philhealth-accreditations/modals/philhealth-form/philhealth-form.component';
import { FacilityStatusFormComponent } from "../../shared/shared-components/facility-list/modals/facility-status-form/facility-status-form.component";
import { MoaFormComponent } from './modules/moa/modals/moa-form/moa-form.component';
import { MoaMovementFormComponent } from './modules/moa/modals/moa-form/moa-movement-form/moa-movement-form/moa-movement-form.component';
import { MoaMovementDetailsComponent } from './modules/moa/modals/moa-form/moa-movement-details/moa-movement-details/moa-movement-details.component';
import { MoaGalleryComponent } from './modules/moa/modals/moa-form/moa-gallery/moa-gallery/moa-gallery.component';

@NgModule({
  declarations: [
    FacilityProfileComponent,


  ],
  imports: [
    CommonModule,
    FacilityProfileRoutingModule,
    FontAwesomeModule,
    FacilityFormComponent,
    StaffFormComponent,
    PhilhealthFormComponent,
    FacilityStatusFormComponent,
    MoaFormComponent,
    MoaMovementFormComponent,
    MoaMovementDetailsComponent,
    MoaGalleryComponent,
]
})
export class FacilityProfileModule { }
