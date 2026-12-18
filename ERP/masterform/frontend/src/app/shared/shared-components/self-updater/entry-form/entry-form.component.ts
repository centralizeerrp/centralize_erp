import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FormsModule } from "@angular/forms";
import { HttpService } from '../../../services/http.service';
import { forkJoin } from 'rxjs';
import { faAnglesLeft, faArrowLeft, faCircleNotch } from '@fortawesome/free-solid-svg-icons';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-entry-form',
  standalone: true,
  imports: [
    FontAwesomeModule,
    CommonModule,
    FormsModule
],
  templateUrl: './entry-form.component.html',
  styleUrl: './entry-form.component.scss'
})
export class EntryFormComponent implements OnInit {
  @Output() toggleEntry = new EventEmitter<any>();
  @Input() entry: any;
  @Input() facility_current_details: any;
  @Input() facility_update: any;

  constructor (
    private http: HttpService,
    private toastr: ToastrService
  ) { }

  show_form: boolean = false;
  is_saving: boolean = false;
  rejected: boolean = false;
  accepted: boolean = false;

  faArrowLeft = faArrowLeft;
  faCircleNotch = faCircleNotch;

  currentStaff: any;
  

  facility_details: any;
  accreditation_details: any;
  staff_details: any;
  technical_details: any;
  survey_details: any;

  status_list: any;
  category_list: any;

  accordions: any = [];

  formatMap = {
    format_electronic_excel: 'Excel',
    format_google_sheet: 'Google Sheets',
    format_paper_printed: 'Paper Printed',
    format_pdf: 'PDF',
    format_others: 'Others'
  };

  frequencyMap = {
    frequency_daily: 'Daily',
    frequency_weekly: 'Weekly',
    frequency_monthly: 'Monthly',
    frequency_quarterly: 'Quarterly',
    frequency_yearly: 'Yearly',
    frequency_as_need_arises: 'As Need Arises'
  };

  purposeMap = {
    purpose_doh_compliance: 'DOH Compliance',
    purpose_philhealth_compliance: 'PhilHealth Compliance',
    purpose_pho_compliance: 'PHO Compliance',
    purpose_local_health_board: 'Local Health Board',
    purpose_planning: 'Planning',
    purpose_academic_research: 'Academic Research',
    purpose_others: 'Others'
  };

  get activeFormats() {
    if (!this.survey_details.reportsUsagePurpose) return [];
    return Object.entries(this.formatMap)
      .filter(([key]) => this.survey_details.reportsUsagePurpose[key] === true || (key === 'format_others' && this.survey_details.reportsUsagePurpose[key]))
      .map(([key, label]) =>
        key === 'format_others' ? this.survey_details.reportsUsagePurpose[key] : label
      );
  }

  get activeFrequencies() {
    if (!this.survey_details.reportsUsagePurpose) return [];
    return Object.entries(this.frequencyMap)
      .filter(([key]) => this.survey_details.reportsUsagePurpose[key] === true)
      .map(([_, label]) => label);
  }

  get activePurposes() {
    if (!this.survey_details.reportsUsagePurpose) return [];
    return Object.entries(this.purposeMap)
      .filter(([key]) => this.survey_details.reportsUsagePurpose[key] === true || (key === 'purpose_others' && this.survey_details.reportsUsagePurpose[key]))
      .map(([key, label]) =>
        key === 'purpose_others' ? this.survey_details.reportsUsagePurpose[key] : label
      );
  }

  get activeInternet() {
    return this.technical_details?.internet?.filter((e: any) => !e.deleted_at) ?? [];
  }

  get activeMobileData() {
    return this.technical_details?.data?.filter((e: any) => !e.deleted_at) ?? [];
  }

  get maxInternetMobileRows() {
    return Math.max(this.activeInternet.length, this.activeMobileData.length);
  }

  get range() {
    return Array.from({ length: this.maxInternetMobileRows }, (_, i) => i);
  }

  get activeEquipments() {
    return this.technical_details?.equipment?.filter((e: any) => !e.deleted_at) ?? [];
  }

  toStringKey(key: unknown): string {
    return String(key ?? '');
  }

  get equipmentCounts() {
    const typeLabels: any = {
      1: 'Desktop',
      2: 'Tablet',
      3: 'Laptop',
      4: 'Router'
    };

    return (this.technical_details?.equipment || [])
      .filter((e: any) => !e.deleted_at)
      .reduce((acc: any, e: any) => {
        const typeId = e.type?.id ?? e.device_type;
        const label = typeLabels[typeId] || `Type ${typeId}`;
        acc[label] = (acc[label] || 0) + 1;
        return acc;
      }, {});
  }

  toggle(name: number) {
    this.accordions[name] = !this.accordions[name];
  }

