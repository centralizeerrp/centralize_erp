import { formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { faAdd, faCircleNotch, faEdit, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../../../shared/services/http.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-mayors-modal',
  templateUrl: './mayors-modal.component.html',
  styleUrl: './mayors-modal.component.scss'
})
export class MayorsModalComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() selected_muncipality!: any;
  faTrashCan = faTrashCan;
  faAdd = faAdd;
  faEdit = faEdit;
  faCircleNotch = faCircleNotch;

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');
  is_saving: boolean = false;
  is_loading: boolean = false;

  mayorList: any[] = [];

  mayorsForm: FormGroup = new FormGroup ({
    id: new FormControl<string|null>(null),
    municipality_code: new FormControl<string|null>(null),
    mayor_name: new FormControl<string|null>(null),
    start_date: new FormControl<string|null>(null),
    end_date: new FormControl<string|null>(null),
    facility_id: new FormControl<string|null>(null),
  });

  onSubmit() {
    this.is_saving = true;

    let query;
    if(this.mayorsForm.value.id) {
      query = this.http.update('municipality-mayor/', this.mayorsForm.value.id, this.mayorsForm.value);
    } else {
      query = this.http.post('municipality-mayor', this.mayorsForm.value);
    }

    query.subscribe({
      next: (data: any) => {
        this.loadData();
        this.is_saving = false;
      },
      error: err => console.log(err)
    });
  }

  editMayor(data:any) {
    this.mayorsForm.patchValue({
      id: data.id,
      municipality_code: data.municipality.psgc_10_digit_code,
      mayor_name: data.mayor_name,
      start_date: data.start_date,
      end_date: data.end_date,
      facility_id: data.facility ? data.facility.id : null
    });
  }

  loadData() {
    this.is_loading = true;
    let params = {municipality_code: this.selected_muncipality.data[0].psgc_10_digit_code};
    this.http.get('municipality-mayor', { params }).subscribe({
      next: (data: any) => {
        this.mayorList = data.data;
        this.createForm();
      },
      error: err => console.log(err)
    });
  }

  createForm() {
    this.mayorsForm = this.formBuilder.nonNullable.group({
      id: [''],
      municipality_code: [this.selected_muncipality.data[0].psgc_10_digit_code, Validators.required],
      mayor_name: ['', Validators.required],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      facility_id: [null]
    });

    this.is_loading = false;
  }

  closeModal() {
    this.toggleModal.emit();
  }

  constructor(
    private http: HttpService,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.loadData()
  }
}
