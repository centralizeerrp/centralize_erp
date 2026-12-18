import { Component, OnInit } from '@angular/core';
import { faAdd, faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faCircleNotch, faEdit, faList, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { HttpService } from '../../shared/services/http.service';

@Component({
  selector: 'app-municipality-list',
  templateUrl: './municipality-list.component.html',
  styleUrl: './municipality-list.component.scss'
})
export class MunicipalityListComponent implements OnInit {
  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;
  faCircleNotch = faCircleNotch;
  faEdit = faEdit;
  faAdd = faAdd;
  faMagnifyingGlass = faMagnifyingGlass;
  faList = faList;

  per_page: number = 10;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  loading_list: boolean = false;
  show_list: boolean = false;
  municipality_list: any[] = [];
  modals: any = [];
  searchTerm: string = '';
  selected_muncipality: any[] = [];

  loadMunicipality(page?: number, data?: any) {
    this.loading_list = true;

    let params = {
      page: page ? page : this.current_page,
      per_page: this.per_page,
      search: this.searchTerm ? this.searchTerm : ''
    };

    this.http.get('municipality-list', {params}).subscribe({
      next: (data: any) => {
        this.municipality_list = data.data;

        console.log(this.municipality_list);
        this.current_page = data.current_page;
        this.last_page = data.last_page;
        this.from = data.from;
        this.to = data.to;
        this.total = data.total;

        this.loading_list = false;
      },
      error: err => console.log(err.error.message)
    })
  }


  toggleModal(name: string, data?: any) {
    if(data) this.selected_muncipality = data;
    this.modals[name] = !this.modals[name];

    if(this.modals[name] === false) this.loadMunicipality();
  }

  constructor (
    private http: HttpService
  ) { }

  ngOnInit(): void {
    this.loadMunicipality(1);
  }
}
