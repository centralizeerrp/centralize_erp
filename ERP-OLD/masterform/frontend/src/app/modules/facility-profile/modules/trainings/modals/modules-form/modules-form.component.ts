import { formatDate, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { HttpService } from '../../../../../../shared/services/http.service';
import { ModulesForm } from './modules-form';
import { forkJoin } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { faTrashCan } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-modules-form',
  standalone: true,
  templateUrl: './modules-form.component.html',
  styleUrl: './modules-form.component.scss',
  imports: [
    FontAwesomeModule,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
    NgFor
  ]
})
export class ModulesFormComponent implements OnInit {
  @Input() facility_id:any;
  @Input() modules_to_edit: any;
  @Input() facility_training_id: any;
  @Input() selected_modules: any;
  @Input() modules_list: any;
  @Input() hpp_list: any;
  @Input() tech_list: any;
  @Output() toggleModule = new EventEmitter<any>();

  faTrashCan = faTrashCan;


  modulesForm: FormGroup = ModulesForm();

  show_form = true;
  is_saving = false;

  training_details: any = [];

  trainingModules: any = [];

  onDelete(){
    this.is_saving = true;
    let query;

      query = this.http.delete('training-module/', this.modulesForm.value.id)

      query.subscribe({
        next: () => {
          this.is_saving = false;
          this.toastr.success('Module Deleted');
          this.closeModal();
        },
        error: err => console.log(err)
      })
  }

  onSubmit() {

    console.log(this.modulesForm);
    this.is_saving = true;

    let modulesArray: any[]=[];

    if(this.trainingModules && this.trainingModules.length > 0){
      this.trainingModules.forEach((obj:any, index:any) => {
        console.log(obj);
        console.log(index);
        let item={facility_training_id:this.facility_id,module_id:obj}
        
        modulesArray.push(item);
      });
    }

    console.log(modulesArray);

    this.modulesForm.patchValue({
      training_modules:modulesArray
    })

    this.http.post('training-module', this.modulesForm.value).subscribe({
      next: (data: any) => {
        console.log(data);
        this.toastr.success('Module Recorded');
        this.is_saving = false;
        this.closeModal();
    },
    error: err => {console.log(err); this.is_saving = false;}
  })
  }

  closeModal(){
    this.toggleModule.emit('addModule');
  }

  createForm(){
    this.modulesForm=this.formBuilder.group({
      id:[null],
      facility_training_id:[this.facility_training_id],
      modules:[[], Validators.required],
      module_date:['', Validators.required],
      status:[null],
      hpp_id:['', Validators.required],
      tech_id:['', Validators.required]
    })

    if(this.selected_modules) {

      console.log("selected_modules:", this.selected_modules);


 /*      let training_arr: any[]= [];

      Object.entries(this.selected_modules.training_module).forEach(([key, value], index) => {
           training_arr.push(value)
           console.log(value);
       
      }) */
   /*    const training = this.selected_modules.training_module;
      let training_arr: any[]= [];

  
      training.forEach((obj:any, index:any)  => {
        console.log(obj);
        console.log(index);
        training_arr.push(obj)
        this.selected_modules.training_module.push(obj);
      })  */

      this.modulesForm.patchValue({
        ...this.selected_modules,
        module_date: this.selected_modules.module_date ? formatDate(this.selected_modules.module_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        modules: [this.selected_modules.training_module.id]
      });

    }

    this.show_form = true;

  }


  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private toastr: ToastrService
  ){}

  ngOnInit(): void {
    this.createForm();
   
  }

}
