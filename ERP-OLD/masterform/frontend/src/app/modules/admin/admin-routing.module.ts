import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    /* children: [
      {
       // path: 'employee-list',
      //  loadComponent:() => import('./modules/employee-list/employee-list.component').then(m => m.EmployeeListComponent)
        // path: 'staff',
        // loadComponent: () => import('./modules/staff/staff.component').then(m => m.StaffComponent)

        path: 'employee-list',
        loadChildren: () => import('./modules/employee-list/employee-list.component').then(m => m.EmployeeListComponent)
      },
        // {
        //   path: 'admin-settings',
        //   loadComponent: () => import('./modules/admin-settings/settings.component').then(m => m.SettingsComponent)},
    ] */
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }

