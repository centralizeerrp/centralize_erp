import { CommonModule, formatDate, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MovementForm } from '../moa-movement-form';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { HttpService } from '../../../../../../../../shared/services/http.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-moa-movement-form',
  standalone: true,
  templateUrl: './moa-movement-form.component.html',
  styleUrl: './moa-movement-form.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    NgSelectModule,
    NgIf,
  ]
})
export class MoaMovementFormComponent implements OnInit {

  @Output() addingMovement = new EventEmitter<any>();

  @Input() selected_movement: any;
  @Input() moa_id: any;
  @Input() movement_list: any;
  @Input() moa_list: any;
  @Input() user_list: any;
  @Input() staff_list: any;

  is_saving: boolean = false;

  movementForm:FormGroup=MovementForm();

  onSubmit(){
    this.is_saving = true;

    this.http.post('moa-movement', this.movementForm.value).subscribe({
      next: (data:any) => {
        console.log(data);
        this.toastr.success('Successfully Recorded', 'MOA Movement');
        this.is_saving = false;
        this.closeModal();
      },
      error: err => { console.log(err); this.is_saving = false;}
    })

    console.log(this.movementForm);
  }


  closeModal() {
    this.addingMovement.emit('addMovement');
  }

  createForm(){
    this.movementForm = this.formBuilder.group({
        id: [null],
        moa_id: [this.moa_id],
        movement_status: ['', Validators.required],
        sent_date: [''],
        received_date: [''],
        sent_by: [''],
        sent_by_others: [''],
        received_by: [''],
        received_by_others: [''],
        sent_by_staff: [''],
        received_by_staff: [''],
        tracking_number: [''],
        final_transaction: [''],
        remarks: [''],
    })

    console.log(this.selected_movement)
    if(this.selected_movement){
      this.movementForm.patchValue({
        ...this.selected_movement,
        sent_date: this.selected_movement.sent_date ? formatDate(this.selected_movement.sent_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        received_date: this.selected_movement.received_date ? formatDate(this.selected_movement.received_date, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
      })

    }

    this.movementForm.controls['movement_status'].valueChanges.subscribe(() => {
      this.disableSelections();
    });
  }


  disableSelections(){

      const movementStatus = this.movementForm.controls.movement_status.value;

      this.enableSelections();

      if(movementStatus === '1') {
        this.f['sent_date'].disable();
        this.f['received_date'].disable();
        this.f['sent_by'].disable();
        this.f['received_by'].disable();
        this.f['sent_by_staff'].disable();
        this.f['received_by_staff'].disable();
        this.f['sent_by_others'].disable();
        this.f['received_by_others'].disable();
        this.f['tracking_number'].disable();
      }

      else if(movementStatus === '2') {
        this.f['sent_by_others'].disable();
        this.f['sent_by_staff'].disable();
        this.f['received_date'].disable();
        this.f['received_by_staff'].disable();
        this.f['received_by_others'].disable();
        this.f['tracking_number'].disable();
      }

      else if(movementStatus === '3') {
        this.f['received_date'].disable();
        this.f['received_by'].disable();
        this.f['received_by_others'].disable();
        this.f['received_by_staff'].disable();
        this.f['sent_by_staff'].disable();
      }

      else if(movementStatus === '4') {
        this.f['sent_by'].disable();
        this.f['sent_by_staff'].disable();
        this.f['sent_by_others'].disable();
        this.f['sent_date'].disable();
        this.f['received_by'].disable();
      }

      else if(movementStatus === '5') {
        this.f['sent_by'].disable();
        this.f['sent_by_staff'].disable();
        this.f['sent_by_others'].disable();
        this.f['sent_date'].disable();
        this.f['received_by'].disable();
        this.f['tracking_number'].disable();
      }

      else if(movementStatus === '6') {
        this.f['sent_by'].disable();
        this.f['sent_by_staff'].disable();
        this.f['sent_by_others'].disable();
        this.f['sent_date'].disable();
        this.f['received_by_staff'].disable();
      }

      else if(movementStatus === '7') {
        this.f['sent_by'].disable();
        this.f['received_date'].disable();
        this.f['received_by'].disable();
        this.f['received_by_others'].disable();
        this.f['received_by_staff'].disable();
      }
  }

  enableSelections(){
    this.f['sent_date'].enable();
    this.f['received_date'].enable();
    this.f['sent_by'].enable();
    this.f['sent_by_staff'].enable();
    this.f['received_by'].enable();
    this.f['received_by_staff'].enable();
    this.f['sent_by_others'].enable();
    this.f['received_by_others'].enable();
    this.f['tracking_number'].enable();
  }

  get f(): { [key: string]: AbstractControl } {
    return this.movementForm.controls;
  }

  constructor (
    private formBuilder: FormBuilder,
    private http: HttpService,
    private toastr: ToastrService
  ){ }

  ngOnInit(): void {
    this.createForm();

    console.log(this.movement_list);

  }

}
