import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpService } from '../../../../shared/services/http.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faAdd, faAnglesLeft, faAnglesRight, faArrowLeft, faChevronLeft, faChevronRight, faCircleNotch, faFilter, faPrint } from '@fortawesome/free-solid-svg-icons';
import { LogFormComponent } from './modals/log-form/log-form.component';
import { AgeService } from '../../../../shared/services/age.service';
import { forkJoin } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { TicketFormComponent } from './component/ticket-form/ticket-form.component';

@Component({
  selector: 'app-logs',
  standalone: true,
  templateUrl: './logs.component.html',
  styleUrl: './logs.component.scss',
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    LogFormComponent,
    FormsModule,
    TicketFormComponent
  ]
})
export class LogsComponent implements OnInit {
  faPrint = faPrint;
  faAdd = faAdd;
  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;
  faCircleNotch = faCircleNotch;
  faFilter = faFilter;
  faArrowLeft = faArrowLeft;

  modals: any = [];
  logs_list: any = [];
  log_list: any = [];
  status_list: any = [];
  cat_list: any = [];
  subcat_list: any = [];
  dept_list: any = [];
  facility: string = '';
  show_form: boolean = false;
  item_to_load: string = 'Libraries...'
  selected_logs: any = {};
  years: any = [];

  per_page: number = 10;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  department_id!: string;
  status_id!: string;
  year!: string

  getTimeElapsed(start_date: string, end_date: string) {
    let e_date: any = end_date ? end_date : Date.now()
    let age_value = this.ageService.calcuateAge(start_date, e_date);

    return age_value.age + ' ' + age_value.type+(age_value.age>1 ? 's' : '' );
  }

  private readonly statusColorFallback: Record<number, string> = {
    1: '#FFAC30',
    4: '#EB3223',
    6: '#3F0F88',
    7: '#4BB503',
  };

  statusBadgeStyle(status?: { id?: number; status_color?: string } | null): Record<string, string> {
    const id = Number(status?.id);
    const color = status?.status_color || this.statusColorFallback[id] || '#6b7280';
    return {
      'background-color': `${color}1A`,
      'color': color,
      'border': `1px solid ${color}55`,
    };
  }

  loadLibraries() {
    this.loadList();
    /* this.show_form = false;
    const getStatus = this.http.get('libraries/status', { params: {status_id: '1,4,6,7'}});
    const getCategory = this.http.get('libraries/log-category');
    const getSubCategory = this.http.get('libraries/log-subcategory');
    const getDepartment = this.http.get('libraries/user-department');

    forkJoin([getStatus, getCategory, getSubCategory, getDepartment]).subscribe({
      next:([dataStatus, dataCategory, dataSubCategory, dataDepartment]: any) => {
        this.status_list = dataStatus.data;
        this.cat_list = dataCategory.data;
        this.subcat_list = dataSubCategory.data;
        this.dept_list = dataDepartment.data;

        this.loadList();
      },
      error: err => console.log(err)
    }); */
  }

  loadList(page?: number) {
    this.item_to_load = 'Logs...';
    let params: any = {
      facility_id: this.facility,
      page: page ?? this.current_page,
      per_page: this.per_page,
    };

    if(this.department_id) params['department_id'] = this.department_id;
    if(this.status_id) params['status_id'] = this.status_id;
    if(this.year) params['year'] = this.year;

    this.http.get('logs', { params }).subscribe({
      next: (data: any) => {
        this.log_list = data.data;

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

  generateYear(){
    let current_year =  formatDate(new Date(), 'yyyy', 'en', 'Asia/Manila');
    let date = parseInt(current_year);
    for(let year = date; year > date-5; year--) {
      this.years.push(year);
    }

    this.loadLibraries();
  }

  show_ticket: boolean = false;

  selected_ticket: any = {};
  toggleTicketView(data?: {}) {
    if(data) {
      this.selected_ticket = data;
      this.show_form = false;
      this.show_ticket = true;
    } else {
      this.show_form = true;
      this.show_ticket = false;
      this.loadList();
    }
  }

  saveComment(){

  }

  toggleModal(name: any, data?: {}) {
    this.selected_logs = data ? data : null;

    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadList();
  }

  constructor (
    private http: HttpService,
    private router: Router,
    private ageService: AgeService
  ) { }

  ngOnInit(): void {
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    this.generateYear();
  }
}
