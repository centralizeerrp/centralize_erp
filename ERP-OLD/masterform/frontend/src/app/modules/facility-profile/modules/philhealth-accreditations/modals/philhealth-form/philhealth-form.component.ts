import { CommonModule, formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { HttpService } from '../../../../../../shared/services/http.service';
import { forkJoin } from 'rxjs';
import { PhilhealthForm } from './philhealthForm';
import { faAdd, faCircleNotch, faTrashCan, faFolder, faPen, faPrint } from '@fortawesome/free-solid-svg-icons';
import { Router } from '@angular/router';

@Component({
  selector: 'app-philhealth-form',
  standalone: true,
  templateUrl: './philhealth-form.component.html',
  styleUrl: './philhealth-form.component.scss',
  imports: [
    CommonModule,
    FontAwesomeModule,
    NgSelectModule,
    ReactiveFormsModule,
  ]
})
export class PhilhealthFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_to_edit: any;
  @Input() accreditation_to_edit: any;
  @Input() years: any;
  @Input() program_list: any;
  @Input() status_list: any;
  @Input() accreditation_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
  ) { }

  date = new Date();

  faAdd = faAdd;
  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;
  faFolder = faFolder;
  faPen = faPen;
  faPrint = faPrint;

  philhealthForm:FormGroup=PhilhealthForm();

  year: any;

  program_id: any;

  status: any=[];

  show_form: boolean = false;
  is_saving: boolean = false;

  saving_button!: string;
  
  onDelete(){
    this.is_saving = true;
    
    this.http.delete('philhealth-credential/', this.philhealthForm.value.id).subscribe({
      next: () => {
        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  onSubmit(){
    this.is_saving = true;
    let query;

    query = this.http.post('philhealth-credential', this.philhealthForm.value)

    query.subscribe ({
      next: (data: any) => {
        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  loadReq(loc: string, id: any, year?: any){
    this.http.get('libraries/'+loc+'/'+id).subscribe({
      next: (data: any = []) =>
        {
        this.program_id = Array.from(Object.values(data));
        },
    });
    
    const prev_year = year-1; // get previous year

    this.accreditation_list.forEach((item: any) => {
      // check matching year
      if (item.year == prev_year) {
        item.program.forEach((item: any) => {
          // check matching category
          if (item.category_id == id) {
            const dohStatusId = item.doh_status ? item.doh_status.id : null;
            const accreditationStatusId = item.accreditation_status ? item.accreditation_status.id : null;
            const cipherKeyStatusId = item.cipher_keys_status ? item.cipher_keys_status : null;
            const filingClaimStatusId = item.filing_claims_status ? item.filing_claims_status : null;
            const pmccNo = item.pmcc_no ? item.pmcc_no : null;
            const accreCode = item.accreditation_code ? item.accreditation_code : null;
            const cipherKey = item.cipher_keys ? item.cipher_keys : null;
            
            // patch values from previous year to current
            this.philhealthForm.patchValue({
              doh_status: dohStatusId,
              accreditation_status: accreditationStatusId,
              cipher_keys_status: cipherKeyStatusId,
              filing_claims_status: filingClaimStatusId,
              pmcc_no: pmccNo,
              accreditation_code: accreCode,
              cipher_keys: cipherKey,
              doh_date: formatDate(item.doh_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
              doh_date_end: item.doh_date_end ? formatDate(item.doh_date_end, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
              accreditation_date: formatDate(item.accreditation_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
              accreditation_date_end: item.accreditation_date_end ? formatDate(item.accreditation_date_end, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
              cipher_keys_date: formatDate(item.cipher_keys_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
            });
          }
        })
      }
    })
  }

  changeYear(year: any, data?: any){
    if (data) {
      this.loadReq('philhealth-programs', this.philhealthForm.value.category_id, year)
    };
  }

  closeModal(){
    this.toggleModal.emit('addAccreditation');
  }

  createForm(){
    let facility_id = this.facility_to_edit;

    this.philhealthForm = this.formBuilder.group({
      id: [null],
      facility_id: [facility_id],
      year: [null, [Validators.required, Validators.minLength(4), Validators.maxLength(4)]],
      category_id: [null, Validators.required],
      doh_status: [null, Validators.required],
      doh_date: [null, Validators.required],
      doh_date_end: [null, Validators.required],
      accreditation_status: [null, Validators.required],
      accreditation_date: [null, Validators.required],
      accreditation_date_end: [null, Validators.required],
      cipher_keys: [null],
      cipher_keys_status: [null, Validators.required],
      cipher_keys_date: [null, Validators.required],
      filing_claims_status: [null, Validators.required],
      accreditation_code: [null],
      pmcc_no: [null],
      remarks: [null],
    })

    if(this.accreditation_to_edit) {
      console.log(this.accreditation_to_edit);

      const dohStatusId = this.accreditation_to_edit.doh_status ? this.accreditation_to_edit.doh_status.id : null;
      const accreditationStatusId = this.accreditation_to_edit.accreditation_status ? this.accreditation_to_edit.accreditation_status.id : null;

      this.philhealthForm.patchValue({...this.accreditation_to_edit,
        doh_status: dohStatusId,
        accreditation_status: accreditationStatusId,
        doh_date: formatDate(this.accreditation_to_edit.doh_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
        doh_date_end: this.accreditation_to_edit.doh_date_end ? formatDate(this.accreditation_to_edit.doh_date_end, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        accreditation_date: formatDate(this.accreditation_to_edit.accreditation_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
        accreditation_date_end: this.accreditation_to_edit.accreditation_date_end ? formatDate(this.accreditation_to_edit.accreditation_date_end, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        cipher_keys_date: formatDate(this.accreditation_to_edit.cipher_keys_date, 'yyyy-MM-dd', 'en', 'Asia/Manila'),
      });
      this.loadReq('philhealth-programs', this.philhealthForm.value.category_id);
    }
    this.show_form = true;
  }

  get f(): { [key: string]: AbstractControl } {
    return this.philhealthForm.controls;
  }

  ngOnInit(): void {
    this.createForm();
  }

}
