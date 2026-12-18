import { NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { HttpService } from '../../../../../../shared/services/http.service';
import { StaffForm } from './staff-form';
import { forkJoin, Observable } from 'rxjs';
import { faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { error } from 'console';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-staff-form',
  standalone: true,
  templateUrl: './staff-form.component.html',
  styleUrl: './staff-form.component.scss',
  imports: [
    FontAwesomeModule,
    ReactiveFormsModule,
    NgFor,
    NgIf,
    NgSelectModule,
    FormsModule
    
  ]
})

export class StaffFormComponent implements OnInit {

  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_id: any;

  @Input() staff_to_edit: any;
  @Input() status_list: any;
  @Input() suffix_list: any;
  @Input() designation_list: any;
  @Input() roles_list: any;
  @Input() selected_staff: any;

constructor (
  private http: HttpService,
  private formBuilder: FormBuilder,
  private router: Router,
  private toastr: ToastrService
) {}

faCircleNotch=faCircleNotch;
faTrashCan = faTrashCan;

staffForm: FormGroup = StaffForm();

show_form: boolean = false;

is_saving: boolean = false;

roles!: Observable<any[]>;

selectedRoles : any;

adminRoles: any = [];

onSubmit() {
  console.log(this.adminRoles);
  this.is_saving = true;


  let adminArray: any[] =[];

  if(this.adminRoles && this.adminRoles.length > 0){
    this.adminRoles.forEach((obj:any, index:any) => {
      console.log(obj);
      console.log(index);
   
      let item={facility_staff_id:this.facility_id,admin_roles_id:obj}

      
      adminArray.push(item);
    });
  }
  console.log(adminArray);

  this.staffForm.patchValue({
    admin_roles:adminArray
  })

     this.http.post('facility-staff', this.staffForm.value).subscribe({
      next: (data: any) => {
        console.log(data);
        this.toastr.success('Staff Recorded');
        this.is_saving = false;
        this.closeModal();
    },
    error: err => {console.log(err); this.is_saving = false;}
  })
}

onDelete(){
  this.is_saving = true;
    let query;

      query = this.http.delete('facility-staff/', this.staffForm.value.id)

      query.subscribe({
        next: () => {
          this.is_saving = false;
          this.toastr.success('Staff Deleted'); 
          this.closeModal();
        },
        error: err => console.log(err)
      })
}

closeModal() {
  this.toggleModal.emit('addStaff');
}


  createForm() { 

    this.staffForm = this.formBuilder.group({
      id: [null],
      facility_id: [this.facility_id, [Validators.required]],
      first_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern('[a-zA-ZÑñ. -][a-zA-ZÑñ. -]+')]],
      middle_name: [''],
      last_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern('[a-zA-ZÑñ. -][a-zA-ZÑñ. -]+')]],
      suffix_name: [''],
      contact_number: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11), Validators.pattern('[0-9]*')]],
      email: ['', [Validators.required, Validators.email]],
      designation: ['', Validators.required],
      admin_roles:[[]],
      point_person: [false],
      status: [0],
    });
    
    console.log("selected_staff:", this.selected_staff);
    
    if (this.selected_staff) {
      this.staffForm.patchValue({
        ...this.selected_staff,
      });

      this.selected_staff.admin_roles.forEach((obj:any, index:any)  => {
        console.log(obj);
        console.log(index);
        
        this.adminRoles.push(obj.id);
      }) 
     
    }

    

    this.show_form = true;
  }

  ngOnInit(): void {
    this.createForm();
    console.log(this.selected_staff);
 
 
  }

}
