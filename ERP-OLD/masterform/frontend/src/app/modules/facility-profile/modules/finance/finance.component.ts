import { CommonModule, formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpService } from '../../../../shared/services/http.service';
import { faAdd, faChevronDown, faChevronUp, faCircleNotch, faFolder, faPen, faPrint, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FinanceFormComponent } from './modals/finance-form/finance-form.component';
import { forkJoin } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { BillingFormComponent } from './modals/billing-form/billing-form.component';
import { PaymentFormComponent } from './modals/payment-form/payment-form.component';
import { PaymentHistoryComponent } from './modals/payment-history/payment-history.component';

@Component({
  selector: 'app-finance',
  standalone: true,
  templateUrl: './finance.component.html',
  styleUrl: './finance.component.scss',
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    FinanceFormComponent,
    BillingFormComponent,
    PaymentFormComponent,
    PaymentHistoryComponent,
    FormsModule,
  ]
})
export class FinanceComponent implements OnInit {

  groupedFinances: { [key: number]: any[]; } | undefined;
  groupedPayments: { [key: number]: any[]; } | undefined;
  groupedMoas: any = [];

  constructor (
    private http: HttpService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  faAdd = faAdd;
  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;
  faFolder = faFolder;
  faPen = faPen;
  faPrint = faPrint;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;

  facility!: string;
  
  finance_list: any = [];
  selected_finance: any = [];
  finance_details: any = [];
  payment_list: any = [];
  billing_list: { [year: number]: { [key: string]: any[]; }; } | undefined;
  selected_moa: any = [];
  moa_list: any = [];
  moa_year: any = [];
  category_list: any = [];
  selected_accreditation = [];
  accreditation_list: any = [];
  modals: any = [];

  payments: any = [];

  totalAmount: number = 0;
  totalPaidAmount: number = 0;
  totalRemainingBalance: number = 0;
  totalAmountReceived: number = 0;
  totalPaidWithTax: number = 0;

  grandTotalAmount: number = 0;
  grandTotalPaidAmount: number = 0;
  grandTotalRemainingBalance: number = 0;
  grandTotalAmountReceived: number = 0;
  grandTotalPaidWithTax: number = 0;

  // groupedMoas: any =[];

  accordions: any = [];

  totals: { [key: string]: { totalAmount: number; totalPaidAmount: number; totalRemainingBalance: number ; totalAmountReceived: number ; totalPaidWithTax: number} } = {};

  toggle(name: number, billings?: any[] | undefined) {
    // console.log(name)

    this.accordions[name] = !this.accordions[name];

    if (billings) {
      // console.log(name)
      this.totals[name] = { totalAmount: 0, totalPaidAmount: 0, totalRemainingBalance: 0, totalAmountReceived: 0, totalPaidWithTax: 0 };
      this.computeAccordionTotals(name, billings);
    } else {
      this.resetTotals();
    }
}

computeAccordionTotals(name: number, billings: any[]) {
  // console.log(name)
  console.log(billings)
  billings?.forEach((item) => {
    const amount = this.parseNumber(item.amount);
    const totalPaid = this.parseNumber(item.total_paid_amount);
    const remainingBalance = this.parseNumber(item.remaining_balance);
    const totalReceived = this.parseNumber(item.total_amount_received);
    const totalPaidWithTax = this.parseNumber(item.total_paid_amount_with_tax);

    this.totals[name].totalAmount += amount;
    this.totals[name].totalPaidAmount += totalPaid;
    this.totals[name].totalRemainingBalance += remainingBalance;
    this.totals[name].totalAmountReceived += totalReceived;
    this.totals[name].totalPaidWithTax += totalPaidWithTax;

   /*  this.totals[name].totalAmount += isNaN(amount) ? 0 : amount;
    this.totals[name].totalPaidAmount += isNaN(totalPaid) ? 0 : totalPaid;
    this.totals[name].totalRemainingBalance += isNaN(remainingBalance) ? 0 : remainingBalance; */
  });

  // console.log(`Totals for accordion`, this.totals[name]);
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

resetTotals() {
  this.totalAmount = 0;
  this.totalPaidAmount = 0;
  this.totalRemainingBalance = 0;
  this.totalAmountReceived = 0;
}

resetGrandTotals() {
  this.grandTotalAmount = 0;
  this.grandTotalPaidAmount = 0;
  this.grandTotalRemainingBalance = 0;
  this.grandTotalAmountReceived = 0;
}

  toggleModal(name: string, data?: {}, detail?: {}){
    console.log(data)
    if(name === 'addFinance') {
      this.selected_finance = data ? data : null;
      this.selected_moa = data ? data : null;
      this.finance_details = detail ? detail : null;
    }
    this.selected_finance = data ? data : null;
    this.selected_moa = data ? data : null;


    this.modals[name] = !this.modals[name];
    if(!this.modals[name]) this.loadData();
  }

  getYearOnly(date: string) {
    let date_year: Date = new Date(date);
  
    // Extract the year from start_date
    return date_year.getFullYear();
  }

  groupMoasByYear(moa_list: any[]) {
    const groupedMoas: { [year: number]: any[] } = []; // dito mapupunta yung grouped moas
    
    this.moa_list = moa_list.sort((a:any, b:any) => b.year - a.year);
    
    moa_list.forEach(item => {
      const year = this.getYearOnly(item.notarial_date); // kunin yung year sa start date
      if (!groupedMoas[year]) {
        groupedMoas[year] = []; // gawa ng array for that year kung wala pa
      }
      groupedMoas[year].push(item); // lagay yung item sa year

    });

    const sortMoas = Object.entries(groupedMoas)
      .map(([year, items]) => ({ year: parseInt(year), items }))
      .sort((a, b) => b.year - a.year);
      /* .sort(([keyA], [keyB]) => parseInt(keyB, 10) - parseInt(keyA, 10))
      .map(([key, value]) => ({key, value}));
 */
    console.log(sortMoas)

    return sortMoas;
  }

  groupFinanceByYear(finance_list: any[]) {
    const groupedFinances: { [year: number]: any[] } = []; // dito mapupunta yung grouped moas
    
    this.finance_list = finance_list.sort((a:any, b:any) => b.year - a.year);
    
    finance_list.forEach(item => {
      const year = this.getYearOnly(item.start_date); // kunin yung year sa start date
      if (!groupedFinances[year]) {
        groupedFinances[year] = []; // gawa ng array for that year kung wala pa
      }
      groupedFinances[year].push(item); // lagay yung item sa year

    });
  
    return groupedFinances;
  }

  groupFinance(data: any=[]) {
    const financeGroup = Array.from(new Set(data.map((s: { year: number; }) => s.year)))
      .map(finance_year => {
        return {
          year: finance_year,
          finance: data.filter((s: { year: number; }) => s.year === finance_year).map((edition:any) => edition)
        }
      })
  }

  groupFinanceByMoa (data: any[]) {
    // const groupedByMoa: { [id: string]: any[]} = [];
    const id_moa = data.flatMap(item => item.data).filter(item => item.moa)
    // console.log(id_moa)

    // group by date
    this.finance_list = Array.from(new Set(data.map((s: { moa: string; }) => s.moa)))
      .map(moa_id => {
        return {
          moa: moa_id,
          system: data.filter((s: { moa: string; }) => s.moa === moa_id).map((edition:any) => edition)
        }
      })
      // console.log(this.finance_list)
  }

  filterAccreditation(data: any = []) {
    // sort by year
    this.accreditation_list = data.sort((a:any, b:any) => b.year - a.year);

    // group philhealth accreditation by year
    this.accreditation_list = Array.from(new Set(data.map((s: { year: string; }) => s.year)))
      .map(accre_year => {
        return {
          year: accre_year,
          program: data.filter((s: { year: string; }) => s.year === accre_year).map((edition:any) => edition)
        }
      })
  }

  grandTotals: { [key: string]: { totalAmount: number; totalPaidAmount: number; totalRemainingBalance: number; totalAmountReceived: number; totalPaidWithTax: number }} = {};


  getMoas(data: any[]){
    this.resetGrandTotals();
    console.log(data)

    const billingData: { [year: number]: { [key: string]: any } } = {};
    
    data.forEach((item) => {
      console.log(item.expiry_date)
      const finance = item.finances;

      finance.forEach((item: any) => {
        const billing = item.billing;

        console.log(item.billing, 'ITO YUNG BILLING UYYYYYYY')

        billing.forEach((item: any) => {
          const fee_amount = this.parseNumber(item.amount);
          const total_paid_amount = this.parseNumber(item.total_paid_amount);
          const total_amount_received = this.parseNumber(item.total_amount_received);
          const remaining_balance = this.parseNumber(item.remaining_balance);
          const total_paid_with_tax = this.parseNumber(item.total_paid_amount_with_tax);
          const id = item.finance_id;

          // if (item.payments.length > 0) {
          const year = this.getYearOnly(item.finance.start_date);
          if (!billingData[year]) {
            billingData[year] = { overall_amount: 0, overall_balance: 0, overall_paid: 0, overall_received: 0, overall_paid_with_tax: 0 };
          }

          console.log(item.payments.date)
          const groupKey = item.accreditation?.desc || item.category?.desc;

          if (!billingData[year][groupKey]) {
            billingData[year][groupKey] = {
              ...item,
              amount: fee_amount.toFixed(2),
              remaining_balance: remaining_balance.toFixed(2),
              total_paid_amount: total_paid_amount.toFixed(2),
              total_amount_received: total_amount_received.toFixed(2),
              total_paid_with_tax: total_paid_with_tax.toFixed(2),
            };
          }
  
          billingData[year].overall_amount += fee_amount;
          billingData[year].overall_balance += remaining_balance;
          billingData[year].overall_paid += total_paid_amount;
          billingData[year].overall_received += total_amount_received;
          billingData[year].overall_paid_with_tax += total_paid_with_tax;

          // }

          this.grandTotalAmount += fee_amount;
          this.grandTotalPaidAmount += total_paid_amount;
          this.grandTotalRemainingBalance += remaining_balance;
          this.grandTotalAmountReceived += total_amount_received;
          this.grandTotalPaidWithTax += total_paid_with_tax;

        })
      })
    })

      // Format the overall totals for each year as strings with commas
    for (const year in billingData) {
      if (billingData.hasOwnProperty(year)) {
        billingData[year].overall_amount = this.formatNumber(billingData[year].overall_amount);
        billingData[year].overall_balance = this.formatNumber(billingData[year].overall_balance);
        billingData[year].overall_paid = this.formatNumber(billingData[year].overall_paid);
        billingData[year].overall_received = this.formatNumber(billingData[year].overall_received);
        billingData[year].overall_paid_with_tax = this.formatNumber(billingData[year].overall_paid_with_tax);
      }
    }

    this.billing_list = billingData;
    console.log(this.billing_list)
  }

 
  loadData() {
    let params: any = {facility_id: this.facility, for_finance: 1};

    /* this.http.get('finance', {params}).subscribe({
      next: (data:any = []) => {
        this.finance_list = data.data;

        this.groupFinanceByYear(this.finance_list);
        this.groupedFinances = this.groupFinanceByYear(this.finance_list);
        this.groupFinance(this.groupedFinances);
        console.log(this.groupedFinances)

        let finance_moa = this.finance_list;
      }
    }); */

    this.http.get('moa', {params}).subscribe({
      next: (data:any = []) => {
        this.moa_list = data.data;
        this.getMoas(this.moa_list);    

        this.groupMoasByYear(this.moa_list);
        this.groupedMoas = this.groupMoasByYear(this.moa_list);

        // this.groupedMoas = this.groupedMoas.sort((a:any, b:any) => b.year - a.year);
        
        // console.log(this.groupedMoas)
      }
    });


    this.http.get('philhealth-credential', {params}).subscribe({
      next: (data:any = []) => {
        this.filterAccreditation(data.data);
      }
    });
  }

  groupPaymentsByYear(payment_list: any[]) {
    const groupedPayments: { [year: number]: any[] } = []; // dito mapupunta yung grouped moas
    
    this.payment_list = payment_list.sort((a:any, b:any) => b.year - a.year);
    
    payment_list.forEach(item => {
      const year = this.getYearOnly(item.date); // kunin yung year sa start date
      if (!groupedPayments[year]) {
        groupedPayments[year] = []; // gawa ng array for that year kung wala pa
      }
      groupedPayments[year].push(item); // lagay yung item sa year

    });
  
    return groupedPayments;
  }

  loadFormLibraries() {
    const getCategory = this.http.get('libraries/finance-category');

    forkJoin([getCategory]).subscribe({
      next: ([dataCategory]: any) => {
        this.category_list = dataCategory.data;

        this.loadData();
      },
      error: err => console.log(err)
    })
  }

  checkFacilityID(){
    let values = this.router.url.split(';');
    let idVal = values[1].split('=');
    this.facility = idVal[1];

    // this.loadData();
  }

  ngOnInit(): void {
      this.checkFacilityID();
      this.loadFormLibraries();
  }
}
