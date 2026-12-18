import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../shared/services/http.service';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons';
import { EquipmentForm } from './equipmentForm';
import { CommonModule, DatePipe, formatDate } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-equipment-form',
  standalone: true,
  templateUrl: './equipment-form.component.html',
  styleUrl: './equipment-form.component.scss',
  imports: [
    RouterModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    DatePipe,
    CommonModule,
  ]
})
export class EquipmentFormComponent implements OnInit{
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_to_edit: any;
  @Input() technical_equipment_details: any;
  @Input() device_type_list: any;
  @Input() device_brand_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router
  ) { }

  faCircleNotch = faCircleNotch;

  equipmentForm:FormGroup=EquipmentForm();

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');

  show_form: boolean = false;
  is_saving: boolean = false;

  routerBrands: any;

  getRouterBrands() {
    let params = {router: 1}
    this.http.get('libraries/device-brand', {params}).subscribe({
      next: (data: any) => {
        this.routerBrands = data.data;

        console.log(this.routerBrands)
      }
    });
  }

  onSubmit() {
    this.is_saving = true;
    let query;

    const entry = this.equipmentForm.value;
    const quantity = this.equipmentForm.value.quantity;

    delete entry.quantity;

    query = this.http.post('technical-equipment', entry)

    if (quantity > 1) {
      const requests = [];

      for (let i = 0; i < quantity; i++) {
        requests.push(this.http.post('technical-equipment', entry));
      }

      forkJoin(requests).subscribe({
        next: (results) => {
          this.is_saving = false;
          this.closeModal();
        },
        error: err => console.log(err)
    });

    } else {

      query.subscribe ({
        next: (data: any) => {
          this.is_saving = false;
          this.closeModal();
        },
        error: err => console.log(err)
      })

    }
  }

  closeModal() {
    this.toggleModal.emit('addEquipment');
  }

  createForm() {
    let facility_id = this.facility_to_edit;

    this.equipmentForm = this.formBuilder.group({
      id: [null],
      facility_id: [facility_id],
      date_acquired: [null, [Validators.required]],
      date_divested: [null],
      device_type: [null, [Validators.required]],
      device_brand: [null, [Validators.required]],
      brand_others: [null, [Validators.required]],
      device_specs: [null, [Validators.required]],
      quantity: [1, [Validators.required]],
    })

    if(this.technical_equipment_details) {
      const typeId = this.technical_equipment_details.type ? this.technical_equipment_details.type.id : null;
      const brandId = this.technical_equipment_details.brand ? this.technical_equipment_details.brand.id : null;

      this.equipmentForm.patchValue({...this.technical_equipment_details,
        date_acquired: this.technical_equipment_details.date_acquired ? formatDate(this.technical_equipment_details.date_acquired, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        date_divested: this.technical_equipment_details.date_divested ? formatDate(this.technical_equipment_details.date_divested, 'yyyy-MM-dd', 'en', 'Asia/Manila') : null,
        device_type: typeId,
        device_brand: brandId,
      });
    }
    this.show_form = true;
  }

  get f(): { [key: string]: AbstractControl } {
    return this.equipmentForm.controls;
  }

  ngOnInit(): void {
    console.log(this.technical_equipment_details)
    this.getRouterBrands();
    this.createForm();
  }
}
