import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { faAdd, faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faCircleNotch, faFilter, faPen } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { StaffFormComponent } from './modals/staff-form/staff-form.component';
import { forkJoin } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpService } from '../../../../shared/services/http.service';

@Component({
  selector: 'app-staff',
  standalone: true,
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss'],
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    StaffFormComponent,
    FormsModule
  ]
})
export class StaffComponent implements OnInit {

  @Input() id: any;

  faAdd = faAdd;
  faPen = faPen;
  faCircleNotch = faCircleNotch;
  faFilter = faFilter;
  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;

  facility!: any;

  item_to_load: string = 'Libraries...'

  designation_list: any;
  suffix_list: any;
  status_list: any;
  roles_list: any;
  
  staff_list: any = [];
  modals: any = [];
  selected_staff: any = {};

  per_page: number = 10;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

 loadFormLibraries() {
    const getDesignation = this.http.get('libraries/staff-designation');
    const getSuffix = this.http.get('libraries/suffix-name');
    const getRoles = this.http.get('libraries/admin-roles');
    const getStatus = this.http.get('libraries/user-status');

    console.log(this.loadFormLibraries, 'library loaded');

    forkJoin([getDesignation, getSuffix, getStatus, getRoles]).subscribe({
      next: ([dataDesignation, dataSuffix, dataStatus, dataRoles]: any) => {
        this.designation_list = dataDesignation.data;
        this.suffix_list = dataSuffix.data;
        this.status_list = dataStatus.data;
        this.roles_list = dataRoles.data;

        this.loadList();
      },
      error: err => console.log(err)
    });
  }

  toggleModal(name: any, data?: {}) {
    this.selected_staff = data ? data : null;

    console.log(this.selected_staff);
    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadList();
  
  }

  loadList(page?: number){
    this.item_to_load = 'Staff...';
    

    let params: any = {facility_id: this.facility, page: page ? page : this.current_page,
      per_page: this.per_page,};


    
    this.http.get('facility-staff', {params}).subscribe({
      next: (data:any) => {
        this.staff_list = data.data;

        console.log(this.staff_list);

        this.current_page = data.meta.current_page;
        this.last_page = data.meta.last_page;
        this.from = data.meta.from;
        this.to = data.meta.to;
        this.total = data.meta.total;

        this.show_form = true;
      },
      error: err => console.log(err)
    })

  }

  show_form = false;
  
  constructor(
    private http: HttpService,
    private router: Router
  ){}
  
  ngOnInit(): void {
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    this.loadFormLibraries();
  }
}
