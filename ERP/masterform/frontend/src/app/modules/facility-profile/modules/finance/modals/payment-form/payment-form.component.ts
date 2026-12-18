import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../shared/services/http.service';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { faCircleNotch, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { PaymentForm } from './paymentForm';
import { CommonModule, formatDate } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgxCurrencyDirective } from 'ngx-currency';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    NgxCurrencyDirective,
  ],
  templateUrl: './payment-form.component.html',
  styleUrl: './payment-form.component.scss'
})
export class PaymentFormComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Input() finance_to_edit: any;
  
  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
  ) { }

  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;

  paymentForm:FormGroup=PaymentForm();

  show_form: boolean = false;
  is_saving: boolean = false;

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');

  totalBalance: string = '0.00';
  totalPaid: string = '0.00';
  totalTax: string = '0.00';

  taxAmountValidator(balance: number, paidAmountControlName: string) {
    const balance_amount = parseFloat(balance.toString().replace(/,/g, ''));

    return (control: AbstractControl): ValidationErrors | null => {
      const taxAmountValue = control.value;

      // Allow empty input
      if (taxAmountValue === null || taxAmountValue === '') {
        return null;
      }

      // Parse the tax amount as a number
      const taxAmount = parseFloat(taxAmountValue.toString().replace(/,/g, ''));

      // Check for negative value
      if (taxAmount < 0) {
        return { negativeAmount: true };
      }

      // Get paid_amount control value
      const parent = control.parent as FormGroup | null;
      const paidAmountControl = parent?.get(paidAmountControlName);

      if (paidAmountControl) {
        const paidAmountValue = paidAmountControl.value;
        const paidAmount = parseFloat(paidAmountValue?.toString().replace(/,/g, '') || '0');


        // Check if tax_amount exceeds either paid_amount or remaining_balance
        if (taxAmount >= paidAmount || taxAmount > balance_amount || (taxAmount + paidAmount) > balance_amount) {
          return { taxAmountExceedsLimit: true };
        }
      }

      return null;
    };
  }

  isValueInvalid(): boolean {
    return this.payments.controls.some((control) => {
      const group = control as FormGroup;
      return (
        group.get('paid_amount')?.hasError('negativeAmount') ||
        group.get('paid_amount')?.hasError('amountExceedsBalance') ||
        group.get('tax_amount')?.hasError('taxAmountExceedsLimit') ||
        group.get('tax_amount')?.hasError('negativeAmount')
      );
    });
  }
 
  negativeAmount(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

  const amount = parseFloat(control.value);
  if (amount < 0) {
    return { negativeAmount: true };
  }
  return null;
 }

  amountExceedsBalance(balance: number) {
    const balance_amount = parseFloat(balance.toString().replace(/,/g, ''));
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (value === null || value === '') {
        return null;
      }

      const amount = parseFloat(value.toString().replace(/,/g, ''));

      if (amount > balance_amount) {
        return { amountExceedsBalance: true };
      }

      return null;
    }
   }

  updateTotals(): void {
    let totalBalance = 0;
    let totalPaid = 0;
    let totalTax = 0;

    this.payments.controls.forEach((control: AbstractControl) => {
      const group = control as FormGroup;

      const paidAmount = parseFloat(group.get('paid_amount')?.value?.toString().replace(/,/g, '') || '0');
      const taxAmount = parseFloat(group.get('tax_amount')?.value?.toString().replace(/,/g, '') || '0');
      const balance = parseFloat(group.get('remaining_balance')?.value?.toString().replace(/,/g, '') || '0');

      totalPaid += isNaN(paidAmount) ? 0 : paidAmount;
      totalTax += isNaN(taxAmount) ? 0 : taxAmount;
      totalBalance += isNaN(balance) ? 0 : balance;
    });

    const formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    this.totalBalance = formatter.format(totalBalance);
    this.totalPaid = formatter.format(totalPaid);
    this.totalTax = formatter.format(totalTax);
}

  createForm() {
   let finance_id = this.finance_to_edit.id;

   this.paymentForm = this.formBuilder.group({
      id: [null],
      finance_id: [finance_id],
      payments: this.formBuilder.array(
        this.finance_to_edit.billing.map((item: { id: any; remaining_balance: number }) =>
          this.formBuilder.group({
            finance_billing_id: [item.id, Validators.required],
            paid_amount: [null, [this.negativeAmount, this.amountExceedsBalance(item.remaining_balance)]],
            tax_amount: [null, [this.taxAmountValidator(item.remaining_balance, 'paid_amount')]],
            remaining_balance: [item.remaining_balance],
          })
        )
      ),
      date: [null, Validators.required],
      remarks: [null],
    })
    this.show_form = true;
    this.updateTotals();
  }

  get hasValidBilling(): boolean {
    return this.finance_to_edit?.billing?.some(
      (item: { amount: string; remaining_balance: string; }) => item.amount !== '0.00' && item.remaining_balance !== '0.00'
    );
  }

  get payments(): FormArray {
    return this.paymentForm.get('payments') as FormArray;
  }

  closeModal() {
    this.toggleModal.emit('addPayment');
  }

  onSubmit() {

    const finance_id = this.paymentForm.get('finance_id')?.value;
    const paymentDate = this.paymentForm.get('date')?.value;
    const remarks = this.paymentForm.get('remarks')?.value;

    this.is_saving = true;

    this.payments.controls.forEach((control: AbstractControl) => {
        const paymentGroup = control as FormGroup;
        const finance_billing_id = paymentGroup.get('finance_billing_id')?.value;
        const paid_amount = parseFloat(paymentGroup.get('paid_amount')?.value || '0.00');
        const tax_amount = parseFloat(paymentGroup.get('tax_amount')?.value || '0.00');

        if (paid_amount > 0 || (paid_amount > 0 && tax_amount === 0)) {
          const paymentData = {
            finance_id,
            finance_billing_id,
            paid_amount: this.formatAmount(paid_amount),
            tax_amount: this.formatAmount(tax_amount),
            date: paymentDate,
            remarks,
          };

          this.http.post('finance-payment', paymentData).subscribe({
            next: (data: any) => {
              this.is_saving = false;
              this.closeModal();
            },
          })
        }
        });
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

  get f(): { [key: string]: AbstractControl } {
    return this.paymentForm.controls;
  }

  ngOnInit(): void {
    this.createForm();
    this.paymentForm.get('payments')?.valueChanges.subscribe(() => {
      this.updateTotals();
    });
  }
}
