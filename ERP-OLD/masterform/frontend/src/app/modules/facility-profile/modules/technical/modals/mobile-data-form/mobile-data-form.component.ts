import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../shared/services/http.service';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MobileDataForm } from './mobileDataForm';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { DatePipe } from '@angular/common';
import { faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-mobile-data-form',
  standalone: true,
  templateUrl: './mobile-data-form.component.html',
  styleUrl: './mobile-data-form.component.scss',
  imports: [
    RouterModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    DatePipe,
  ]
})
export class MobileDataFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() years: any;
  @Input() technical_to_edit: any;
  @Input() mobile_data_to_edit: any;
  @Input() mobile_data_list: any;
  @Input() mobile_data_provider_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
  ) { }

  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;

  mobileDataForm:FormGroup=MobileDataForm();

  show_form: boolean = false;
  is_saving: boolean = false;

  data_history: any = [];

  onSubmit(){
    this.is_saving = true;
    let query;

    console.log(this.mobileDataForm.value)

    query = this.http.post('technical-mobile-data', this.mobileDataForm.value)

    query.subscribe ({
      next: (data: any) => {

        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  closeModal(){
    this.toggleModal.emit('addMobileData');
  }

  createForm() {
    let technical_id = this.technical_to_edit;
    console.log(technical_id)

    this.mobileDataForm = this.formBuilder.group({
      id: [null],
      technical_id: [technical_id.id],
      data_id: [null, Validators.required],
      data_others:[null, Validators.required],
      provider_id: [null, Validators.required],
      provider_others: [null, Validators.required],
      upload_speed: [null, [Validators.required, Validators.maxLength(3), Validators.pattern('[0-9]*')]],
      download_speed: [null, [Validators.required, Validators.maxLength(3), Validators.pattern('[0-9]*')]],
      ping: [null, [Validators.required, Validators.maxLength(3), Validators.pattern('[0-9]*')]],
    })

    if(this.data_history) {

      // const dohStatusId = this.accreditation_to_edit.doh_status ? this.accreditation_to_edit.doh_status.id : null;
      // const accreditationStatusId = this.accreditation_to_edit.accreditation_status ? this.accreditation_to_edit.accreditation_status.id : null;

      this.mobileDataForm.patchValue({...this.data_history});
    }
    this.show_form = true;
  }

  editData(data: any=[]){
    this.data_history = data;
    console.log(this.data_history)
    this.createForm();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.mobileDataForm.controls;
  }

  ngOnInit(): void {
    this.createForm();
    console.log(this.technical_to_edit)
  }
}
