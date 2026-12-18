import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../shared/services/http.service';
import { formatDate } from '@angular/common';
import { faAdd, faCircleNotch, faEdit, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-health-officers-modal',
  templateUrl: './health-officers-modal.component.html',
  styleUrl: './health-officers-modal.component.scss'
})
export class HealthOfficersModalComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() selected_muncipality!: any;
  faTrashCan = faTrashCan;
  faAdd = faAdd;
  faEdit = faEdit;
  faCircleNotch = faCircleNotch;

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');
  is_saving: boolean = false;
  is_loading: boolean = false;

  healthOfficerList: any[] = [];

  healthOfficerForm: FormGroup = new FormGroup ({
    id: new FormControl<string|null>(null),
    municipality_code: new FormControl<string|null>(null),
    health_officer_name: new FormControl<string|null>(null),
    start_date: new FormControl<string|null>(null),
    end_date: new FormControl<string|null>(null),
    facility_id: new FormControl<string|null>(null),
  });

  onSubmit() {
    this.is_saving = true;

    let query;
    if(this.healthOfficerForm.value.id) {
      query = this.http.update('municipality-health-officer/', this.healthOfficerForm.value.id, this.healthOfficerForm.value);
    } else {
      query = this.http.post('municipality-health-officer', this.healthOfficerForm.value);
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
    console.log(data)
    this.healthOfficerForm.patchValue({
      id: data.id,
      municipality_code: data.municipality.psgc_10_digit_code,
      health_officer_name: data.health_officer_name,
      start_date: data.start_date,
      end_date: data.end_date,
      facility_id: data.facility ? data.facility.id : null
    });
  }

  loadData() {
    this.is_loading = true;
    let params = {municipality_code: this.selected_muncipality.data[0].psgc_10_digit_code};
    this.http.get('municipality-health-officer', { params }).subscribe({
      next: (data: any) => {
        this.healthOfficerList = data.data;
        console.log(this.healthOfficerList)
        this.createForm();
      },
      error: err => console.log(err)
    });
  }

  createForm() {
    this.healthOfficerForm = this.formBuilder.nonNullable.group({
      id: [''],
      municipality_code: [this.selected_muncipality.data[0].psgc_10_digit_code, Validators.required],
      health_officer_name: ['', Validators.required],
      start_date: ['', Validators.required],
      end_date: [''],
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
    console.log(this.selected_muncipality)
    this.loadData()
  }
}
