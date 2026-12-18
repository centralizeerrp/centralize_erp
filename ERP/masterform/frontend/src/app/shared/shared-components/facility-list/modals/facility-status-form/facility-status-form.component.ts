import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../services/http.service';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule, formatDate } from '@angular/common';
import { FacilityStatusForm } from './facilityStatusForm';
import { faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-facility-status-form',
  standalone: true,
  templateUrl: './facility-status-form.component.html',
  styleUrl: './facility-status-form.component.scss',
  imports: [
    FontAwesomeModule,
    NgSelectModule,
    ReactiveFormsModule,
    CommonModule,
  ]
})
export class FacilityStatusFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facilities: any;
  @Input() facility_to_edit: any = [];

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
  ) { }

  show_form: boolean = false;

  faTrashCan = faTrashCan;
  faCircleNotch = faCircleNotch;

  facilityStatusForm:FormGroup=FacilityStatusForm();

  is_saving: boolean = false;

  status_history: any = [];
  statuses: any = [];

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en', 'Asia/Manila');

  closeModal() {
    this.toggleModal.emit('status');
  }

  onDelete(data: any){
    this.is_saving = true;
    
    this.http.delete('facilities-status/', data).subscribe({
      next: () => {
        this.is_saving = false;
        console.log('Delete successful!');
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  onSubmit() {
    this.is_saving = true;

    this.http.post('facilities-status', this.facilityStatusForm.value).subscribe({
      next: (data: any) => {
        this.is_saving = false;
        this.closeModal();
      },
      error: err => { console.log(err); this.is_saving = false;}
    })
  }

  createForm() {
    this.facilityStatusForm = this.formBuilder.group({
      id: [null],
      facility_id: [this.facility_id],
      status_id: [null, Validators.required],
      date: [null, Validators.required],
    });

    if(this.status_history){
      this.facilityStatusForm.patchValue({...this.status_history});
      
      this.show_form = true;
    } else {
      this.show_form = true;
    }
  }

  loadFormLibraries() {
    this.http.get('libraries/facility-status').subscribe({
      next: (data: any = []) => {
        this.statuses = data.data;

        this.createForm();
      }
    });
  }

  facility_id: any;

  checkFacilityID(){
    let getID = this.facility_to_edit;
    this.facility_id = getID.id;
  }

  editStatus(data: any=[]){
    this.status_history = data;
    this.createForm();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.facilityStatusForm.controls;
  }

  ngOnInit(): void {
      this.checkFacilityID();
      this.loadFormLibraries();
  }
}
