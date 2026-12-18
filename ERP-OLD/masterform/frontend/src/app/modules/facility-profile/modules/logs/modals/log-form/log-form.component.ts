import { CommonModule, formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpService } from '../../../../../../shared/services/http.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons';
import { logForm } from './logForm';
import { forkJoin } from 'rxjs';
import { ToastrModule, ToastrService } from 'ngx-toastr';

@Component({
  standalone: true,
  selector: 'app-log-form',
  templateUrl: './log-form.component.html',
  styleUrl: './log-form.component.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    ToastrModule
  ]
})
export class LogFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() log_details: any;
  @Input() facility_id: any;

  @Input() status_list: any;
  @Input() cat_list: any;
  @Input() subcat_list: any;
  @Input() dept_list: any;
  @Input() selected_logs: any;

  faCircleNotch = faCircleNotch;
  logForm:FormGroup=logForm();

  show_form: boolean = false;
  is_saving: boolean = false;
  max_date: string = formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en', 'Asia/Manila');
  onSubmit() {
    this.is_saving = true;

    this.http.post('logs', this.logForm.value).subscribe({
      next: (data: any) => {
        console.log(data);
        this.toastr.success('Successfully Recorded', 'Logs');
        this.is_saving = false;
        this.closeModal();
      },
      error: err => { console.log(err); this.is_saving = false;}
    })
  }

  closeModal() {
    this.toggleModal.emit('addLogs');
  }

  createForm() {
    this.logForm = this.formBuilder.nonNullable.group({
      id: [null, [Validators.required]],
      facility_id: [this.facility_id, [Validators.required]],
      // user_id: ['', [Validators.required]],
      start_date: ['', [Validators.required]],
      end_date: [null, [Validators.required]],
      department_id: ['', [Validators.required]],
      status_id: [6, [Validators.required]],
      category_id: ['', [Validators.required]],
      sub_category_id: ['', [Validators.required]],
      title: ['', [Validators.required]],
      details: ['', [Validators.required]],
      action_feedback: [''],
      action_partner: ['', [Validators.required]],
    });

    if(this.selected_logs) {
      this.logForm.patchValue({
        ...this.selected_logs,
        start_date: formatDate(new Date(this.selected_logs.start_date), 'yyyy-MM-dd HH:mm:ss', 'en', 'Asia/Manila'),
        end_date: this.selected_logs.end_date ? formatDate(new Date(this.selected_logs.end_date), 'yyyy-MM-dd HH:mm:ss', 'en', 'Asia/Manila') : null
      });

      this.logForm.controls['department_id'].disable();
      this.logForm.controls['start_date'].disable();
      this.logForm.controls['category_id'].disable();
      this.logForm.controls['sub_category_id'].disable();
      this.logForm.controls['title'].disable();
      this.logForm.controls['details'].disable();
    }
    this.show_form = true;
  }

  loadLibraries() {
    const getStatus = this.http.get('libraries/status');
    const getCategory = this.http.get('libraries/log-category');
    const getSubCategory = this.http.get('libraries/log-subcategory');
    const getDepartment = this.http.get('libraries/user-department');

    forkJoin([getStatus, getCategory, getSubCategory, getDepartment]).subscribe({
      next:([dataStatus, dataCategory, dataSubCategory, dataDepartment]: any) => {
        this.status_list = dataStatus.data;
        this.cat_list = dataCategory.data;
        this.subcat_list = dataSubCategory.data;
        this.dept_list = dataDepartment.data;

        this.createForm();
      },
      error: err => console.log(err)
    });
  }

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    console.log(this.status_list);

    this.loadLibraries();
  }
}
