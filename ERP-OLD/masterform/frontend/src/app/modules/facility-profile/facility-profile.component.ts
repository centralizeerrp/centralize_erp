import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { HttpService } from '../../shared/services/http.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, forkJoin, tap } from 'rxjs';
import { faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faSearch, faEdit, faAdd, faCircleNotch, faTrashCan, faEllipsisV, faFolder, faPen, faPrint } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-facility-profile',
  templateUrl: './facility-profile.component.html',
  styleUrl: './facility-profile.component.scss'
})
export class FacilityProfileComponent implements OnInit {
  @Input() id: any;
  // @ViewChild(PhilhealthAccreditationsComponent) philhealth!: PhilhealthAccreditationsComponent;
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
  faFolder = faFolder;
  faPen = faPen;
  faPrint = faPrint;

  facility_to_edit: any;

constructor (
  private http: HttpService,
  private route: ActivatedRoute,
  private router: Router,
) { }

facility!: any;
code!: string;
facility_details: any = [];
show_form: boolean = false;

accreditations: any = [];
accreditation_list: any = [];
latest_accre: any = [];
accre: any = [];

facilities: any;
server_list: any;
regions: any;
class_list: any;
statuses: any;
hpp_list: any;
tech_list: any;
staff_list: any;
municipality_code: any;


designation_list: any;
suffix_list: any;
status_list: any;
mayor: any;
officer: any;
selected_staff: any = {};

totalAmount: number = 0;
totalPaidAmount: number = 0;
totalRemainingBalance: number = 0;

grandTotalAmount: number = 0;
grandTotalPaidAmount: number = 0;
grandTotalRemainingBalance: number = 0;

pointPersons: any = [];

loadFacility(data: any){
  console.log(data)
  // let params: any = {id: data};
  let params: any = {id: data, for_finance: 1};

  this.http.get('facilities', {params}).subscribe({
  // this.http.get('facilities/'+data).subscribe({
    next: (data:any = []) => {
      this.facility_details = data.data[0];
      this.show_form = true;

      console.log(this.facility_details.staff);

      this.accreditations = this.facility_details.philhealthCredentials;
      this.filterAccreditation(this.accreditations);
      this.getFinance(this.facility_details.finance);

      this.getPointPerson(this.facility_details.staff);

      this.getFaciityDetails();
    }
  });
}

getPointPerson(data: any[]) {
  this.pointPersons = data.filter(staff => staff.point_person === 1);
  console.log(this.pointPersons);
}

getFaciityDetails(){
  this.http.get('facilities'+'/'+this.facility).subscribe({
    next: (data:any = []) => {
      this.municipality_code = data.data.facility.municipality_code;

      this.loadFormLibraries();
    }
  });
}

 loadFormLibraries(){
  const getMayor = this.http.get('municipality-mayor', {params: {municipality_code: this.municipality_code, facility_id: this.facility}});
    const getOfficer = this.http.get('municipality-health-officer', {params: {municipality_code: this.municipality_code, facility_id: this.facility}});

    forkJoin([getMayor, getOfficer]).subscribe({
      next: ([dataMayor, dataOfficer]: any) => {
        console.log(dataMayor);
        console.log(dataOfficer);

        this.mayor = dataMayor?.data[0];
        this.officer = dataOfficer?.data[0];
        console.log(this.mayor);
      },
      error: err => console.log(err)
    })
 }


formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

resetTotals() {
  this.totalAmount = 0;
  this.totalPaidAmount = 0;
  this.totalRemainingBalance = 0;
}

resetGrandTotals() {
  this.grandTotalAmount = 0;
  this.grandTotalPaidAmount = 0;
  this.grandTotalRemainingBalance = 0;
}

parseNumber(value: any): number {
  if (!value) return 0; // Handle null, undefined, or empty strings
  if (typeof value === 'string') {
    // Remove thousand separators (commas) and parse as float
    return parseFloat(value.replace(/,/g, '')) || 0;
  }
  return parseFloat(value) || 0; // Handle already numeric values
}

getYearOnly(date: string) {
  let date_year: Date = new Date(date);

  // Extract the year from start_date
  return date_year.getFullYear();
}

getFinance(data: any[]){
  this.resetGrandTotals();

  const billingData: { [year: number]: { [key: string]: any } } = {};
  
  data.forEach((item: any) => {
    const billing = item.billing;

    billing.forEach((item: any) => {
      const fee_amount = this.parseNumber(item.amount);
      const total_paid_amount = this.parseNumber(item.total_paid_amount);
      const remaining_balance = this.parseNumber(item.remaining_balance);
      const id = item.finance_id;

      // if (item.payments.length > 0) {
      const year = this.getYearOnly(item.finance.start_date);
      if (!billingData[year]) {
        billingData[year] = { overall_amount: 0, overall_balance: 0, overall_paid: 0 };
      }

      // console.log(item.payments.date)
      const groupKey = item.accreditation?.desc || item.category?.desc;

      if (!billingData[year][groupKey]) {
        billingData[year][groupKey] = {
          ...item,
          amount: fee_amount.toFixed(2),
          remaining_balance: remaining_balance.toFixed(2),
          total_paid_amount: total_paid_amount.toFixed(2),
        };
      }

      billingData[year].overall_amount += fee_amount;
      billingData[year].overall_balance += remaining_balance;
      billingData[year].overall_paid += total_paid_amount;

      // }

      this.grandTotalAmount += fee_amount;
      this.grandTotalPaidAmount += total_paid_amount;
      this.grandTotalRemainingBalance += remaining_balance;

    })
  })
}

filterAccreditation(data: any = []) {
  // sort by year
  this.accreditation_list = data.sort((a:any, b:any) => b.year - a.year);

  // group philhealth accreditation by year
  this.accreditation_list = Array.from(new Set(data.map((s: { year: string; }) => s.year)))
    .map(accre_year => {
      return {
        year: accre_year,
        program: data.filter((s: { year: string; }) => s.year === accre_year).map((edition:any) => edition)
      }
    })
}

modals: any = [];

toggleModal(name: any){
  this.modals[name] = !this.modals[name];
  this.facility_to_edit = this.facility_to_edit;
  if (!this.modals[name]) {
    this.loadFacility(this.facility);
  }
}

facility_id!: string;

toggleModule(name:string, data?:any){
  this.selected_staff = data ? data : null;
  this.modals[name] = !this.modals[name];

    if(this.modals['addStaff'] === false) {
      this.facility = null;
       this.loadFacility(this.facility);
    }
  }

staff_to_edit: any;

route_name: string = '';

nav(menu: string) {
  this.route_name = menu;
  this.router.navigate(['/facility/' + menu, {'id' : this.facility}])
}

checkFacilityID(){
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    this.loadFacility(this.facility);
}

navigationEnd$ = this.router.events.pipe(
  filter(event => event instanceof NavigationEnd),
  tap(() => {
    this.checkFacilityID();
  })
);

facilityPartners(facility: any, pluralKey: 'hpps' | 'techs', singularKey: 'hpp' | 'tech'): any[] {
  const list = Array.isArray(facility?.[pluralKey]) ? facility[pluralKey].filter(Boolean) : [];
  if (list.length) {
    return list;
  }
  return facility?.[singularKey] ? [facility[singularKey]] : [];
}

formatWithCommas(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

ngOnInit(): void {
    this.checkFacilityID();
    // this.nav('philhealth');
    this.navigationEnd$.subscribe();
}
}
