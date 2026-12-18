import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EmployeeListComponent } from './modules/employee-list/employee-list.component';

@Component({
    selector: 'app-admin',
    standalone: true,
    templateUrl: './admin.component.html',
    styleUrl: './admin.component.scss',
    imports: [
      CommonModule,
      RouterModule
    ]
})
export class AdminComponent implements OnInit {
  routerLink: string | undefined;

  constructor (
    private router: Router,
  ) { }

  togglePage: boolean = false;

  is_admin: boolean = false;
  title: any;

  admin_nav = [
    {title: 'Facility List', route: 'facility-list', icon: 'faFacility'},
    {title: 'Facility List', route: 'facility-list', icon: 'faFacility'},
    {title: 'Facility List', route: 'facility-list', icon: 'faFacility'},
  ]
  facility: any;
  // router: any;

  openFacility(){
    // this.router.navigate(['facility']);
    console.log('geronimo');
  }

 /*  tabloid() {
    var divElement = document.getElementById('viz1739151286654');
    if (!divElement) {
      console.error("Element with ID 'viz1739151286654' not found.");
      return;
    }

    var vizElement = divElement?.getElementsByTagName('object')[0];

    if (divElement.offsetWidth > 800) {
      vizElement.style.width = '1480px';
      vizElement.style.height = '2827px';
    } else if (divElement?.offsetWidth > 500) {
      vizElement.style.width = '1480px';
      vizElement.style.height='2827px';
    } else {
      vizElement.style.width = '100%';
      vizElement.style.height = '5827px';
    }

    var scriptElement = document.createElement('script');
    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';
    vizElement?.parentNode?.insertBefore(scriptElement, vizElement);
  } */

    /* finance */
  tabloid2() {
    var divElement = document.getElementById('viz1747708200889');
    if (!divElement) {
      console.error("Element with ID 'viz1747708200889' not found.");
      return;
    }

    var vizElement = divElement.getElementsByTagName('object')[0];
   if (divElement.offsetWidth > 800) {
    vizElement.style.width = '1480px';
    vizElement.style.height = '2227px';
  } else if (divElement.offsetWidth > 500) {
    vizElement.style.width = '1480px';
    vizElement.style.height = '2227px';
  } else {
    vizElement.style.width = '100%';
    vizElement.style.height = '4027px';
  }


    var scriptElement = document.createElement('script');
    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';
    vizElement?.parentNode?.insertBefore(scriptElement, vizElement);
  }

  /* tech */
  tabloid3() {
    var divElement = document.getElementById('viz1739517229095');
    if (!divElement) {
      console.error("Element with ID 'viz1739517229095' not found.");
      return;
    }

    var vizElement = divElement?.getElementsByTagName('object')[0];

    if (divElement.offsetWidth > 800) {
      vizElement.style.width = '1480px';
      vizElement.style.height = '2627px';
    } else if (divElement.offsetWidth > 500) {
      vizElement.style.width = '1480px';
      vizElement.style.height = '2627px';
    } else {
      vizElement.style.width = '100%';
      vizElement.style.height = '4377px';
    }
  
  


    var scriptElement = document.createElement('script');
    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';
    vizElement?.parentNode?.insertBefore(scriptElement, vizElement);
  }

  main_dashboard() {
    var divElement = document.getElementById('viz1745391678783');
    if (!divElement) {
      console.error("Element with ID 'viz1745391678783' not found.");
      return;
    }

    var vizElement = divElement?.getElementsByTagName('object')[0];

    if (divElement.offsetWidth > 800) {
      vizElement.style.width = '1480px';
      vizElement.style.height = '1027px';
    } else if (divElement?.offsetWidth > 500) {
      vizElement.style.width = '1480px';
      vizElement.style.height='1027px';
    } else {
      vizElement.style.width = '100%';
      vizElement.style.height = '2277px';
    }

    var scriptElement = document.createElement('script');
    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';
    vizElement?.parentNode?.insertBefore(scriptElement, vizElement);
  }

  main_dashboard_2() {
    var divElement = document.getElementById('viz1745458708104');
    if (!divElement) {
      console.error("Element with ID 'viz1745458708104' not found.");
      return;
    }

    var vizElement = divElement?.getElementsByTagName('object')[0];

    if (divElement.offsetWidth > 800) {
      vizElement.style.width = '1480px';
      vizElement.style.height = '2027px';
    } else if (divElement?.offsetWidth > 500) {
      vizElement.style.width = '1480px';
      vizElement.style.height='2027px';
    } else {
      vizElement.style.width = '100%';
      vizElement.style.height = '3527px';
    }

    var scriptElement = document.createElement('script');
    scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';
    vizElement?.parentNode?.insertBefore(scriptElement, vizElement);
  }

  ngOnInit(): void {
      // this.tabloid();
      this.tabloid2();
      this.tabloid3();
      this.main_dashboard();
      this. main_dashboard_2();
  }
}
