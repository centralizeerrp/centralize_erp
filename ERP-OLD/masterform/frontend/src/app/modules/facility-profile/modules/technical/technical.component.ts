import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { HttpService } from '../../../../shared/services/http.service';
import { forkJoin } from 'rxjs';
import { faAdd, faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faEye, faEyeSlash, faPrint, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { TechnicalFormComponent } from './modals/technical-form/technical-form.component';
import { EquipmentFormComponent } from './modals/equipment-form/equipment-form.component';
import { InternetFormComponent } from './modals/internet-form/internet-form.component';
import { MobileDataFormComponent } from './modals/mobile-data-form/mobile-data-form.component';

@Component({
  selector: 'app-technical',
  standalone: true,
  templateUrl: './technical.component.html',
  styleUrl: './technical.component.scss',
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    TechnicalFormComponent,
    EquipmentFormComponent,
    InternetFormComponent,
    MobileDataFormComponent,
  ]
})
export class TechnicalComponent implements OnInit {

  constructor (
    private http: HttpService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  faAdd = faAdd;
  faPrint = faPrint;
  faTrashCan = faTrashCan;
  faEyeSlash = faEyeSlash;
  faEye = faEye;
  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;
  
  facility!: string;
  facility_details: any = [];
  facility_code: any;
  technical_details: any = [];
  technical_equipment_details: any = [];

  system_list: any = [];
  version_list: any = [];
  device_brand_list: any = [];
  device_type_list: any = [];
  internet_list: any = [];
  internet_provider_list: any = [];
  data_list: any = [];
  data_provider_list: any = [];

  item_to_load: string = 'Libraries...'
  load_list: boolean = false;
  show_pass: boolean = false;

  desktop_count!: number;
  tablet_count!: number;
  laptop_count!: number;
  router_count!: number;

  years: any = [];

  accordions: any = [];
  selected_technical: any = [];
  modals: any = [];
  technical_to_edit: any = [];
  technical_id!: string;

  internet_to_edit: any = [];
  data_to_edit: any = [];

  technical_year: any = [];
  technical_list: any = [];

  selected_technical_details: any = [];

  is_saving: boolean = false;

  per_page: number = 10;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  toggle(name: number) {
    this.accordions[name] = !this.accordions[name];
  }

  toggleModal(name: string, data?: {}){
    console.log(data)
    this.selected_technical = data ? data : null;

    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadTechnical(); this.loadEquipment(undefined, true);
  }

  onDelete(data: any){
    console.log(data)
    this.is_saving = true;

    this.http.delete('technical-equipment/', data.id).subscribe({
      next: () => {
        this.is_saving = false;
        this.loadFormLibraries();
        this.loadEquipment(undefined, true);
      },
      error: err => console.log(err)
    })
  }

  filterAccreditation(data: any = []) {
    // sort by year
    this.technical_list = data.sort((a:any, b:any) => b.year - a.year);

    // group philhealth accreditation by year
    this.technical_list = Array.from(new Set(data.map((s: { year: string; }) => s.year)))
      .map(tech_year => {
        return {
          year: tech_year,
          system: data.filter((s: { year: string; }) => s.year === tech_year).map((edition:any) => edition)
        }
      })
      console.log(this.technical_list)
  }

  generateYear(){
    let current_year =  formatDate(new Date(), 'yyyy', 'en', 'Asia/Manila');
    let date = parseInt(current_year);
    for(let year = date; year > 2007; year--) {
      this.years.push(year);
    }
  }

  loadTechnical() {
    this.item_to_load = "Modules...";
    let params: any = {facility_id: this.facility};

    this.http.get('technical', {params}).subscribe({
      next: (data:any = []) => {
      this.filterAccreditation(data.data);

        // this.technical_details = data.data;
        console.log(this.technical_details)
      }
    });
    this.loadEquipment();
  }

  loadEquipment(page?: number, loadAll: boolean = false) {
    this.load_list = false;
    let params: any = {};

    if (loadAll) {
      params['per_page'] = 'all';
    } else {
      params['per_page'] = this.per_page;
      params['page'] = page ?? this.current_page;
    }

    /* params['per_page'] = this.per_page;
    if(page) {params['page'] = page} else {params['page'] = this.current_page}; */
    if(this.facility) params['facility_id'] = this.facility

    this.http.get('technical-equipment', {params}).subscribe({
      next: (data:any = []) => {

        if (!loadAll) {
          this.technical_equipment_details = data.data;

          this.current_page = data.meta.current_page;
          this.last_page = data.meta.last_page;
          this.from = data.meta.from;
          this.to = data.meta.to;
          this.total = data.meta.total;

          this.load_list = true;
        
          console.log(this.technical_equipment_details)

          // this.countDevices(this.technical_equipment_details);

        } else {

          this.countDevices(data.data);
        }
      }
    });
    this.load_list = true;
  }

  countDevices(data: any=[]){
    this.desktop_count = data.filter((data: any) => data.type.id == 1 && data.date_divested == null).length;
    this.tablet_count = data.filter((data: any) => data.type.id == 2 && data.date_divested == null).length;
    this.laptop_count = data.filter((data: any) => data.type.id == 3 && data.date_divested == null).length;
    this.router_count = data.filter((data: any) => data.type.id == 4 && data.date_divested == null).length;
  }

  loadFormLibraries() {
    const getSystem = this.http.get('libraries/system');
    const getVersion = this.http.get('libraries/technical-version');
    const getDeviceType = this.http.get('libraries/device-type');
    const getDeviceBrand = this.http.get('libraries/device-brand');
    const getInternet = this.http.get('libraries/internet');
    const getInternetProvider = this.http.get('libraries/internet-provider');
    const getData = this.http.get('libraries/data');
    const getDataProvider = this.http.get('libraries/data-provider');

    forkJoin([getSystem, getVersion, getDeviceType, getDeviceBrand, getInternet, getInternetProvider, getData, getDataProvider]).subscribe({
      next: ([dataSystem, dataVersion, dataDeviceType, dataDeviceBrand, dataInternet, dataInternetProvider, dataData, dataDataProvider]: any) => {
        this.system_list = dataSystem.data;
        this.version_list = dataVersion.data;
        this.device_type_list = dataDeviceType.data;
        this.device_brand_list = dataDeviceBrand.data;
        this.internet_list = dataInternet.data;
        this.internet_provider_list = dataInternetProvider.data;
        this.data_list = dataData.data;
        this.data_provider_list = dataDataProvider.data;

        this.loadTechnical();
        console.log(this.device_brand_list)
        console.log(this.device_type_list)

      },
      error: err => console.log(err)
    })
  }

  checkFacilityID(){
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    this.loadTechnical();
  }

  ngOnInit(): void {
    this.checkFacilityID();
    this.loadFormLibraries();
    this.generateYear();
    this.loadEquipment(undefined, true);
  }
}
