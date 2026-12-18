import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppComponent } from './app.component';

const routes: Routes = [

  {
    path: '',
    component: AppComponent },
  {
    path: 'register',
    loadComponent: () => import('./registration/registration.component').then(m => m.RegistrationComponent)
  },
  { path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  { path: 'facilities',
    loadComponent: () => import('./shared/shared-components/facility-list/facility-list.component').then(m => m.FacilityListComponent)
  },
  { path: 'facility',
    loadChildren: () => import('./modules/facility-profile/facility-profile.module').then(m => m.FacilityProfileModule)
  },
  { path: 'settings',
    loadChildren: () => import('./modules/settings/settings.module').then(m => m.SettingsModule)},

  { path: 'admin',
    loadComponent: () => import('./modules/admin/admin.component').then(m => m.AdminComponent)},

  { path: 'employee-list',
    loadComponent: () => import('./modules/admin/modules/employee-list/employee-list.component').then(m => m.EmployeeListComponent)
  },
  { path: 'municipalities',
    loadChildren: () => import('./modules/municipality-list/municipality-list.module').then(m => m.MunicipalityListModule)
  },
  { path: 'tech-support',
    loadComponent: () => import('./shared/shared-components/technical-support/technical-support.component').then(m => m.TechnicalSupportComponent)
  },

  { path: 'self-updater/:id',
    loadComponent: () => import('./shared/shared-components/self-updater/self-updater.component').then(m => m.SelfUpdaterComponent)
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true  })],
  exports: [RouterModule]
})

export class AppRoutingModule { }
