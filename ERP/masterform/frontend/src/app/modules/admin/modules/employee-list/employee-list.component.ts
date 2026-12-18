import { Component, NgModule, OnInit } from '@angular/core';
import { faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faSearch, faEdit, faAdd, faCircleNotch, faTrashCan, faToggleOn, faToggleOff } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../../../shared/services/http.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule, NgFor } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {  NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';


@Component({
  selector: 'app-employee-list',
  standalone: true,
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
  imports: [
        CommonModule,
        FontAwesomeModule,
        FormsModule,
        NgSelectModule,
        NgOptionHighlightModule,
        NgFor,
  ]
})
export class EmployeeListComponent implements OnInit {
[x: string]: any;
  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;
  faSearch = faSearch;
  faEdit = faEdit;
  faAdd = faAdd;
  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;
  faToggleOn = faToggleOn;
  faToggleOff = faToggleOff;
  
  constructor(
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
    
  ) { }
  
  employee_list: any;
  selectedDepartment: any;
  department_list: any;
  status: any;

  per_page: number = 10;
  current_page!: number;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  employeeForm: FormGroup = new FormGroup({
    department_id: new FormControl<bigint|null>(null),
    status: new FormControl<boolean| null>(null),
  });

  loadEmployee(page?: number){
    let params = {
      current__page: this.current_page,
      page: page ?? '',
      per_page: this.per_page
    }

    this.http.get('user', { params }).subscribe({
      next: (data:any) => {
        console.log(data);
        this.employee_list = data.data;

        this.current_page = data.meta.current_page;
        this.last_page = data.meta.last_page;
        this.from = data.meta.from;
        this.to = data.meta.to;
        this.total = data.meta.total;
      }
    })
  }

ngOnInit(): void {
  this.loadEmployee();

  this.employeeForm = this.formBuilder.nonNullable.group({
    department_id: ['', [Validators.required]],
    status: ['', [Validators.required]],
  });
}
}
