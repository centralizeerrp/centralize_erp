import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../shared/services/http.service';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InternetForm } from './internetForm';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-internet-form',
  standalone: true,
  templateUrl: './internet-form.component.html',
  styleUrl: './internet-form.component.scss',
  imports: [
    FontAwesomeModule,
    ReactiveFormsModule,
    CommonModule,
  ]
})
export class InternetFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() years: any;
  @Input() technical_to_edit: any;
  @Input() internet_to_edit: any;
  @Input() internet_list: any;
  @Input() internet_provider_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
  ) { }

  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;

  internetForm:FormGroup=InternetForm();

  show_form: boolean = false;
  is_saving: boolean = false;

  internet_history: any = [];

  onSubmit(){
    this.is_saving = true;
    let query;

    console.log(this.internetForm.value)

    query = this.http.post('internet', this.internetForm.value)

    query.subscribe ({
      next: (data: any) => {

        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  closeModal(){
    this.toggleModal.emit('addInternet');
  }

  createForm() {
    let technical_id = this.technical_to_edit.id;
    console.log(technical_id)

    this.internetForm = this.formBuilder.group({
      id: [null],
      technical_id: [technical_id],
      internet_id: [null, Validators.required],
      internet_others:[null, Validators.required],
      provider_id: [null, Validators.required],
      provider_others: [null, Validators.required],
      network_name: [null],
      network_password: [null],
      upload_speed: [null, [Validators.required, Validators.maxLength(3), Validators.pattern('[0-9]*')]],
      download_speed: [null, [Validators.required, Validators.maxLength(3), Validators.pattern('[0-9]*')]],
      ping: [null, [Validators.required, Validators.maxLength(3), Validators.pattern('[0-9]*')]],
    })

    if(this.internet_history) {

      // const dohStatusId = this.accreditation_to_edit.doh_status ? this.accreditation_to_edit.doh_status.id : null;
      // const accreditationStatusId = this.accreditation_to_edit.accreditation_status ? this.accreditation_to_edit.accreditation_status.id : null;

      this.internetForm.patchValue({...this.internet_history});
    }
    this.show_form = true;
  }

  editInternet(data: any=[]){
    this.internet_history = data;
    console.log(this.internet_history)
    this.createForm();
  }

  onDelete(item: any, event?: Event) {
    event?.stopPropagation();

    if (!item?.id || this.is_saving) {
      return;
    }

    this.is_saving = true;

    this.http.delete('internet/', item.id).subscribe({
      next: () => {
        this.is_saving = false;

        if (Array.isArray(this.technical_to_edit?.internet)) {
          this.technical_to_edit.internet = this.technical_to_edit.internet.filter(
            (row: any) => row?.id !== item.id
          );
        }

        // Clear the form if the deleted row was being edited.
        if (this.internetForm.value?.id === item.id) {
          this.internet_history = null;
          this.createForm();
        }
      },
      error: (err) => {
        this.is_saving = false;
        console.log(err);
      },
    });
  }

  get f(): { [key: string]: AbstractControl } {
    return this.internetForm.controls;
  }

  ngOnInit(): void {
    this.createForm();
    console.log(this.technical_to_edit)
    console.log(this.internet_to_edit)
  }
}
