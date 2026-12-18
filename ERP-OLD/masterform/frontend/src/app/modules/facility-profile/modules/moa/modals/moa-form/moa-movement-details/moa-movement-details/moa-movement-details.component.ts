import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MoaMovementFormComponent } from '../../moa-movement-form/moa-movement-form/moa-movement-form.component';
import { HttpService } from '../../../../../../../../shared/services/http.service';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { Router } from '@angular/router';
import { faCircleXmark, faPen } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-moa-movement-details',
  standalone: true,
  templateUrl: './moa-movement-details.component.html',
  styleUrl: './moa-movement-details.component.scss',
  imports: [
    MoaMovementFormComponent,
    CommonModule,
    FormsModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
  ]
})

export class MoaMovementDetailsComponent implements OnInit{
  @Output() toggleMovement = new EventEmitter<any>();
  // @Input() facility_id: any;
  // @Input() move_list: any;
  @Input() movement_list: any;
  @Input() moa_list: any;
  @Input() selected_movement: any;
  @Input() moas_id: any;
  @Input() user_list: any;
  @Input() staff_list: any;

  move_list: any;
  faExit = faCircleXmark;
  faPen = faPen;
  facility!: any;
  modals: any = [];
  show_form: boolean = false;
  per_page: number = 10;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;
  item_to_load: string = 'Movement...'
  selected_child_movement!: any;

  addingMovement(name: any, data?: any, newEntry ?: boolean)  {
      //check if new entry
      if(newEntry){
          this.moas_id = data.id
      } else {
        if (data) this.selected_child_movement = data;
      }
      console.log(this.selected_child_movement);
      this.modals[name] = !this.modals[name];
  }

  closeModal() {
      this.toggleMovement.emit('viewMovement');
  }

  constructor(
      private http: HttpService,
      private router: Router,
  ) { }

  ngOnInit(): void {
      // this.loadMovement();
      console.log(this.selected_movement);
  }

}
