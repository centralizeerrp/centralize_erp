import { CommonModule, formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { LogFormComponent } from '../../modals/log-form/log-form.component';
import { FormsModule } from '@angular/forms';
import { faCircleNotch, faSave } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../../../../../shared/services/http.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-ticket-form',
  templateUrl: './ticket-form.component.html',
  styleUrl: './ticket-form.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FontAwesomeModule,
    LogFormComponent,
    FormsModule
  ]
})
export class TicketFormComponent implements OnInit {
  @Output() toggleTicketView = new EventEmitter<any>();
  @Input() selected_ticket: any;

  faSave = faSave;
  faCircleNotch = faCircleNotch;

  is_saving: boolean = false;

  log_comment: string = '';
  comment_list: any = [];

  closeTicket() {
    this.is_saving = true;
    this.selected_ticket.status_id = 7;
    this.selected_ticket.end_date = formatDate(new Date(), 'yyyy-MM-dd', 'en', 'Asia/Manila');
    this.selected_ticket['close_by_user_id'] = this.http.getUserID();
    this.http.post('logs', this.selected_ticket).subscribe({
      next: (data: any) => {
        this.toastr.success('Ticket closed');
        this.is_saving = false;
        this.toggleTicketView.emit();
      },
      error: err => console.log(err)
    })
  }

  onSubmit() {
    this.is_saving = true;
    let params = {
      logs_id: this.selected_ticket.id,
      user_id: this.user_id,
      comment: this.log_comment
    };

    this.http.post('logs-comment', params).subscribe({
      next: (data: any) => {
        this.log_comment = '';
        this.is_saving = false;
        this.loadTicketContent();
      },
      error: err => console.log(err)
    })
  }

  show_close_ticket: boolean = false;
  toggleCloseTicket() {
    this.show_close_ticket = !this.show_close_ticket;
  }

  show_form: boolean = false;
  loadTicketContent() {
    this.http.get('logs-comment', {params: {logs_id: this.selected_ticket.id}}).subscribe({
      next: (data:any) => {
        this.comment_list = data.data;
        this.show_form = true;
      },
      error: err => console.log(err)
    });
  }

  constructor (
    private http: HttpService,
    private toastr: ToastrService
  ) { }

  user_id!: string;
  ngOnInit(): void {
    this.user_id = this.http.getUserID();
    console.log(this.http.getUserID(), this.selected_ticket)
    this.loadTicketContent();
  }
}
