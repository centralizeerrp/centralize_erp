import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FacilityProfileComponent } from './facility-profile.component';

const routes: Routes = [
  {
    path: '',
    component: FacilityProfileComponent,
    children: [
      {
        path: 'philhealth',
        loadComponent: () => import('./modules/philhealth-accreditations/philhealth-accreditations.component').then(m => m.PhilhealthAccreditationsComponent)
      },
      {
        path: 'trainings',
        loadComponent: () => import('./modules/trainings/trainings.component').then(m => m.TrainingsComponent)
      },
      {
        path: 'moa',
        loadComponent: () => import('./modules/moa/moa.component').then(m => m.MoaComponent)
      },
      {
        path: 'finance',
        loadComponent: () => import('./modules/finance/finance.component').then(m => m.FinanceComponent)
      },
      {
        path: 'technical',
        loadComponent: () => import('./modules/technical/technical.component').then(m => m.TechnicalComponent)
      },
      {
        path: 'logs',
        loadComponent: () => import('./modules/logs/logs.component').then(m => m.LogsComponent)
      },
      {
        path: 'staff',
        loadComponent: () => import('./modules/staff/staff.component').then(m => m.StaffComponent)
      }
      
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FacilityProfileRoutingModule { }