  get philhealthAccreditation() {
    return (this.accreditation_details || [])
      .filter((a: any) => a.accreditation_status === 2 || a.accreditation_status === 8);
  }

  get dohAccreditation() {
    return (this.accreditation_details || [])
      .filter((a: any) => a.doh_status === 2 || a.doh_status === 8);
  }

  statusLabel(statusId: number) {
    switch (statusId) {
      case 2: return 'Active';
      case 8: return 'Plans To';
      default: return '';
    }
  }

  saveSection(url: string, data: any, save?: string) {
    if (!data) return null;

    if (data.id && !data.tempId && save) {
      return this.http.update(url+'/', data.id, data);
    } else {
      return this.http.post(url, data);
    }
  }

  onSaveFacility() {
    return this.saveSection('facility', this.facility_details, 'saveFacility');
  }

  onSaveAccreditation() {
    if (!this.accreditation_details || !Array.isArray(this.accreditation_details)) return null;

    const requests = this.accreditation_details.map((accr: any) => {
      if (accr.deleted_at && accr.id) {
        return this.http.delete('philhealth-credential/', accr.id);
      }

      return this.saveSection('philhealth-credential', accr);
    });

    return forkJoin(requests);
  }

  onSaveStaff() {
    if (!this.staff_details || !Array.isArray(this.staff_details)) return null;

    const toSave = this.staff_details.filter((staff: any) => !staff.deleted_at);
    const requests = [];
    
    if (toSave.length > 0) {
      // Clean each entry before sending
      const payload = toSave.map((staff: any) => this.cleanStaffData(staff));

      console.log('Bulk staff payload:', payload);

      // Send one bulk POST request like in equipment
      requests.push(this.http.post('facility-staff-bulk', payload));
    }

    return forkJoin(requests);
  }

  private cleanStaffData(staff: any) {
    // Clone object to avoid mutating original
    const cleaned = { ...staff };

    // Remove invalid admin_roles if empty/null
    if (Array.isArray(cleaned.admin_roles)) {
      cleaned.admin_roles = cleaned.admin_roles
        .map((role: any) => ({
          id: role.id ?? null,
          facility_staff_id: role.facility_staff_id ?? null,
          admin_roles_id: role.admin_roles?.id ?? role.admin_roles_id ?? null,
          designation_type: role.designation_types?.id ?? role.designation_type ?? null,
          designation_type_other: role.designation_type_other ?? null,
          deleted_at: role.deleted_at ?? null,
        }))
        .filter((role: any) => role?.admin_roles_id != null || role.deleted_at);
    }

    // Remove invalid staff_credentials if empty/null
    if (Array.isArray(cleaned.staff_credentials)) {
      cleaned.staff_credentials = cleaned.staff_credentials
        .map((cred: any) => ({
          id: cred.id ?? null,
          facility_staff_id: cred.facility_staff_id ?? null,
          credentials_id: cred.credential?.id ?? cred.credentials_id ?? null,
          credentials_status: cred.credentialStatus?.id ?? cred.credentials_status ?? null,
          doh: cred.doh ?? null,
          credentials_date: cred.credentials_date ?? null,
          user_id: cred.user_id ?? null,
          deleted_at: cred.deleted_at ?? null,
        }))
        .filter((cred: any) => cred?.credentials_id != null || cred?.deleted_at);
    }

    console.log(cleaned);

    return cleaned;
  }

  onSaveTechnical() {
    if (!this.technical_details) return null;

    const { equipment, ...technicalData } = this.technical_details;

    const payload = {
      ...technicalData,
      system_id: technicalData.system?.id || null
    };

    console.log(payload);

    return this.saveSection('technical', payload);
  }

  onSaveEquipment() {
    if (!this.technical_details?.equipment) return null;

    const equipmentList = this.technical_details.equipment;
    const toDelete = equipmentList.filter((e: any) => e.deleted_at && e.id);
    const toSave = equipmentList.filter((e: any) => !e.deleted_at);

    const requests = [];

    if (toDelete.length > 0) {
      const ids = toDelete.map((e: any) => e.id);
      requests.push(this.http.delete('technical-equipment-bulk', { ids }));
    }

    if (toSave.length > 0) {
      const payload = toSave.map((equipment: any) => {
        const { brand, facility, type, ...equipmentData } = equipment;
        return {
          ...equipmentData,
          device_brand: equipment.brand?.id ?? equipment.device_brand ?? null,
          facility_id: equipment.facility?.id ?? equipment.facility_id ?? null,
          device_type: equipment.type?.id ?? equipment.device_type ?? null,
        };
      });
      
      console.log(payload);
      requests.push(this.http.post('technical-equipment-bulk', payload));
    }

    return forkJoin(requests);
  }

  onSaveSurvey() {
    if (!this.survey_details) return null;
    console.log(this.survey_details);
    return this.saveSection('facility-report', this.survey_details);
  }

