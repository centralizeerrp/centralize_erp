     import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpService } from '../../../../shared/services/http.service';
import { faAdd, faCircleNotch, faTrashCan, faFolder, faPen, faPrint, faChevronUp, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { PhilhealthFormComponent } from './modals/philhealth-form/philhealth-form.component';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-philhealth-accreditations',
  standalone: true,
  templateUrl: './philhealth-accreditations.component.html',
  styleUrl: './philhealth-accreditations.component.scss',
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    PhilhealthFormComponent
  ]
})
export class PhilhealthAccreditationsComponent implements OnInit {

  constructor (
    private http: HttpService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  faAdd = faAdd;
  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;
  faFolder = faFolder;
  faPen = faPen;
  faPrint = faPrint;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;

  facility!: string;
  facility_details: any = [];

  accreditation_to_edit: any;

  modals: any = [];

  accreditations: any = [];

  accreditation_list: any = [];

  accordions: any = [];

  years: any = [];

  program_list: any = [];
  status_list: any = [];

  selected_accreditation: any = [];

  toggle(name: number) {
    this.accordions[name] = !this.accordions[name];
  }

  toggleModal(name: string, data?: {}){
    this.selected_accreditation = data ? data : null;

    this.modals[name] = !this.modals[name];

    if(this.modals['addAccreditation'] === false) {
      this.accreditation_to_edit = null;
      this.loadData(this.facility); // loads new data input from modal
    }
  }

  generateYear(){
    let current_year =  formatDate(new Date(), 'yyyy', 'en', 'Asia/Manila');
    let date = parseInt(current_year);
    for(let year = date; year > 2007; year--) {
      this.years.push(year);
    }
  }

  loadData(id: any) {
    this.http.get('facilities'+'/'+id).subscribe({
      next: (data:any = []) => {
        this.facility_details = data.data;

        this.accreditations = data.data.philhealthCredentials;
        this.filterAccreditation(this.accreditations);
      }
    });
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

   loadFormLibraries() {
    const getProgram = this.http.get('libraries/philhealth-programs');
    const getStatus = this.http.get('libraries/status')

    forkJoin([getProgram, getStatus]).subscribe({
      next: ([dataProgram, dataStatus]: any) => {
        this.program_list = dataProgram.data;

        const allStatus = dataStatus.data;
        this.status_list = [
          ...allStatus.slice(0, 3),
          allStatus[7]
        ];

        console.log(this.status_list);

        this.loadData(this.facility);
      },
      error: err => console.log(err)
    })
  }

  checkFacilityID(){
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    // this.loadData(this.facility);
  }
  ngOnInit(): void {
    this.checkFacilityID();
    this.loadFormLibraries();
    this.generateYear();
  }
}
