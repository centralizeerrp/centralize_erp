import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { CommonModule } from '@angular/common';
import { EntryFormComponent } from './entry-form/entry-form.component';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-self-updater',
  standalone: true,
  imports: [
    FontAwesomeModule,
    ReactiveFormsModule,
    CommonModule,
    EntryFormComponent
  ],
  templateUrl: './self-updater.component.html',
  styleUrl: './self-updater.component.scss'
})
export class SelfUpdaterComponent implements OnInit {

  constructor (
    private route: ActivatedRoute,
    private http: HttpService,
    private formBuilder: FormBuilder
  ) { }

  facilityId!: string;
  facility_details: any;
  facility_update: any;

  update: any;

  show_form: boolean = false;
  modals: any = [];

  updateEntry: any = [];
  jsonContent: any;

  baseUrl = window.location.origin;

  /* loadJson(path: string) {
    console.log(this.http);
    this.http.getFile(path).subscribe({
      next: (data) => {
        this.jsonContent = data;
        console.log('Loaded JSON', data);
      },
      error: (err) => {
        console.error('Error in Loading JSON', err);
      }
    });
  } */

  toggleEntry(name: string, data?: {}) {
    this.jsonContent = data ? data : null;
    this.modals[name] = !this.modals[name];
    this.show_form = false;
    if (!this.modals[name]) this.loadFacility();
  }

  loadJson(path: string, path_update: any) {
    console.log(path, 'path');
    if (!path) return;

    this.update = path_update;

    const filename = path.split('/').pop();

    console.log(filename, 'file name here');

    this.http.getFile(`self-updater/file/${filename}`).subscribe({
      next: (data) => {
        this.jsonContent = data;
        console.log('Loaded JSON:', data);

        this.toggleEntry('entry', this.jsonContent);
      },
      error: (err) => {
        console.error('Error in Loading JSON', err);
      }
    });
  }

/*   loadEntries() {
    this.updateEntry = this.facility_to_edit.facilityUpdate;

    console.log(this.updateEntry);
    // this.loadJson(this.updateEntry.path);
  }

  closeModal() {
    this.toggleModal.emit('update');
  } */

  loadFacility() {
    this.http.get(`facilities/${this.facilityId}`).subscribe((data: any) => {
      this.facility_details = data.data;
      this.facility_update = this.facility_details.facilityUpdate;


      console.log(this.facility_details, 'facility details');
      console.log(this.facility_update);

      // this.loadJson(this.facility_update.path);

      this.show_form = true;
    });
  }
  

  getFacilityId() {
    this.route.paramMap.subscribe(params => {
      this.facilityId = params.get('id') ?? '';

      this.loadFacility();
      console.log(this.facilityId);
    })
  }

  ngOnInit(): void {
      /* console.log('updater here!!!!!!!!!!!! :))', this.facility_to_edit)
      this.show_form = true;
      this.loadEntries(); */

      this.getFacilityId();

  }
}
