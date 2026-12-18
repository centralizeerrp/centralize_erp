import { Component, Input, OnInit } from '@angular/core';
import { faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faSearch, faEdit, faAdd, faCircleNotch, faTrashCan, faEllipsisV, faFilter } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../services/http.service';
import { FormBuilder, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FacilityFormComponent } from './modals/facility-form/facility-form.component';
import { Router, RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FacilityStatusFormComponent } from './modals/facility-status-form/facility-status-form.component';
import { SelfUpdaterComponent } from '../self-updater/self-updater.component';


@Component({
  selector: 'app-facility-list',
  standalone: true,
  templateUrl: './facility-list.component.html',
  styleUrl: './facility-list.component.scss',
  imports: [
    CommonModule,
    FontAwesomeModule,
    FacilityFormComponent,
    FacilityStatusFormComponent,
    FormsModule,
    RouterModule
]
})
export class FacilityListComponent implements OnInit {
  @Input() is_admin: any;

  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;
  faSearch = faSearch;
  faEdit = faEdit;
  faAdd = faAdd;
  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;
  faEllipsisV = faEllipsisV;
  faFilter = faFilter;

  constructor(
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
  ) { }


  show_list: boolean = false;

  load_list: boolean = false;

  facility_list: any;
  facility_code: any;

  data: any = [];

  per_page: number = 15;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  modals: any = [];

  facilities: any;
  server_list: any;
  regions: any;
  provinces: any;
  class_list: any;
  statuses: any;
  hpp_list: any;
  tech_list: any;
  staff_list: any;

  loadFacilityUpdate() {
    this.facility_list = (this.facility_list || []).map((facility: any) => {
      if (Array.isArray(facility.facilityUpdate) && facility.facilityUpdate.length) {
        const sorted = [...facility.facilityUpdate].sort((a: any, b: any) =>
          new Date(b.created_at || b.updated_at).getTime() -
          new Date(a.created_at || a.updated_at).getTime()
        );
        facility.latestFacilityUpdate = sorted[0];
      } else {
        facility.latestFacilityUpdate = null;
      }
      return facility;
    });
  }

  getStatusColor(status: number | null): string {
    switch (status) {
      case 1:  // Accepted
        return '#0099FF'; // green
      case 0:  // Rejected
        return '#EB3223'; // red
      case null: // Pending
        return '#FFAC30'; // yellow
      default:
        return '#3F0F88'; // fallback (blue)
    }
  }

  loadFormLibraries() {
    const getFacility = this.http.get('libraries/facilities');
    const getServer = this.http.get('libraries/system');
    const getRegions = this.http.get('libraries/regions', {params:{per_page:'all'}});
    const getProvinces = this.http.get('libraries/provinces', {params:{per_page:'all'}});
    const getClassification = this.http.get('libraries/facility-classification');
    const getStatus = this.http.get('libraries/facility-status');
    const getHpp = this.http.get('user', {params:{department_id:'2', per_page:'all'}});
    const getTech = this.http.get('user', {params:{department_id:'1', per_page:'all'}});
    const getStaff = this.http.get('facility-staff');

    forkJoin([getFacility, getServer, getRegions, getProvinces, getClassification, getStatus, getHpp, getTech, getStaff]).subscribe({
      next: ([dataFacility, dataServer, dataRegions, dataProvinces, dataClassification, dataStatus, dataHpp, dataTech, dataStaff]: any) => {

        this.facilities = dataFacility.data;
        this.server_list = dataServer.data;
        this.regions = dataRegions.data;
        this.provinces = dataProvinces.data;
        this.class_list = dataClassification.data;
        this.statuses = dataStatus.data;
        this.hpp_list = dataHpp.data;
        this.tech_list = dataTech.data;
        this.staff_list = dataStaff.data;

        this.loadFacility();
      },
      error: err => console.log(err)
    })
  }

  selectedRegion: string | null = null;
  selectedProvince: string | null = null;
  selectedSystem: string | null = null;
  selectedStatus: string | null = null;
  selectedHpp: string | null = null;
  selectedTech: string | null = null;
  selectedFacilityUpdateStatus: string | null = 'all';

  loadDemog(loc: any, code: any, include: any) {
    this.http.get('libraries/'+loc+'/'+code,{params:{'include':include, 'per_page':'all'}}).subscribe({
      next: (data: any) =>
        {
        data[include] = data.data[include]
        this.provinces = data[include]
        },
      error: err => console.log(err)
    });
  }

  loadFacility(page?: number){
    this.load_list = false;
    let params: any = {}

    /* params['per_page'] = this.per_page;
    if(page) {params['page'] = page} else {params['page'] = this.current_page}; */
    
    // ✅ If filtering by facility update status, pull all records
    if (this.selectedFacilityUpdateStatus && this.selectedFacilityUpdateStatus !== 'all') {
      params['per_page'] = 'all';
    } else {
      params['per_page'] = this.per_page;
      params['page'] = page ? page : this.current_page;
    }

    if(this.selectedRegion) params['region_code'] = this.selectedRegion;
    if(this.selectedProvince) params['province_code'] = this.selectedProvince;
    if(this.selectedSystem) params['server_version'] = this.selectedSystem;
    if(this.selectedStatus) params['status_id'] = this.selectedStatus;
    if(this.selectedHpp) params['hpp_id'] = this.selectedHpp;
    if(this.selectedTech) params['tech_id'] = this.selectedTech;

    console.log(params);
    this.http.get('facilities', { params }).subscribe({
      next: (data:any=[]) => {
        this.facility_list = data.data;
        console.log(this.facility_list);
        this.loadFacilityUpdate();

        if (this.selectedFacilityUpdateStatus && this.selectedFacilityUpdateStatus !== 'all') {
          this.facility_list = this.facility_list.filter((facility: any) => {
            const status = facility.latestFacilityUpdate?.status;
            if (this.selectedFacilityUpdateStatus === 'pending') {
              return status === null;
            }
            return status == this.selectedFacilityUpdateStatus;
          });
        }

        if (data.meta) {
          this.current_page = data.meta.current_page;
          this.last_page = data.meta.last_page;
          this.from = data.meta.from;
          this.to = data.meta.to;
          this.total = data.meta.total;
        } else {
          this.current_page = 1;
          this.last_page = 1;
          this.from = 1;
          this.to = this.facility_list.length;
          this.total = this.facility_list.length;
        }
        
        this.load_list = true;
      }
    })
    this.load_list = true;
  }

  facility_to_edit: any;

  toggleModal(name: string, data?: {}){
    this.facility_to_edit = data ? data : null;
    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadFacility();
  }

  facility_id: any;

  facilityPartners(facility: any, pluralKey: 'hpps' | 'techs', singularKey: 'hpp' | 'tech'): any[] {
    const list = Array.isArray(facility?.[pluralKey]) ? facility[pluralKey].filter(Boolean) : [];
    if (list.length) {
      return list;
    }
    return facility?.[singularKey] ? [facility[singularKey]] : [];
  }

  partnerDisplayName(user: any): string {
    if (!user) {
      return '-';
    }
    const suffix = user.suffix_name && user.suffix_name !== 'NA' ? ` ${user.suffix_name}` : '';
    return `${user.first_name || ''} ${user.last_name || ''}${suffix}`.trim() || '-';
  }

  facilityProfile(id: any) {
    this.router.navigate(['/facility/', { 'id' : id }]);
  }

  ngOnInit(): void {
    this.loadFormLibraries();
  }
}
