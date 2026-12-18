import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule, formatDate, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { Router } from 'express';
import { TrainingForm } from './trainings-form';
import { forkJoin } from 'rxjs';
import { HttpService } from '../../../../../../shared/services/http.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-trainings-form',
  standalone: true,
  templateUrl: './trainings-form.component.html',
  styleUrl: './trainings-form.component.scss',
  imports: [
    FontAwesomeModule,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
    NgIf,
    NgFor,
    CommonModule
    
  ]
})
export class TrainingsFormComponent implements OnInit {

  @Input() training_to_edit: any;
  @Input() facility_id: any;
  @Input() user_id: any;
  @Input() selected_training: any;
  @Input() systems_list: any;
  @Output() toggleModal = new EventEmitter<any>();

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private toastr: ToastrService
  ){}

  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;

  facility_details: any = [];

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en', 'Asia/Manila');

  trainingForm: FormGroup = TrainingForm();

    facility!: string;

  show_form: boolean = false;

  is_saving: boolean = false;

  /* onDelete(){

    this.is_saving = true;
    let query;
    
     query = this.http.delete('training/', this.trainingForm.value.id)

     console.log(this.trainingForm.value.id)
     
     query.subscribe({
        next: () => {
          this.is_saving = false;
          this.toastr.success('Training Deleted');
          this.closeModal();
        },
        error: err => console.log(err)
      })
  }


  onSubmit() {
    this.is_saving = true;
    console.log(this.trainingForm.value, 'training value');

    this.http.post('training', this.trainingForm.value).subscribe ({
      next: (data: any) => {
        console.log(data)
        this.is_saving = false;
        this.toastr.success('Training Recorded');
        this.closeModal();
      },
      error: err => {console.log(err); this.is_saving = false;}
    })
  } */

  onDelete() {
    console.log('err')
    
    this.is_saving = true;

    this.http.delete('training/', this.trainingForm.value.id).subscribe ({
      next: () => {
        this.is_saving = false;
        this.toastr.error('Training Deleted');
        this.closeModal();
      },
      error: err => console.log(err)
    })

    console.log('err2')
  }


  onSubmit() {
    this.is_saving = true;
    let query;

    query = this.http.post('training', this.trainingForm.value)

    query.subscribe ({
      next: (data: any) => {
        this.is_saving = false;
        this.toastr.success('Training Recorded');
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  closeModal() {
    this.toggleModal.emit('addTraining');
  }

  createForm () {

    console.log(this.facility_id);

    this.trainingForm = this.formBuilder.group({
      id: [null],
      facility_id: [this.facility_id],
      system_id: [null, Validators.required],
      start_date: ['', Validators.required],
      end_date: [''],

    })
    
    if(this.selected_training) {

      this.trainingForm.patchValue({
        ...this.selected_training,
        system_id: this.selected_training.system.id,
        start_date: this.selected_training.start_date ? formatDate(this.selected_training.start_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        end_date: this.selected_training.end_date ? formatDate(this.selected_training.end_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
      });
      
    }
    this.show_form = true;
    console.log(this.selected_training);
  }

  ngOnInit(): void {
    this.createForm();
    
  }

}
