import { CommonModule, formatDate, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { Component, EventEmitter, input, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { HttpService } from '../../../../../../shared/services/http.service';
import { MoaForm } from './moa-form';
import {  Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-moa-form',
  standalone: true,
  templateUrl: './moa-form.component.html',
  styleUrl: './moa-form.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
  ]
})
export class MoaFormComponent implements OnInit {

  @Output() toggleModal = new EventEmitter<any>();
  
  @Input() facility_id: any;
  @Input() selected_moa: any;
  @Input() mayor_list: any;
  @Input() officer_list: any;

  moaForm:FormGroup = MoaForm();

  is_saving: boolean = false;


  onSubmit() {
    this.is_saving = true;

    this.http.post('moa', this.moaForm.value).subscribe({
      next: (data:any) => {
        console.log(data);
        this.toastr.success('Successfully Recorded', 'MOA');
        this.is_saving = false;
        this.closeModal();
      },
      error: err => { console.log(err); this.is_saving = false;}
    })
  }

  createForm(){

    console.log(this.selected_moa);
    
    this.moaForm = this.formBuilder.group({

      id: [null], 
      facility_id: [this.facility_id],
      moa_status: [0],
      backup: [0],
      mayor_signatory: [null],
      health_officer_signatory: [null],
      start_date: [''],
      notarial_date: [''],
      request_date: [''],
      expiry_date: [null],
      invalid_moa: [0],
      no_file:['']

    })

    console.log(this.moaForm);

    if (this.selected_moa) {
      this.moaForm.patchValue({
        ...this.selected_moa,
        request_date: this.selected_moa.request_date ? formatDate(this.selected_moa.request_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        notarial_date: this.selected_moa.notarial_date ? formatDate(this.selected_moa.notarial_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        expiry_date: this.selected_moa.expiry_date ? formatDate(this.selected_moa.expiry_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
         
      });

    }
  }

  closeModal() {
    this.toggleModal.emit('addMoa');
  }

  constructor(
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {

    this.createForm()
    console.log(this.selected_moa), 'selected moa'
  }
}
