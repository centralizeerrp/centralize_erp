import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MunicipalityListRoutingModule } from './municipality-list-routing.module';
import { MunicipalityListComponent } from './municipality-list.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MayorsModalComponent } from './modals/mayors-modal/mayors-modal.component';
import { HealthOfficersModalComponent } from './modals/health-officers-modal/health-officers-modal.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    MunicipalityListComponent,
    MayorsModalComponent,
    HealthOfficersModalComponent
  ],
  imports: [
    CommonModule,
    MunicipalityListRoutingModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class MunicipalityListModule { }
