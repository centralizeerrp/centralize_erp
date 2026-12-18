import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HttpService } from '../../../../../../../../shared/services/http.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from 'express';
import { provideToastr, ToastrModule, ToastrService } from 'ngx-toastr';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faAdd, faCircleNotch, faCircleXmark, faTrashCan, faUpload } from '@fortawesome/free-solid-svg-icons';
import { HttpHeaders } from '@angular/common/http';
import { BrowserAnimationsModule, provideAnimations } from '@angular/platform-browser/animations';
import { forkJoin } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-moa-gallery',
  standalone: true,
  templateUrl: './moa-gallery.component.html',
  styleUrl: './moa-gallery.component.scss',
  imports: [
    FontAwesomeModule,
    ReactiveFormsModule,
    CommonModule
    
   
  ]
})
export class MoaGalleryComponent implements OnInit {

  @Output() toggleGallery = new EventEmitter<any>();

  @Input() id: any;
  @Input() moas_id: any;
  @Input() code: any;
  @Input() notarial_date: any;
  @Input() selected_moa: any;
  @Input() gallery_list: any;
  

  faExit = faCircleXmark;
  faUpload = faUpload;
  faAdd = faAdd;
  faCircleNotch = faCircleNotch;
  faTrashCan = faTrashCan;

  file_to_upload: File | null = null;
  /* file_to_upload: any = null; */
  doc_type: string | null = 'pdf'; 
  is_uploading :boolean = false;
   item_to_load: string = 'Libraries...'
 

  readPdf(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.file_to_upload = input.files[0]; 
    }
  }

  moa_types_list: any = [];

  loadLibraries() {
    const getFileType = this.http.get('libraries/moa-type');

    forkJoin([getFileType]).subscribe({
      next:([dataFileType]: any) => {
        this.moa_types_list = dataFileType.data;
        console.log(this.moa_types_list);

        this.createForm();
      },
      error: err => console.log(err)
      
    });
  }


  galleryForm: FormGroup = new FormGroup({
    file_type: new FormControl<bigint|null>(null)
  });  

  createForm(){
    this.galleryForm = this.formBuilder.group({
      file_type: ['', Validators.required]
    })
  }


  uploadPdf(file: File | null){

    if (!file) return;

    this.is_uploading = true;

    const notarialDateOnly = new Date(this.notarial_date).toISOString().split('T')[0].replace(/-/g, ''); //convert datetime to date and remove hyphens (notarial_date)

    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('code', this.code)
    formData.append('notarial_date', notarialDateOnly)
    formData.append('moa_id', this.moas_id)
    formData.append('file_type', this.galleryForm.value.file_type)

    if (file.size > (20 * 1024 * 1024)) {
      this.toastr.error('File size exceeds the allowed limit of 20MB', 'File Upload', {
        closeButton: true ,
        positionClass: 'toast-top-center',
        disableTimeOut: true
      });
    }
    
    else {
      this.http.post('moa-upload', formData,).subscribe({
        next: (data:any) => {
            this.closeModal()
            console.log('Upload successful!', data);
            this.is_uploading = false;
            this.toastr.success('File Successfully uploaded');

        },
        error: (err) => {
            console.error('Upload failed.', err);
            this.toastr.error('File upload failed!');
        }
      });
    }
    console.log(formData);
  }

  deleteFile(){
    this.http.delete('moa-gallery/', this.galleryForm.value.id).subscribe
  ({
    next: () => {
      this.closeModal();
    },
    error: err => console.log(err)
  })
  }

  /* deleteFile(){
    this.http.delete('moa-gallery/', this.galleryForm.value.id).subscribe
  ({
    next: () => {
      this.closeModal();
    },
    error: err => console.log(err)
  })
  } */
  


  closeModal() {
    this.toggleGallery.emit('uploadMOA');
  }

  

  constructor(
    private http: HttpService,
    private toastr: ToastrService,
    private formBuilder: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.loadLibraries();
    console.log(this.loadLibraries, 'file type')
    console.log(this.gallery_list, 'gallery list')
    console.log(this.moas_id);

    
  }

}
