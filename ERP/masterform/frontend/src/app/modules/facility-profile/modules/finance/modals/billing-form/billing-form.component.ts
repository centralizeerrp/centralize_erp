import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../shared/services/http.service';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { faAdd, faCircleNotch, faSquarePlus, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { BillingForm } from './billingForm';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgxCurrencyDirective } from 'ngx-currency';

@Component({
  selector: 'app-billing-form',
  standalone: true,
  imports: [
    CommonModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    NgxCurrencyDirective,
  ],
  templateUrl: './billing-form.component.html',
  styleUrl: './billing-form.component.scss'
})
export class BillingFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() facility_to_edit: any;
  @Input() finance_to_edit: any;
  @Input() finance_list: any;
  @Input() moa_list: any;
  @Input() accreditation_list: any;
  @Input() category_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
  ) { }

  faCircleNotch = faCircleNotch;
  faAdd = faAdd;
  faSquarePlus = faSquarePlus;
  faTrashCan = faTrashCan;

  billingForm:FormGroup=BillingForm();

  show_form: boolean = false;
  is_saving: boolean = false;

  finance_details: any = [];
  finance_start: any;
  finance_end: any;

  billing_details: any = [];
  delete_billing: { data: any; type: string; index: number }[] = [];

  facility_accreditation: any = [];
  selected_accreditation: any = [];

  filtered_accreditations: any = [];

  selectedCategoryIds: number[] = [];

  savedCategoryIds: Set<number> = new Set();

  amount!: number;

  lastCategoryIndex: number = 0;

  loadFinance(data: string) {
    this.http.get('finance/' + data).subscribe({
      next: (data: any = []) => {
        this.finance_details = data.data;
        this.finance_start = this.getYearOnly(this.finance_details.start_date);
        this.finance_end = this.getYearOnly(this.finance_details.end_date);

        this.billing_details = this.finance_details.billing;

        this.createForm();
      }
    });
  }

  getYearOnly(data: string) {
    let date_year: Date = new Date(data);

    return date_year.getFullYear();
  }

  createForm() {
    let finance_id = this.finance_to_edit;

    this.billingForm = this.formBuilder.group({
      id: [null],
      finance_id: [finance_id],
      category: this.formBuilder.array([]),
      accreditation: this.formBuilder.array([]),
    })

    if(this.billing_details && this.billing_details.length > 0){
      this.billing_details.forEach((detail: any) => {
        if (detail.accreditation) {
          this.addAccreditation({
            billing_id: detail.id,
            accreditation_id: detail.accreditation.id,
            amount: this.amountFormat(detail.amount),
          });
        }

        if (detail.category) {
          const categoryId = detail.category.id;
          this.savedCategoryIds.add(categoryId);

          this.addCategory({
            billing_id: detail.id,
            category_id: detail.category.id,
            amount: this.amountFormat(detail.amount),
          });
        }
      });

    } else {
      this.populateCategories();

      this.show_form = true;
    }
      this.show_form = true;
  }

  amountFormat(amount: string): string {
    return amount ? amount.replace(/,/g, '') : '';
  }

  populateCategories() {
    const categoryArray = this.billingForm.get('category') as FormArray;

    const defaultCategories = [1, 3];
  
    defaultCategories.forEach((element: any) => {
      const categoryGroup = this.formBuilder.group({
        category_id: [element],
        amount: [null, [Validators.required, Validators.pattern('[0-9]*')]],
      });
      categoryArray.push(categoryGroup);

      this.lastCategoryIndex = categoryArray.length - 1;
    });
  }

  getCategories(index: number) {
    const selectedIds = this.category.controls
      .map((control, i) => i !== index ? control.get('category_id')?.value : null)
      .filter(id => id !== null);
    
    const currentId = this.category.at(index).get('category_id')?.value;

    return this.category_list.filter((item: any) => {
      const isSelected = selectedIds.includes(item.id);
      const isCurrent = item.id === currentId;
      const isActive = item.active === 1;
      const isSaved = this.savedCategoryIds.has(item.id);

      return (!isSelected && (isActive || isSaved)) || isCurrent;
    });
  }

  onCategoryChange(index: number) {
    const selectedCategory = this.category.at(index).get('category_id')?.value;

    if (selectedCategory && !this.selectedCategoryIds.includes(selectedCategory)) {
      this.selectedCategoryIds.push(selectedCategory);
    }

    else if (selectedCategory && this.selectedCategoryIds.includes(selectedCategory)) {
      const idx = this.selectedCategoryIds.indexOf(selectedCategory);
      if (idx > -1) {
        this.selectedCategoryIds.splice(idx, 1); // Remove the selected category
      }
    }
  }

  getTotalAmount(): string {
    const total = this.category.controls.reduce((sum, control) => {
      const value = control.get('amount')?.value || '0';
      const cleaned = this.formatAmount(value);
      const numeric = parseFloat(cleaned) / 100;
      return sum + numeric;
    }, 0);
  
    const [whole, decimal = '00'] = total.toFixed(2).split('.');
    const formattedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${formattedWhole}.${decimal}`;
  }

  get category(): FormArray {
    return this.billingForm.get('category') as FormArray;
  }

  get accreditation(): FormArray {
    return this.billingForm.get('accreditation') as FormArray;
  }

  get isAllCategoriesSelected(): boolean {
    const selectedIds = this.category.controls
    .map(control => control.get('category_id')?.value)
    .filter(id => id !== null);

    return selectedIds.length >= this.category_list.length;
  }

  addAccreditation(data?: { billing_id: string; accreditation_id: number; amount: string }): void {
    const accreditationGroup = this.formBuilder.group({
      billing_id: [data?.billing_id],
      accreditation_id: [data?.accreditation_id || null],
      amount: [data?.amount || null, [Validators.required, Validators.pattern('[0-9]*')]],
    });
    this.accreditation.push(accreditationGroup);
  }

  addCategory(data?: { billing_id: string; category_id: number; amount: string }): void {
    const categoryGroup = this.formBuilder.group({
      billing_id: [data?.billing_id],
      category_id: [data?.category_id || null],
      amount: [data?.amount || null, [Validators.required, Validators.pattern('[0-9]*')]],
    });
    this.category.push(categoryGroup);
    this.lastCategoryIndex = this.category.length - 1;
  }

  closeModal(){
    this.toggleModal.emit('addBilling');
  }

  onDelete(data: any, type: string, index: number): void {
    this.is_saving = true;

    if (type == 'accreditation') {
      this.accreditation.removeAt(index);
    } else if (type == 'category') {
      this.category.removeAt(index);
      this.lastCategoryIndex = this.category.length - 1;
    }

    if (data !== undefined) {
      this.delete_billing.push({ data, type, index })
    }
  }

  onSubmit(){
    this.is_saving = true;
    let query;

    const formValue = { ...this.billingForm.value };

    formValue.accreditation = formValue.accreditation
    .filter((item: any) => item.accreditation_id && item.amount && parseFloat(item.amount) !== 0)
    .map((item: any) => ({
      ...item,
      amount: this.formatAmount(item.amount)
    }));

    formValue.category = formValue.category
    .filter((item: any) => item.category_id && item.amount && parseFloat(item.amount) !== 0)
    .map((item: any) => ({
      ...item,
      amount: this.formatAmount(item.amount)
    }));

    if (this.delete_billing.length > 0) {
      const pendingDeletion = [...this.delete_billing];

      pendingDeletion.forEach((deletion) => {
        this.http.delete('finance-billing/', deletion.data).subscribe({
          next: () => {
            this.delete_billing = pendingDeletion.filter(
              (item) => item !== deletion
            );
          },
          error: (err) => {
            console.error(`Error deleting item with ID: ${deletion.data}`, err);
          },
          complete: () => {
            if (this.delete_billing.length === 0) {
              // All deletions processed
              this.is_saving = false;
              console.log('All deletions completed.');
            }
          },
        });
      });
    }

    query = this.http.post('finance-billing', formValue)

    query.subscribe ({
      next: (data: any) => {
        this.is_saving = false;
        this.closeModal();
      },
      error: err => console.log(err)
    })
  }

  formatAmount(amount: any): string {
    const amountString = amount.toString();
    const [whole, decimal] = amountString.split('.');

     // If there is no decimal part, assume ".00" and add "00" without the decimal point
    if (!decimal) {
      return `${whole}00`;
    }
  
    // If decimal part is "00", concatenate "00" to the whole number without a decimal point
    if (decimal === '00') {
      return `${whole}00`;
    }

    // Otherwise, remove decimal point for other decimal values
    return whole + decimal; 
  }

  ngOnInit(): void {
      this.createForm();
      this.loadFinance(this.finance_to_edit);
  }
}
