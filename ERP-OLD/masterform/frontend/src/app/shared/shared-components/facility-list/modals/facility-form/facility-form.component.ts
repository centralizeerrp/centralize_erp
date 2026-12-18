import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpService } from '../../../../services/http.service';
import { Observable, Subject, catchError, concat, debounceTime, distinctUntilChanged, filter, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { FacilityForm } from './facilityForm';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons';
import { CommonModule, NgClass, NgFor, NgIf, NgStyle } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-facility-form',
  standalone: true,
  templateUrl: './facility-form.component.html',
  styleUrl: './facility-form.component.scss',
  imports: [
    FontAwesomeModule,
    NgSelectModule,
    ReactiveFormsModule,
    CommonModule,
  ]
})
export class FacilityFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_to_edit: any;
  @Input() facilities: any;
  @Input() server_list: any;
  @Input() regions: any;
  @Input() class_list: any;
  @Input() statuses: any;
  @Input() hpp_list: any;
  @Input() tech_list: any;
  @Input() staff_list: any;


  income_class_list = [
    {id: 1, desc: '1st'},
    {id: 2, desc: '2nd'},
    {id: 3, desc: '3rd'},
    {id: 4, desc: '4th'},
    {id: 5, desc: '5th'},
  ];

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService

  ) { }

  show_form: boolean = false;

  faCircleNotch = faCircleNotch;

  facilityForm:FormGroup=FacilityForm();

  data: any = [];

  user_list: any;
  doh_code: any = [];
  mayor_list: any;

 
  provinces: any;
  municipalities: any;
  barangays: any;

  is_saving: boolean = false;

  onSubmit() {
    this.is_saving = true;
  
    // Create a sanitized copy of the form value
    const sanitizedFormValue = { ...this.facilityForm.value };
  
    // Remove commas from population_count and barangay_count fields
    if (sanitizedFormValue.population_count) {
      sanitizedFormValue.population_count = sanitizedFormValue.population_count.replace(/,/g, '');
    }
  
    if (sanitizedFormValue.barangay_count) {
      sanitizedFormValue.barangay_count = sanitizedFormValue.barangay_count.replace(/,/g, '');
    }

    const hppIds = Array.isArray(sanitizedFormValue.hpp_ids)
      ? sanitizedFormValue.hpp_ids.filter(Boolean)
      : [];
    const techIds = Array.isArray(sanitizedFormValue.tech_ids)
      ? sanitizedFormValue.tech_ids.filter(Boolean)
      : [];

    sanitizedFormValue.hpp_ids = hppIds;
    sanitizedFormValue.tech_ids = techIds;
    // Keep legacy primary FKs in sync (first selected partner).
    sanitizedFormValue.hpp_id = hppIds[0] ?? null;
    sanitizedFormValue.tech_id = techIds[0] ?? null;
    sanitizedFormValue.gida = !!sanitizedFormValue.gida;
    sanitizedFormValue.special = !!sanitizedFormValue.special;

    let query;
  
    if (sanitizedFormValue.id) {
      query = this.http.update('facility/', sanitizedFormValue.id, sanitizedFormValue);
    } else {
      query = this.http.post('facility', sanitizedFormValue);
    }
  
    query.subscribe({
      next: (data: any) => {
        this.is_saving = false;
        this.toastr.success('Facility Recorded');
        this.closeModal();
      },
      error: (err) => {
        this.is_saving = false;
        console.log(err);
        this.toastr.error(err?.error?.message || 'Unable to save facility.', 'Facility');
      },
    });
  }

  loadDemog(loc: any, code: string, include: any, resetChildren = true) {
    if (!code) {
      this.data[include] = [];
      return;
    }

    if (resetChildren) {
      if (loc === 'regions') {
        this.facilityForm.patchValue({
          province_code: null,
          municipality_code: null,
          barangay_code: null,
          code: null,
        });
        this.data.provinces = [];
        this.data.municipalities = [];
        this.data.barangays = [];
        this.facilities = [];
        this.doh_code = null;
      } else if (loc === 'provinces') {
        this.facilityForm.patchValue({
          municipality_code: null,
          barangay_code: null,
          code: null,
        });
        this.data.municipalities = [];
        this.data.barangays = [];
        this.facilities = [];
        this.doh_code = null;
      } else if (loc === 'municipalities') {
        this.facilityForm.patchValue({
          barangay_code: null,
        });
        this.data.barangays = [];
      }
    }

    this.http.get('libraries/'+loc+'/'+code,{params:{'include':include, 'per_page':'all'}}).subscribe({
      next: (data: any) =>
        {
        this.data[include] = data.data[include]
        },
      error: err => console.log(err)
    });
  }

  onMunicipalityChange(): void {
    const municipalityCode = this.facilityForm.value.municipality_code;
    this.loadDemog('municipalities', municipalityCode, 'barangays');
    this.loadFacilities(municipalityCode);
  }

  loadFacilities(municipalities: any, resetCode = true) {
    if (!municipalities) {
      this.facilities = [];
      return;
    }

    if (resetCode) {
      this.facilityForm.patchValue({ code: null });
      this.doh_code = null;
    }

    this.http.get('libraries/facilities', {params:{'filter[municipality_code]': municipalities, 'per_page': 'all'}}).subscribe({
      next: (data: any = []) => {
        this.facilities = data.data;
      },
      error: err => console.log(err)
    });
  }

  loadCode(data: any[]) {
    this.doh_code = data;

    this.facilityForm.patchValue({code: data})
  }

  createForm() {
    this.facilityForm = this.formBuilder.group({
      id: [null],
      code: ['', Validators.required],
      record_id: [null],
      server_version: [null, Validators.required],
      region_code: [null, Validators.required],
      province_code: [null, Validators.required],
      municipality_code: [null, Validators.required],
      barangay_code: [null, Validators.required],
      address: [null],
      facility_email: [null, [Validators.required, Validators.email]],
      gida: [null],
      barangay_count: [null],
      population_count: [null],
      income_class: [null],
      facility_classification: [null, Validators.required],
      hpp_id: [null],
      tech_id: [null],
      hpp_ids: [[], [Validators.required, Validators.minLength(1)]],
      tech_ids: [[], [Validators.required, Validators.minLength(1)]],
      special: [null],
    });
    
  
    if(this.facility_to_edit){
      this.patchData();

    } else {
    this.show_form = true;

    }

  }

  private partnerIdsFromFacility(facility: any, pluralKey: 'hpps' | 'techs', singularIdKey: 'hpp_id' | 'tech_id'): string[] {
    const fromPlural = Array.isArray(facility?.[pluralKey])
      ? facility[pluralKey].map((user: any) => user?.id).filter(Boolean)
      : [];
    if (fromPlural.length) {
      return fromPlural;
    }
    return facility?.[singularIdKey] ? [facility[singularIdKey]] : [];
  }

  patchData() {
    const hppIds = this.partnerIdsFromFacility(this.facility_to_edit, 'hpps', 'hpp_id');
    const techIds = this.partnerIdsFromFacility(this.facility_to_edit, 'techs', 'tech_id');

    this.facilityForm.patchValue({...this.facility_to_edit,
      region_code: this.facility_to_edit.facility.region_code,
      province_code: this.facility_to_edit.facility.province_code,
      municipality_code: this.facility_to_edit.facility.municipality_code,
      barangay_code: this.facility_to_edit.facility.barangay_code,
      gida: !!this.facility_to_edit.gida,
      special: !!this.facility_to_edit.special,
      hpp_ids: hppIds,
      tech_ids: techIds,
      hpp_id: hppIds[0] ?? this.facility_to_edit.hpp_id ?? null,
      tech_id: techIds[0] ?? this.facility_to_edit.tech_id ?? null,
    });

    if (this.facilityForm.value.barangay_count) {
      const formattedBarangayCount = this.formatWithCommas(this.facilityForm.value.barangay_count.toString());
      this.facilityForm.patchValue({ barangay_count: formattedBarangayCount });
    }
  
    if (this.facilityForm.value.population_count) {
      const formattedPopulationCount = this.formatWithCommas(this.facilityForm.value.population_count.toString());
      this.facilityForm.patchValue({ population_count: formattedPopulationCount });
    }

    // Load child options without wiping the values we just patched.
    this.loadDemog('regions', this.facilityForm.value.region_code, 'provinces', false);
    this.loadDemog('provinces', this.facilityForm.value.province_code, 'municipalities', false);
    this.loadDemog('municipalities', this.facilityForm.value.municipality_code, 'barangays', false);

    this.loadFacilities(this.facilityForm.value.municipality_code, false);
    this.loadCode(this.facilityForm.value.code);

    // if( Object.entries(this.facilities).length > 0) this.show_form = true;
    this.show_form = true;
  }

  loadFormLibraries() {
    this.show_form = false;
    const getFacility = this.http.get('libraries/facilities');
    const getServer = this.http.get('libraries/system');
    const getRegions = this.http.get('libraries/regions', {params:{per_page:'all'}});
    const getClassification = this.http.get('libraries/facility-classification');
    const getHpp = this.http.get('user', {params:{department_id:'2', per_page:'all'}});
    const getTech = this.http.get('user', {params:{department_id:'1', per_page:'all'}});
  
    forkJoin([getFacility, getServer, getRegions, getClassification, getHpp, getTech]).subscribe({
      next: ([dataFacility, dataServer, dataRegions, dataClassification, dataHpp, dataTech]: any) => {
  
        this.facilities = dataFacility.data;
        this.server_list = dataServer.data;
        this.regions = dataRegions.data;
        this.class_list = dataClassification.data;
        this.hpp_list = dataHpp.data;
        this.tech_list = dataTech.data;

        this.createForm();
      },
      error: err => console.log(err)
    });

  }

  closeModal() {
    this.toggleModal.emit('add');
  }

  errors: any = [];

  toggleError(name: string){
    this.errors[name] = !this.errors[name];

    if(this.errors['error'] === false) {
      this.closeModal();
    }
  }

  get f(): { [key: string]: AbstractControl } {
    return this.facilityForm.controls;
  }
  
onKeyPress(event: KeyboardEvent): void {
  const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab'];
  const regex = /^[0-9]$/; // Allows only numbers (no commas directly from typing)

  if (!regex.test(event.key) && !allowedKeys.includes(event.key)) {
    event.preventDefault();
  }
}

onInput(event: Event, controlName: 'barangay_count' | 'population_count'): void {
  const input = event.target as HTMLInputElement;
  const numericValue = input.value.replace(/[^0-9]/g, '');
  const formattedValue = this.formatWithCommas(numericValue);

  input.value = formattedValue;
  this.facilityForm.get(controlName)?.setValue(formattedValue, { emitEvent: false });
  this.cdr.detectChanges();
}

formatWithCommas(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

  ngOnInit(): void {
    this.loadFormLibraries();
  }
}
