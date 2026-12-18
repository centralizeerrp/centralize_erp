import { CommonModule, NgFor } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {  faAdd, faAngleDown, faAngleUp, faBookMedical, faHouseMedical, faPen } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../../../shared/services/http.service';
import { ModulesFormComponent } from './modals/modules-form/modules-form.component';
import { TrainingsFormComponent } from './modals/trainings-form/trainings-form.component';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { AgeService } from '../../../../shared/services/age.service';
@Component({
  selector: 'app-trainings',
  standalone: true,
  templateUrl: './trainings.component.html',
  styleUrl: './trainings.component.scss',
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    ModulesFormComponent,
    TrainingsFormComponent,
    NgFor
]
})
export class TrainingsComponent implements OnInit {
  @Input() id: any;

  constructor (
    private http: HttpService,
    private router: Router,
    private ageService: AgeService
  ) { }

  faAdd = faAdd;
  faPen = faPen; 
  faAngleUp = faAngleUp;
  faAngleDown = faAngleDown;

  facility!: any;

  systems_list : any;
  modules_list: any;
  hpp_list: any;
  tech_list: any;
  training_id: any;

  show_form = false;
  show_table : boolean = true;

  training_modules_list:any=[];
  training_list: any = [];
  modals: any = [];

  selected_training: any = {};
  selected_modules: any = {};

  item_to_load: string = 'Libraries...'

 
  loadFormLibraries(){
    const getSystems = this.http.get('libraries/system');
    const getModules = this.http.get('libraries/training-module');
    const getHpp = this.http.get('user', {params:{department_id:'2', per_page:'all'}});
    const getTech = this.http.get('user', {params:{department_id:'1', per_page:'all'}});

    console.log(this.loadFormLibraries, 'library loaded');

    forkJoin([getSystems,getModules, getHpp, getTech]).subscribe({
      next: ([dataSystems,dataModules, dataHpp, dataTech]:any) => {


        this.systems_list = dataSystems.data;
        this.modules_list = dataModules.data;
        this.hpp_list = dataHpp.data;
        this.tech_list = dataTech.data;

        this.loadTraining();
        this.loadList();
      },
      error: err => console.log(err)
    })
    
  }

  toggleModal(name: any, data?: {}) {

    this.selected_training = data ? data : null;
    console.log(this.selected_training);
    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadTraining();
  
  }

  toggleModule(name: any, data?: any, newEntry ?: boolean) {

    if(newEntry){
      this.training_id = data.id
    }
    else{
      this.selected_modules = data ?  data: null;
  }
    console.log(this.selected_modules);
    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadList();
  
  }


  loadTraining(){
    this.item_to_load = "Training...";

    let params: any = {facility_id: this.facility};

    this.http.get('training', {params}).subscribe({
      next: (data:any) => {
        this.training_list = data.data;
        this.training_id = data.data.id;

        console.log(this.training_list);

        this.show_form = true;
      },
      error: err => console.log(err)
    })
  }

  loadList(){
    this.item_to_load = "Modules";

    let params: any = {facility_id: this.facility};

    this.http.get('training-module', {params}).subscribe({
      next: (data:any) => {
        this.training_modules_list = data.data;

        console.log(this.training_modules_list);

        this.show_form = true;
      },
      error: err => console.log(err)
    })
  }

 
  getTimeElapsed(start_date: string, end_date: string) {
    let e_date: any = end_date ? end_date : Date.now()
    let age_value = this.ageService.calcuateAge(start_date, e_date);

    return age_value.age + ' ' + age_value.type+(age_value.age>1 ? 's' : '' );
  }



  ngOnInit(): void {
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];


    this.loadFormLibraries();

    
  }

}
