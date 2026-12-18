import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../shared/services/http.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule, formatDate } from '@angular/common';
import { faFloppyDisk, faPen, faRectangleXmark, faSave, faTimes } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgxCurrencyDirective } from 'ngx-currency';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [
    CommonModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    NgxCurrencyDirective,
  ],
  templateUrl: './payment-history.component.html',
  styleUrl: './payment-history.component.scss'
})
export class PaymentHistoryComponent implements OnInit {
  @Output() toggleModal = new EventEmitter<any>();
  @Output() paymentUpdated = new EventEmitter<{ paid_amount: number; tax_amount: number }>();
  @Input() finance_id: any;
  @Input() accreditation_list: any;
  @Input() category_list: any;

  constructor (
    private http: HttpService,
    private formBuilder: FormBuilder,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  faPen = faPen;
  faSave = faSave;
  faFloppyDisk = faFloppyDisk;
  faRectangleXmark = faRectangleXmark;
  faTimes = faTimes;

  payments: any[] = [];
  paymentForm!: FormGroup;
  editingPayment: any = null;

  max_date: string = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');

  totals: { totalRemainingBalance: number } = { totalRemainingBalance: 0 };
  billing_details: any = [];

  sum = { paidAmount: 0, taxAmount: 0, totalReceived: 0 };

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

  createForm() {
    this.paymentForm = this.formBuilder.group({
      id: [null],
      finance_id: [null],
      finance_billing_id: [null],
      paid_amount: [null],
      tax_amount: [null],
      date: [null],
      remarks: [null]
    });

    this.paymentForm.get('paid_amount')?.valueChanges.subscribe(() => {
      this.emitUpdatedValues();
    });

    this.paymentForm.get('tax_amount')?.valueChanges.subscribe(() => {
      this.emitUpdatedValues();
    });
  }

  emitUpdatedValues() {
    const paid_amount = parseFloat(this.paymentForm.get('paid_amount')?.value || '0.00');
    const tax_amount = parseFloat(this.paymentForm.get('tax_amount')?.value || '0.00');
  
    this.paymentUpdated.emit({ paid_amount, tax_amount });

    // Force UI refresh
    this.cdr.detectChanges();
  }

  editPayment(item: any) {
    this.editingPayment = { ...item };
    // this.editingPayment = item;

    const formattedDate = item.date ? item.date.split(' ')[0] : '';

    this.paymentForm.patchValue({
      id: item.id,
      finance_id: item.finance_id,
      finance_billing_id: item.finance_billing_id,
      paid_amount: parseFloat(item.paid_amount.replace(/,/g, '')),
      tax_amount: parseFloat(item.tax_amount.replace(/,/g, '')),
      date: formattedDate,
      remarks: item.remarks
    }); // Fill the form with payment details
  }

  saveEdit() {
      const id = this.paymentForm.get('id')?.value;
      const finance_id = this.paymentForm.get('finance_id')?.value;
      const finance_billing_id = this.paymentForm.get('finance_billing_id')?.value;
      const paid_amount = parseFloat(this.paymentForm.get('paid_amount')?.value || '0.00');
      const tax_amount = parseFloat(this.paymentForm.get('tax_amount')?.value || '0.00');
      const date = this.paymentForm.get('date')?.value;
      const remarks = this.paymentForm.get('remarks')?.value;

      if (paid_amount > 0 || (paid_amount > 0 && tax_amount === 0)) {
        const paymentData = {
          id: id,
          finance_id: finance_id,
          finance_billing_id: finance_billing_id,
          paid_amount: this.formatAmount(paid_amount),
          tax_amount: this.formatAmount(tax_amount),
          date: date,
          remarks: remarks
        };

        this.http.update('finance-payment/', id, paymentData).subscribe({
          next: (data: any) => {
            this.getBilling(this.finance_id); // Refresh payment list
            this.editingPayment = null;
          },
          error: (err) => {
            console.error("Error updating payment", err);
          }
        });
      }
  }

  cancelEdit() {
    this.editingPayment = null;
  }

  computeBalance(billings: any[]) {
    this.totals.totalRemainingBalance = 0;

    billings?.forEach((item) => {
      const remainingBalance = this.parseNumber(item.remaining_balance);

      this.totals.totalRemainingBalance += remainingBalance;

    });
  }

  getBilling(id: string) {
    this.http.get(`finance/${id}`).subscribe({
      next: (data:any = []) => {
        const finance = data.data;
        this.billing_details = finance.billing;

        this.computeBalance(this.billing_details);
        this.computeSum(this.billing_details);
      }
    });
  }

  computeSum(billings: any[]) {
    this.sum.paidAmount = 0;
    this.sum.taxAmount = 0;
    this.sum.totalReceived = 0;

    billings.forEach((billing) => {
      billing.payments?.forEach((payment: any) => {
        const paid = this.parseNumber(payment.paid_amount);
        const tax = this.parseNumber(payment.tax_amount);
        const received = paid - tax;

        this.sum.paidAmount += paid;
        this.sum.taxAmount += tax;
        this.sum.totalReceived += received;
      });
    });
  }

  get hasValidPayments(): boolean {
    return this.billing_details?.some((billing: { payments: { paid_amount: string; amount_received: string; }[]; }) =>
      billing.payments?.some((item: { paid_amount: string; amount_received: string; }) => item.paid_amount !== '0.00' && item.amount_received !== '0.00')
    );
  }

  closeModal(){
    this.toggleModal.emit('viewPaymentHistory');
  }

  parseNumber(value: any): number {
    if (!value) return 0; // Handle null, undefined, or empty strings
    if (typeof value === 'string') {
      // Remove thousand separators (commas) and parse as float
      return parseFloat(value.replace(/,/g, '')) || 0;
    }
    return parseFloat(value) || 0; // Handle already numeric values
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }

  ngOnInit(): void {
    this.createForm();
    this.getBilling(this.finance_id);
  }
}
