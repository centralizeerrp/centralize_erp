import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TechnicalForm } from './technicalForm';
import { HttpService } from '../../../../../../shared/services/http.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe, formatDate } from '@angular/common';
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-technical-form',
  standalone: true,
  templateUrl: './technical-form.component.html',
  styleUrl: './technical-form.component.scss',
  imports: [
    RouterModule,
    ReactiveFormsModule,
    FontAwesomeModule,
  ]
})
export class TechnicalFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_to_edit: any;
  @Input() technical_to_edit: any;
  @Input() years: any;
  @Input() system_list: any;
  @Input() version_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
  ) { }

  faCircleNotch = faCircleNotch;

  technicalForm:FormGroup=TechnicalForm();

  show_form: boolean = false;
  selected_system: any;
  system_version: any = [];
  is_saving: boolean = false;
  purchased_date!: string;
  year: any;

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');

  loadSystem(data: any) {
    if (data == 1) {
      this.system_version = this.version_list[0]
    } else {
      this.system_version = this.version_list;
    }
  }

  /* getYear(data: any){
    this.purchased_date = data.toString().slice(0,4);
    this.year = this.purchased_date;

    this.technicalForm.controls['year'].setValue(this.year);
  } */

  onSubmit(){
    this.is_saving = true;
    let query;

    query = this.http.post('technical', this.technicalForm.value)

    query.subscribe ({
      next: (data: any) => {

        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  closeModal(){
    this.toggleModal.emit('addTechnical');
  }

  createForm() {
    let facility_id = this.facility_to_edit;

    this.technicalForm = this.formBuilder.group({
      id: [null],
      facility_id: [facility_id],
      system_id: [null, [Validators.required]],
      year: [null, [Validators.required, Validators.minLength(4), Validators.maxLength(4)]],
      purchased_date: [null, Validators.required],
      server_password: [null],
      sql_password: [null],
      remarks: [null],
    })

    if(this.technical_to_edit) {

      // const dohStatusId = this.accreditation_to_edit.doh_status ? this.accreditation_to_edit.doh_status.id : null;
      // const accreditationStatusId = this.accreditation_to_edit.accreditation_status ? this.accreditation_to_edit.accreditation_status.id : null;

      this.technicalForm.patchValue({...this.technical_to_edit,
        // doh_status: dohStatusId,
        // accreditation_status: accreditationStatusId,
        purchased_date: formatDate(this.technical_to_edit.purchased_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
      });
    }
    this.show_form = true;
  }

  ngOnInit(): void {
    this.createForm();
  }
}
