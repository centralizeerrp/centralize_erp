import { DatePipe, formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { HttpService } from '../../../../../../shared/services/http.service';
import { faAdd, faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { FinanceForm } from './financeForm';

@Component({
  selector: 'app-finance-form',
  standalone: true,
  templateUrl: './finance-form.component.html',
  styleUrl: './finance-form.component.scss',
  imports: [
    RouterModule,
    ReactiveFormsModule,
    DatePipe,
    FontAwesomeModule,
  ]
})
export class FinanceFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_to_edit: any;
  @Input() finance_to_edit: any;
  @Input() finance_details: any;
  @Input() moa_to_edit: any;
  @Input() finance_list: any;
  @Input() moa_list: any;
  @Input() accreditation_list: any;
  @Input() category_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
  ) { }

  faCircleNotch = faCircleNotch;
  faAdd = faAdd;
  faTrashCan = faTrashCan;

  financeForm:FormGroup=FinanceForm();

  show_form: boolean = false;
  is_saving: boolean = false;

  selected_moa: any = [];
  selected_moa_id: any;
  moa_count: any;
  selected_accreditation: any = [];
  moa_notarial_date: any;
  moa_year: any;  
  moa_start_date: any;
  moa_expiry_date: any;
  moa_finance: any;
  moa_finance_count: any;

  accreditation_year: any = [];

  onDelete(){
    this.is_saving = true;
    
    this.http.delete('finance/', this.financeForm.value.id).subscribe({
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

    console.log(this.moa_start_date)

    // this.financeForm.controls['start_date'].setValue(this.moa_start_date);
    this.financeForm.controls['start_date'].setValue(this.moa_start_date);
    this.financeForm.controls['end_date'].setValue(this.moa_expiry_date);

    console.log(this.financeForm.value)

    query = this.http.post('finance', this.financeForm.value)

    query.subscribe ({
      next: (data: any) => {
        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  getAccreditation(data: any) {
    console.log(data)
    const exp_year = new Date(data);
    exp_year.setFullYear(exp_year.getFullYear() - 1);
    console.log(exp_year)

    this.accreditation_year = exp_year.getFullYear();

    console.log(this.accreditation_year)

    for (let index = 0; index < this.accreditation_list.length; index++) {
      if (this.accreditation_year == this.accreditation_list[index].year) {
        this.selected_accreditation = this.accreditation_list[index];
        console.log(this.selected_accreditation)
      } else {
        console.log(this.accreditation_list[index].year)
      }
    }
    console.log(this.accreditation_list)
  }

  getStartDate(data:any) {
    console.log(data)
    const start_date = new Date(data);
    let date = formatDate(start_date, 'yyyy-MM-dd', 'en', 'Asia/Manila');

    return date;
  }

  loadExpiry(date: any, finance_count: any, get_date: string, moa: any) {

    if (get_date == 'start_date') {
      if (finance_count == 0) {
        let start_date = formatDate(date, 'yyyy-MM-dd', 'en', 'Asia/Manila');
        return start_date;

      } else {
        console.log(moa.finances[0].end_date)
        const prev_end_date = new Date(moa.finances[0].end_date);
        prev_end_date.setDate(prev_end_date.getDate() + 1);
        let start_date = formatDate(prev_end_date, 'yyyy-MM-dd', 'en', 'Asia/Manila');

        return start_date;
      }
    } else {
        const start_date = new Date(date);

        start_date.setFullYear(start_date.getFullYear() + 1);
        start_date.setDate(start_date.getDate() - 1);
        let exp_date = formatDate(start_date, 'yyyy-MM-dd', 'en', 'Asia/Manila');

        console.log(exp_date)

        return exp_date;
    }
  }

  countMoa(data: any) {
    let finance_moa = this.finance_list.moa;
    console.log(finance_moa)
    // var count = 0;
    // array.forEach((i:any) => (i === value && count ++));
    // conso
  }

  countFinance(data: any) {
    // let count = data.length();
    // console.log(count)
  }

  closeModal(){
    this.toggleModal.emit('addFinance');
  }

  updateDate(data: any, type: string){
    if (type == 'start') {
      this.moa_start_date = data;
    } else {
      this.moa_expiry_date = data;
    }
  }

  loadMoa(data: string) {
    console.log(data, 'id ito')
    let params: any = {for_finance: 1, id: data};
    // this.http.get('moa', {params}).subscribe({


    this.http.get('moa', {params}).subscribe({
      next: (data: any = []) => {
        this.selected_moa = data.data[0];
        console.log(this.selected_moa)
        this.selected_moa_id = this.selected_moa.id;
        // this.moa_count = this.countMoa(this.selected_moa_id);
        console.log(this.selected_moa.notarial_date);

        let finance_count = this.selected_moa.finances;
        console.log(finance_count.length)
        this.moa_finance_count = (Object.entries(finance_count)?.length);

        this.moa_start_date = this.loadExpiry(this.selected_moa.notarial_date, this.moa_finance_count, 'start_date', this.selected_moa);
        // this.moa_start_date.formatDate(this.moa_start_date, 'yyyy-MM-dd', 'en', 'Asia/Manila');
        // console.log(this.moa_start_date)

        this.moa_expiry_date = this.loadExpiry(this.moa_start_date, this.moa_finance_count, 'end_date', this.selected_moa);
        // this.moa_expiry_date.formatDate(this.moa_expiry_date, 'yyyy-MM-dd', 'en', 'Asia/Manila');
        // console.log(this.moa_expiry_date)

        /* this.moa_year = data.notarial_date;
        this.moa_year = new Date().getFullYear(); */
        this.getAccreditation(this.moa_expiry_date);
      }
    });
    console.log(data, 'moa fetch from dropdown')
  }

  addOneYear(date: any){
    date.setFullYear(date.getFullYear() + 1);
    date.formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');
    this.moa_expiry_date = date;
    console.log(this.moa_expiry_date);
  }

  createForm() {
    let facility_id = this.facility_to_edit;
    let moa_id = this.moa_to_edit;

    this.financeForm = this.formBuilder.group({
      id: [null],
      facility_id: [facility_id],
      moa_id: [moa_id],
      start_date: [null, Validators.required],
      end_date: [null, Validators.required],
      remarks: [null],
    })

    if(this.finance_details) {

      // const dohStatusId = this.accreditation_to_edit.doh_status ? this.accreditation_to_edit.doh_status.id : null;
      // const accreditationStatusId = this.accreditation_to_edit.accreditation_status ? this.accreditation_to_edit.accreditation_status.id : null;

      const startDate = this.finance_details.start_date;
      const endDate = this.finance_details.end_date;

      this.financeForm.patchValue({...this.finance_details,
        // doh_status: dohStatusId,
        // accreditation_status: accreditationStatusId,
        start_date: formatDate(new Date(startDate), 'yyyy-MM-dd', 'en', 'Asia/Manila'),
        end_date: formatDate(new Date(endDate), 'yyyy-MM-dd', 'en', 'Asia/Manila'),
      });
      this.updateDate(startDate, 'start');
      this.updateDate(endDate, 'end');
    } else {
      this.loadMoa(this.moa_to_edit);
    }
    this.show_form = true;
  }
  
  ngOnInit(): void {
      this.createForm();
/*       console.log(this.finance_to_edit)
      console.log(this.moa_list)
      console.log(this.accreditation_list) */
      console.log(this.finance_to_edit)
      console.log(this.moa_to_edit)
      console.log(this.finance_details)
  }
}
