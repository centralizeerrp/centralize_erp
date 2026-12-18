import { CommonModule, NgIf } from '@angular/common';
import { Component, Input, OnInit, Pipe } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faAdd, faChevronDown, faChevronUp, faCircleNotch, faPen, faUpload } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../../../shared/services/http.service';
import { FormsModule } from '@angular/forms';
import { MoaFormComponent } from './modals/moa-form/moa-form.component';
import { MoaMovementFormComponent } from './modals/moa-form/moa-movement-form/moa-movement-form/moa-movement-form.component';
import { forkJoin } from 'rxjs';
import { AgeService } from '../../../../shared/services/age.service';
import { formatDate } from '@angular/common';
import { MoaMovementDetailsComponent } from './modals/moa-form/moa-movement-details/moa-movement-details/moa-movement-details.component';
import { MoaGalleryComponent } from './modals/moa-form/moa-gallery/moa-gallery/moa-gallery.component';

@Component({
  selector: 'app-moa',
  standalone: true,
  templateUrl: './moa.component.html',
  styleUrl: './moa.component.scss',
  imports: [
    RouterModule,
    FontAwesomeModule,
    MoaFormComponent,
    CommonModule,
    NgIf,
    FormsModule,
    MoaMovementFormComponent,
    MoaMovementDetailsComponent,
    MoaGalleryComponent,
  ],
})
export class MoaComponent implements OnInit {
  @Input() id: any;

  constructor(
    private http: HttpService,
    private router: Router,
    private ageService: AgeService
  ) { }

  faAdd = faAdd;
  faPen = faPen;
  faCircleNotch = faCircleNotch;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;
  faUpload = faUpload;

  selected_moa: any = {};
  selected_movement: any = {};

  item_to_load: string = 'Libraries...'

  facility!: any;
  modals: any = [];
  moa_list: any = [];
  moas_id: any;
  facility_code: any;
  notarial_date: any;
  moa_details: any = [];
  show_form: boolean = false;
  accordions: any = [];

  movement_list: any;
  municipality_list: any;
  move_list: any;
  gallery_list: any;
  uploaded_moa: any;
  user_list: any;
  staff_list: any;
  mayor_list: any;
  officer_list: any;
  municipality_code: any;

  per_page: number = 10;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  sortedGroupedMoas: any[] = [];

  getYearOnly(start_date: string) {
    let s_date: Date = new Date(start_date);

    // Extract the year from start_date
    return s_date.getFullYear();
  }

  toggleGallery(name: any, data?: any, newEntry ?: boolean){
    if(newEntry){
      this.moas_id = data.id
      this.facility_code;
      this.notarial_date;
    }
      this.selected_moa = data ? data : null;
    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadList();
  }

// for adding moa
  toggleModal(name: any, data?: {}) {
    this.selected_moa = data ? data : null;

    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadList();
  }

  //viewing movement

  toggleMovement(name: any, data?: {}) {
    if(data) this.selected_movement = data

    this.modals[name] = !this.modals[name];
    // if(!this.modals[name]) this.loadMovement();
  }

  //for adding/editing movement
  addingMovement(name: any, data?: any, newEntry ?: boolean)  {
    //check if new entry
    if(newEntry){
      this.moas_id = data.id
    } else {
      if(data) this.selected_movement = data;
      console.log(data, this.selected_movement)
    }
    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadList();
  }

  expiredMOA(expiry_date: string): boolean {
    let currentDate = new Date();
    return new Date(expiry_date) < currentDate;
  }

  getTimeElapsed(notarial_date: string, expiry_date: string) {
    if (!notarial_date && !expiry_date) {
        return '-'; // return pag walang notary&expiry
    }

    let e_date: any = expiry_date ? expiry_date : Date.now();
    let age_value = this.ageService.calcuateAge(notarial_date, e_date);

    return age_value.age + ' ' + age_value.type + (age_value.age > 1 ? 's' : '');
  }


  groupMoasByYear() {
    const currentYear = new Date().getFullYear();
    let groupedMoas: { [year: number]: any[] } = {};

    // Group items by year
    this.moa_list.forEach((item: { notarial_date: string; }) => {
        const year = item.notarial_date ? this.getYearOnly(item.notarial_date) : currentYear;
        if (!groupedMoas[year]) {
            groupedMoas[year] = [];
        }
        groupedMoas[year].push(item);
    });

    // Convert groupedMoas to an array and sort by year descending
    const sortedGroupedMoas = Object.entries(groupedMoas)
        .map(([year, items]) => ({ year: parseInt(year), items }))
        .sort((a, b) => b.year - a.year);

    console.log(sortedGroupedMoas);
    return sortedGroupedMoas;
  }

  loadFormLibraries(){
    const getMovement = this.http.get('libraries/movement-status');
    const getUser = this.http.get('user');
    const getMayor = this.http.get('municipality-mayor', {params: {municipality_code: this.municipality_code, facility_id: this.facility}});
    const getOfficer = this.http.get('municipality-health-officer', {params: {municipality_code: this.municipality_code, facility_id: this.facility}});
    const getStaff = this.http.get('facility-staff', {params: {facility_id: this.facility}});

    forkJoin([getMovement, getUser, getStaff, getMayor, getOfficer]).subscribe({
      next: ([dataMovement, dataUser, dataStaff, dataMayor, dataOfficer]: any) => {
        console.log(dataMayor);
        console.log(dataOfficer);
        this.movement_list = dataMovement.data;
        this.user_list = dataUser.data;
        this.staff_list = dataStaff.data;
        this.mayor_list = dataMayor.data;
        this.officer_list = dataOfficer.data;

        this.loadList();
        // this.loadMovement();
        // this.loadGallery();
      },
      error: err => console.log(err)
    });
  }

  //load moa list
  loadList(){
    this.item_to_load = 'MOA...';
    let params: any = {facility_id: this.facility};

    this.http.get('moa', {params}).subscribe({
      next: (data:any) => {
        console.log(data)
        this.moa_list = data.data;
        if(data.data.length) {
          this.moas_id = data.data[0].id; //get moa id
          this.facility_code = data.data[0].facility.code;
          this.notarial_date = data.data[0].notarial_date;
        }

        this.sortedGroupedMoas = this.groupMoasByYear();
        this.show_form = true;
      },
      error: err => console.log(err)
    })
  }

  //loadmoamovement
  /* loadMovement(){
    this.item_to_load = 'MOA Movement...';
    let params: any = {facility_id: this.facility};

    this.http.get('moa-movement', {params}).subscribe({
      next: (data:any) => {
        this.move_list = data.data;
        console.log(this.move_list, 'movement list');

        this.show_form = true;
      },
      error: err => console.log(err)
    })
  } */

  //loadmoagallery
  /* loadGallery(){
    this.item_to_load = 'MOA Movement...';
    let params: any = {facility_id: this.facility};

    this.http.get('moa-gallery', {params}).subscribe({
      next: (data:any) => {
        this.gallery_list = data.data;
        console.log(this.gallery_list, 'gallery list');

        this.show_form = true;
      },
      error: err => console.log(err)
    })
  } */

  getFaciityDetails(){
    this.http.get('facilities'+'/'+this.facility).subscribe({
      next: (data:any = []) => {
        this.municipality_code = data.data.facility.municipality_code;

        this.loadFormLibraries();
      }
    });
  }

  ngOnInit(): void {
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    this.getFaciityDetails();
  }
}