  onSubmit() {
    this.is_saving = true;
    this.accepted = true;
    const requests = [
      this.onSaveFacility(),
      this.onSaveAccreditation(),
      this.onSaveStaff(),
      this.onSaveSurvey(),
      this.onSaveTechnical(),
      this.onSaveEquipment(),
    ].filter(req => !!req);

    forkJoin(requests).subscribe({
      next: (results) => {
        console.log("All sections saved: ", results);

        if (this.facility_update?.id) {
          this.http.update('self-updater/', this.facility_update.id, {
            ...this.facility_update,
            status: 1
          }).subscribe({
            next: (res) => {
              console.log('Facility update status set to 1: ', res);
              this.toastr.success('Changes successfully saved.', 'Facility Update Details');
              this.toggleEntry.emit('entry');
            },
            error: (err) => {
              console.error('Failed to update update status: ', err);
              this.toastr.error(err, 'Failed to update.')
            }
          });
        }
      },
      error: (err) => {
        console.error("Error saving entry: ", err);
      }
    });
  }

  loadLibraries() {
    const getCategory = this.http.get('libraries/philhealth-programs');
    const getStatus = this.http.get('libraries/status');

    forkJoin([getCategory, getStatus]).subscribe({
      next: ([categoryData, statusData]: any) => {
        this.category_list = categoryData.data;
        this.status_list = statusData.data;

        if (this.entry?.facilityForm) {
          this.loadEntry(this.entry.facilityForm);
        }        
      },
      error: err => console.error(err)
    });
  }

  loadEntry(data: any = []) {
    console.log(data);

    this.facility_details = data.facility;
    this.accreditation_details = (data.accreditations || []).map((accr: any) => {
      return {
        ...accr,
        accreditation: this.status_list.find((s: { id: any; }) => s.id === accr.accreditation_status) || accr.accreditation_status,
        category: this.category_list.find((c: { id: any; }) => c.id === accr.category_id) || accr.category_id,
        doh: this.status_list.find((d: { id: any }) => d.id === accr.doh_status) || accr.doh_status,
      };
    });

    this.staff_details = (data.staff || []).map((staff: any) => {
      return {
        ...staff,
        staff_credentials: (staff.staff_credentials || []).map((cred: any) => ({
          ...cred,
          credential: this.category_list.find((c: { id: any }) => c.id === cred.credential?.id) || null 
        })),
      }
    });

    this.technical_details = data.technical;
    this.survey_details = data.survey;

    console.log(this.facility_details);
    console.log(this.accreditation_details);
    console.log(this.staff_details);
    console.log(this.technical_details);
    console.log(this.survey_details);

    this.getStaffRowClass(this.staff_details);

    this.show_form = true;

  }

  closeModal() {
    this.toggleEntry.emit('entry');
  }

  rejectModal() {
    this.is_saving = true;
    this.rejected = true;
    if (this.facility_update?.id) {
      this.http.update('self-updater/', this.facility_update.id, {
        ...this.facility_update,
        status: 0
      }).subscribe({
        next: (res) => {
          console.log('Facility update status set to 0: ', res);
          this.toastr.error('Request for changes has been rejected.', 'Facility Update Details');
          this.toggleEntry.emit('entry');
        },
        error: (err) => {
          console.error('Failed to update status to 0: ', err);
          this.toastr.error(err, 'Failed to update.')
          this.toggleEntry.emit('entry');
        }
      });
    } else {
      this.toggleEntry.emit('entry');
    }
  }

  loadCurrentDetails() {
    this.currentStaff = this.facility_current_details.staff;

    console.log(this.currentStaff, 'current staff');
  }

  getStaffRowClass(updatedStaff: any): string {
    if (
      updatedStaff?.id === null ||
      updatedStaff?.id === undefined ||
      updatedStaff?.id === '' ||
      updatedStaff?.isNew === true ||
      updatedStaff?.tempId
    ) {
      return 'bg-green-200';
    }

    const current = this.currentStaff?.find(
      (c: any) => `${c.id}` === `${updatedStaff?.id}`
    );

    if (!current) {
      return 'bg-green-200';
    }

    const normalizeStatus = (val: any): number =>
      val === true || val === 'true' || val === 1 || val === '1' ? 1 : 0;

    const oldStatus = normalizeStatus(current?.status);
    const newStatus = normalizeStatus(updatedStaff?.status);

    if (oldStatus !== newStatus || current?.designation !== updatedStaff?.designation) {
      return 'bg-blue-100';
    }

    return '';
  }


  ngOnInit(): void {
    // this.show_form = true;
      console.log(this.entry);
      console.log(this.facility_update);
      console.log(this.facility_current_details);

    // this.loadEntry(this.entry.facilityForm);
    this.loadCurrentDetails();
    this.loadLibraries();
  }
}
