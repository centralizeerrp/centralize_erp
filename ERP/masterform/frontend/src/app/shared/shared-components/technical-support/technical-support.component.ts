import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpService } from '../../services/http.service';
import { LaravelEchoService } from '../../services/laravel-echo.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { CommonModule, formatDate } from '@angular/common';
import { faAdd, faAnglesLeft, faAnglesRight, faChevronLeft, faChevronRight, faCircleNotch, faCommentDots, faFilePdf, faFilter, faImage, faPaperclip, faPaperPlane, faSearch, faTicket, faTimes } from '@fortawesome/free-solid-svg-icons';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  hasStructuredAccountTicketDetails,
  parseAccountTicketDetails,
} from '../../utils/ticket-details.util';

export interface PriorityStat {
  code: string;
  desc: string;
  color: string;
  estimated_time: number | null;
  count: number;
}

/** A ticket attachment resolved to a blob URL, tagged so the template can pick a renderer. */
export interface AttachmentPreview {
  url: string;
  isPdf: boolean;
  label: string;
}

export interface SlaSummary {
  percent: number;
  points: number;
  max_points: number;
  scored_tickets: number;
  full: number;
  half: number;
  zero: number;
}

@Component({
  selector: 'app-technical-support',
  templateUrl: './technical-support.component.html',
  styleUrl: './technical-support.component.scss',
  standalone: true,
  imports: [
    FontAwesomeModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class TechnicalSupportComponent implements OnInit, OnDestroy {
  faAnglesLeft = faAnglesLeft;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faAnglesRight = faAnglesRight;
  faCircleNotch = faCircleNotch;
  faAdd = faAdd;
  faFilter = faFilter;
  faSearch = faSearch;
  faTicket = faTicket;
  faTimes = faTimes;
  faImage = faImage;
  faFilePdf = faFilePdf;
  faPaperPlane = faPaperPlane;
  faPaperclip = faPaperclip;
  faCommentDots = faCommentDots;

  per_page: number = 7;
  current_page: number = 1;
  last_page!: number;
  from!: number;
  to!: number;
  total!: number;

  modals: any = [];
  support_list: any;
  facilities: any;
  hpp_list: any;
  tech_list: any;
  staff_list: any;
  statuses: {id: number, desc: string, status_color?: string}[] = [
    { id: 1, desc: 'Pending', status_color: '#FFAC30' },
    { id: 9, desc: 'Ongoing-Tech', status_color: '#3F0F88' },
    { id: 10, desc: 'Ongoing-HPP', status_color: '#6B21A8' },
    { id: 11, desc: 'Ongoing-Dev', status_color: '#7C3AED' },
    { id: 6, desc: 'Ongoing', status_color: '#3F0F88' },
    { id: 7, desc: 'Done', status_color: '#4BB503' },
    { id: 4, desc: 'Cancelled', status_color: '#EB3223' }
  ];

  /** Ongoing subtype ids used for list filtering. */
  readonly ongoingStatusOptions: { id: number; label: string }[] = [
    { id: 9, label: 'Ongoing-Tech' },
    { id: 10, label: 'Ongoing-HPP' },
    { id: 11, label: 'Ongoing-Dev' },
  ];

  /** Applied ticket filters (used by the list and stats). */
  ticketScope: 'pending' | 'open' | 'closed' | 'all' = 'pending';
  selectedHppIds: string[] = [];
  selectedTechIds: string[] = [];
  /** When Ongoing scope: empty = all Ongoing; otherwise only these subtype ids. */
  selectedOngoingStatusIds: number[] = [];
  /** When false, help desk prefers tickets from facilities assigned to me. */
  showAllTickets = false;
  dateStart = '';
  dateEnd = '';
  selectedPriority: string | null = null;
  facilitySearch = '';
  private facilitySearchTimer: ReturnType<typeof setTimeout> | null = null;

  /** Main list vs HPP/Tech review reports. */
  deskView: 'tickets' | 'reports' = 'tickets';
  load_reviewer_report = false;
  reviewerReport: {
    hpp: Array<{ id: string; first_name?: string; last_name?: string; suffix_name?: string; department_id?: number; reviewed_count: number }>;
    tech: Array<{ id: string; first_name?: string; last_name?: string; suffix_name?: string; department_id?: number; reviewed_count: number }>;
  } = { hpp: [], tech: [] };
  selectedReviewer: {
    id: string;
    first_name?: string;
    last_name?: string;
    suffix_name?: string;
    department_id?: number;
    reviewed_count: number;
    role: 'HPP' | 'Tech';
  } | null = null;

  showFilterPanel = false;
  draftTicketScope: 'pending' | 'open' | 'closed' | 'all' = 'pending';
  draftHppIds: string[] = [];
  draftTechIds: string[] = [];
  draftOngoingStatusIds: number[] = [];
  draftShowAllTickets = false;
  draftDateStart = '';
  draftDateEnd = '';

  /** Editable statuses in the ticket modal (facility cancel sets Cancelled). */
  get editableStatuses(): {id: number, desc: string, status_color?: string}[] {
    if (this.isTicketStatusLocked) {
      return this.statuses.filter((s) => s.id === Number(this.ticketStatusId));
    }
    // Prefer Ongoing subtypes; keep legacy Ongoing only when ticket already has it.
    return this.statuses.filter((s) => {
      if (s.id === 4) {
        return false;
      }
      if (s.id === 6) {
        return Number(this.ticketStatusId) === 6;
      }
      return true;
    });
  }

  /** Brand fallbacks when API does not yet return status_color */
  private readonly statusColorFallback: Record<number, string> = {
    1: '#FFAC30', // Pending
    4: '#EB3223', // Cancelled
    6: '#3F0F88', // Ongoing (legacy)
    7: '#4BB503', // Done
    9: '#3F0F88', // Ongoing-Tech
    10: '#6B21A8', // Ongoing-HPP
    11: '#7C3AED', // Ongoing-Dev
  };

  selectedRegion: string | null = null;
  selectedProvince: string | null = null;

  priorityStats: PriorityStat[] = [];
  priorityTotal: number = 0;
  newTicketsToday: number = 0;
  slaSummary: SlaSummary | null = null;
  load_priority_stats: boolean = false;

  show_list: boolean = false;
  load_list: boolean = false;

  selectedTicket: any = null;
  showTicketModal = false;
  ticketRemarks = '';
  ticketStatusId: number | string | null = null;
  isSavingTicket = false;
  ticketSaveError: string | null = null;

  attachmentPreviews: AttachmentPreview[] = [];
  resolvePreviews: AttachmentPreview[] = [];
  isLoadingAttachments = false;
  lightboxPreview: AttachmentPreview | null = null;
  lightboxPdfUrl: SafeResourceUrl | null = null;
  resolveFiles: File[] = [];
  resolveFilePreviewUrls: string[] = [];
  resolvePendingPreviews: { name: string; url: string | null }[] = [];
  showCloseConfirmModal = false;
  readonly maxResolveImages = 5;
  readonly maxFileSizeBytes = 10 * 1024 * 1024;

  /** Clarification chat with the reporter. Support may send up to 5 messages. */
  readonly maxChatMessages = 5;
  ticketComment = '';
  isSendingComment = false;
  commentError: string | null = null;
  showCommentConfirmModal = false;
  readonly maxChatAttachments = 5;
  chatFiles: File[] = [];
  chatFilePreviews: { name: string; url: string | null }[] = [];
  chatAttachmentPreviews: Record<string, AttachmentPreview[]> = {};

  /** Masterform-only Ongoing tracking notes. */
  readonly ongoingStatusIds = [6, 9, 10, 11];
  trackingNotes: Array<{
    id: string;
    body: string;
    created_at?: string | null;
    user?: { id?: string; first_name?: string; last_name?: string; suffix_name?: string } | null;
  }> = [];
  trackingNoteDraft = '';
  trackingNoteError: string | null = null;
  isLoadingTrackingNotes = false;
  isSavingTrackingNote = false;

  private ticketPollInterval: ReturnType<typeof setInterval> | null = null;
  private isListeningTickets = false;
  private readonly pollMs = 30000;
  private readonly pollFallbackMs = 300000;
  private routeSub: Subscription | null = null;
  private openingNotificationTicketId: string | null = null;
  private readonly onTicketVisibility = () => {
    if (document.hidden) {
      this.stopTicketPoll();
      return;
    }
    this.refreshTicketsQuietly();
    this.startTicketPoll();
  };

  loadFormLibraries() {
    const getFacility = this.http.get('libraries/facilities');
    const getClassification = this.http.get('libraries/facility-classification');
    const getHpp = this.http.get('user', {params:{department_id:'2', per_page:'all'}});
    const getTech = this.http.get('user', {params:{department_id:'1', per_page:'all'}});
    const getStaff = this.http.get('facility-staff');
    const getStatus = this.http.get('libraries/status');

    forkJoin([getFacility, getClassification, getHpp, getTech, getStaff, getStatus]).subscribe({
      next: ([dataFacility, dataClassification, dataHpp, dataTech, dataStaff, dataStatus]: any) => {

        this.facilities = dataFacility.data;
        this.hpp_list = dataHpp.data;
        this.tech_list = dataTech.data;
        this.staff_list = dataStaff.data;

        const ticketStatusIds = [1, 9, 10, 11, 6, 7, 4];
        const apiStatuses = (dataStatus?.data ?? [])
          .filter((s: any) => ticketStatusIds.includes(Number(s.id)))
          .map((s: any) => ({
            id: Number(s.id),
            desc: s.desc,
            status_color: s.status_color || this.statusColorFallback[Number(s.id)] || '#6b7280',
          }));

        if (apiStatuses.length) {
          this.statuses = apiStatuses.sort((a: any, b: any) =>
            ticketStatusIds.indexOf(a.id) - ticketStatusIds.indexOf(b.id)
          );
        }

        this.show_list = true;
        this.loadPriorityStats(false, () => this.loadTechSupport());
      },
      error: err => console.log(err)
    })
  }

  toggleModal(name: string, data?: any) {
    this.modals[name] = !this.modals[name];
  }

  formatUserName(user?: { first_name?: string; last_name?: string; suffix_name?: string } | null): string {
    if (!user) {
      return '-';
    }

    const suffix = user.suffix_name && user.suffix_name !== 'NA' ? ` ${user.suffix_name}` : '';

    return `${user.first_name ?? ''} ${user.last_name ?? ''}${suffix}`.trim() || '-';
  }

  resolveStatusColor(status?: { id?: number; status_color?: string } | null, statusId?: number | null): string {
    const id = Number(status?.id ?? statusId);
    return status?.status_color
      || this.statusColorFallback[id]
      || '#6b7280';
  }

  statusBadgeStyle(status?: { id?: number; status_color?: string } | null, statusId?: number | null): Record<string, string> {
    const color = this.resolveStatusColor(status, statusId);
    return {
      'background-color': `${color}1A`,
      'color': color,
      'border': `1px solid ${color}55`,
    };
  }

  private buildFilterParams(includePriority = true): Record<string, string | number> {
    const params: Record<string, string | number> = {};

    if (this.selectedReviewer) {
      // Drill-down: all tickets reviewed by this staff member.
      params['status_id'] = 'all';
      params['reviewed_by'] = this.selectedReviewer.id;
      return params;
    }

    if (this.ticketScope === 'closed') {
      params['status_id'] = 'done_cancelled';
    } else if (this.ticketScope === 'all') {
      params['status_id'] = 'all';
    } else if (this.ticketScope === 'pending') {
      params['status_id'] = 'pending';
    } else if (this.selectedOngoingStatusIds.length) {
      params['status_id'] = this.selectedOngoingStatusIds.join(',');
    } else {
      // "Ongoing" scope = Ongoing variants only (Pending is a separate filter).
      params['status_id'] = 'ongoing';
    }

    if (this.selectedHppIds.length) {
      params['hpp_id'] = this.selectedHppIds.join(',');
    }
    if (this.selectedTechIds.length) {
      params['tech_id'] = this.selectedTechIds.join(',');
    }
    if (includePriority && this.selectedPriority) {
      params['priority_level'] = this.selectedPriority;
    }

    const facilityName = this.facilitySearch.trim();
    if (facilityName) {
      params['facility_name'] = facilityName;
    }

    if (this.showAllTickets) {
      params['show_all_tickets'] = 1;
    }

    const sla = this.effectiveSlaRange();
    params['sla_from'] = sla.start;
    params['sla_to'] = sla.end;

    if ((this.ticketScope === 'closed' || this.ticketScope === 'all') && this.dateStart && this.dateEnd) {
      params['date_start'] = this.dateStart;
      params['date_end'] = this.dateEnd;
    }

    return params;
  }

  setDeskView(view: 'tickets' | 'reports') {
    if (this.deskView === view && !(view === 'reports' && this.selectedReviewer)) {
      return;
    }

    this.deskView = view;
    this.selectedReviewer = null;
    this.selectedPriority = null;

    if (view === 'reports') {
      this.loadReviewerReport();
      return;
    }

    this.loadPriorityStats(false, () => this.loadTechSupport(1));
  }

  loadReviewerReport() {
    this.load_reviewer_report = false;
    this.http.get('wahtermelon-tickets/reports/reviewers').subscribe({
      next: (data: any) => {
        this.reviewerReport = {
          hpp: data?.data?.hpp ?? [],
          tech: data?.data?.tech ?? [],
        };
        this.load_reviewer_report = true;
      },
      error: (err) => {
        this.load_reviewer_report = true;
        this.reviewerReport = { hpp: [], tech: [] };
        console.log('Error fetching reviewer report:', err.error?.message ?? err);
      },
    });
  }

  openReviewerTickets(reviewer: {
    id: string;
    first_name?: string;
    last_name?: string;
    suffix_name?: string;
    department_id?: number;
    reviewed_count: number;
  }, role: 'HPP' | 'Tech') {
    this.selectedReviewer = { ...reviewer, role };
    this.deskView = 'reports';
    this.loadTechSupport(1);
  }

  backToReviewerReport() {
    this.selectedReviewer = null;
    this.loadReviewerReport();
  }

  get showDateRange(): boolean {
    return this.draftTicketScope === 'closed' || this.draftTicketScope === 'all';
  }

  get showClosedByColumn(): boolean {
    return this.ticketScope === 'closed' || this.ticketScope === 'all';
  }

  get listTitle(): string {
    if (this.ticketScope === 'pending') {
      return 'Pending Tickets';
    }
    if (this.ticketScope === 'closed') {
      return 'Done & Cancelled Tickets';
    }
    if (this.ticketScope === 'all') {
      return 'All Tickets';
    }
    return 'Ongoing Tickets';
  }

  get listSubtitle(): string {
    const scopeLabel = (() => {
      if (this.ticketScope === 'pending') {
        return 'Pending tickets only';
      }
      if (this.ticketScope === 'closed') {
        return 'Closed tickets only';
      }
      if (this.ticketScope === 'all') {
        return 'Open and closed tickets';
      }
      if (this.selectedOngoingStatusIds.length) {
        const labels = this.ongoingStatusOptions
          .filter((opt) => this.selectedOngoingStatusIds.includes(opt.id))
          .map((opt) => opt.label);
        return labels.length ? `Filtered: ${labels.join(', ')}` : 'Ongoing tickets';
      }
      return 'Ongoing tickets only';
    })();

    if (this.showAllTickets) {
      return `${scopeLabel} · All facilities`;
    }
    return `${scopeLabel} · Your facilities first`;
  }

  get ticketsCountLabel(): string {
    return this.ticketScope === 'pending' || this.ticketScope === 'open'
      ? 'New Tickets Today'
      : 'Total Tickets';
  }

  get ticketsCountValue(): number {
    return this.ticketScope === 'pending' || this.ticketScope === 'open'
      ? this.newTicketsToday
      : this.priorityTotal;
  }

  toggleFilterPanel(event?: Event) {
    event?.stopPropagation();
    this.showFilterPanel = !this.showFilterPanel;
    if (this.showFilterPanel) {
      this.copyAppliedFiltersToDraft();
    }
  }

  setTicketScope(scope: 'pending' | 'open' | 'closed' | 'all') {
    this.draftTicketScope = scope;
    if (scope !== 'open') {
      this.draftOngoingStatusIds = [];
    }
    if (this.showDateRange) {
      this.ensureDraftDateRange();
    }
  }

  isHppSelected(id: string): boolean {
    return this.draftHppIds.includes(String(id));
  }

  isTechSelected(id: string): boolean {
    return this.draftTechIds.includes(String(id));
  }

  isOngoingStatusSelected(id: number): boolean {
    return this.draftOngoingStatusIds.includes(Number(id));
  }

  toggleHpp(id: string) {
    this.draftHppIds = this.toggleId(this.draftHppIds, String(id));
  }

  toggleTech(id: string) {
    this.draftTechIds = this.toggleId(this.draftTechIds, String(id));
  }

  toggleOngoingStatus(id: number) {
    const value = Number(id);
    this.draftOngoingStatusIds = this.draftOngoingStatusIds.includes(value)
      ? this.draftOngoingStatusIds.filter((item) => item !== value)
      : [...this.draftOngoingStatusIds, value];
  }

  onFacilitySearchInput() {
    if (this.facilitySearchTimer) {
      clearTimeout(this.facilitySearchTimer);
    }
    this.facilitySearchTimer = setTimeout(() => {
      this.selectedPriority = null;
      this.loadPriorityStats(false, () => this.loadTechSupport(1));
    }, 350);
  }

  clearFacilitySearch() {
    if (!this.facilitySearch) {
      return;
    }
    this.facilitySearch = '';
    this.onFacilitySearchInput();
  }

  staffLabel(user?: { first_name?: string; last_name?: string } | null): string {
    if (!user) {
      return '-';
    }
    const last = user.last_name ?? '';
    const first = user.first_name ?? '';
    return [last, first].filter(Boolean).join(', ') || '-';
  }

  @HostListener('document:click')
  onDocumentClick() {
    this.showFilterPanel = false;
  }

  loadPriorityStats(quiet = false, onComplete?: () => void) {
    if (!quiet) {
      this.load_priority_stats = false;
    }

    this.http.get('wahtermelon-tickets/stats/priority', {
      params: this.buildFilterParams(false)
    }).subscribe({
      next: (data: any) => {
        this.priorityStats = data.data ?? [];
        this.priorityTotal = data.total ?? 0;
        this.newTicketsToday = Number(data?.new_tickets_today ?? 0);
        this.slaSummary = data?.sla ?? null;
        this.load_priority_stats = true;
        onComplete?.();
      },
      error: err => {
        this.load_priority_stats = true;
        onComplete?.();
        if (!quiet) {
          console.log('Error fetching priority stats:', err.error?.message ?? err);
        }
      }
    });
  }

  get slaPercent(): number {
    return Math.round(Number(this.slaSummary?.percent ?? 0));
  }

  get slaScoredTickets(): number {
    return Number(this.slaSummary?.scored_tickets ?? 0);
  }

  get slaColor(): string {
    return this.priorityStats.find((stat) => stat.code === 'Medium')?.color || '#45017c';
  }

  get slaDashArray(): string {
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.max(0, Math.min(100, this.slaPercent)) / 100 * circumference;
    return `${progress} ${circumference}`;
  }

  filterByPriority(code: string | null) {
    this.selectedPriority = this.selectedPriority === code ? null : code;
    this.loadTechSupport(1);
  }

  applyFilters() {
    this.ticketScope = this.draftTicketScope;
    this.selectedHppIds = [...this.draftHppIds];
    this.selectedTechIds = [...this.draftTechIds];
    this.selectedOngoingStatusIds = this.ticketScope === 'open'
      ? [...this.draftOngoingStatusIds]
      : [];
    this.showAllTickets = this.draftShowAllTickets;
    this.dateStart = this.draftDateStart;
    this.dateEnd = this.draftDateEnd;
    this.showFilterPanel = false;
    this.selectedPriority = null;
    this.loadPriorityStats(false, () => this.loadTechSupport(1));
  }

  priorityCardStyle(stat: PriorityStat): Record<string, string> {
    const active = this.selectedPriority === stat.code;
    return {
      'border-color': stat.color,
      'background': `linear-gradient(135deg, ${stat.color}18 0%, #ffffff 55%)`,
      'box-shadow': active
        ? `0 0 0 2px ${stat.color}55, 0 8px 20px ${stat.color}33`
        : `0 4px 14px ${stat.color}22`,
    };
  }

  private toggleId(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
  }

  private copyAppliedFiltersToDraft() {
    this.draftTicketScope = this.ticketScope;
    this.draftHppIds = [...this.selectedHppIds];
    this.draftTechIds = [...this.selectedTechIds];
    this.draftOngoingStatusIds = [...this.selectedOngoingStatusIds];
    this.draftShowAllTickets = this.showAllTickets;
    this.draftDateStart = this.dateStart;
    this.draftDateEnd = this.dateEnd;
    if (this.showDateRange) {
      this.ensureDraftDateRange();
    }
  }

  private ensureDraftDateRange() {
    const month = this.currentMonthRange();
    if (!this.draftDateStart) {
      this.draftDateStart = month.start;
    }
    if (!this.draftDateEnd) {
      this.draftDateEnd = month.end;
    }
  }

  private effectiveSlaRange(): { start: string; end: string } {
    if ((this.ticketScope === 'closed' || this.ticketScope === 'all') && this.dateStart && this.dateEnd) {
      return { start: this.dateStart, end: this.dateEnd };
    }
    return this.currentMonthRange();
  }

  private currentMonthRange(): { start: string; end: string } {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start: this.toIsoDate(start), end: this.toIsoDate(end) };
  }

  private toIsoDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  loadTechSupport(page?: number, quiet = false) {
    if (!quiet) {
      this.load_list = false;
    }

    const params: Record<string, string | number> = {
      page: page ?? this.current_page ?? 1,
      per_page: this.per_page,
      ...this.buildFilterParams(true),
    };

    this.http.get('wahtermelon-tickets', { params }).subscribe({
      next: (data: any) => {
        this.current_page = data.meta.current_page;
        this.last_page = data.meta.last_page;
        this.from = data.meta.from;
        this.to = data.meta.to;
        this.total = data.meta.total;

        this.support_list = data.data;
        this.show_list = true;
        this.load_list = true;
      },
      error: err => {
        this.load_list = true;
        if (!quiet) {
          console.log('Error fetching support list:', err.error?.message ?? err);
        }
      }
    })
  }

  /** Done (7) / Cancelled (4) tickets cannot change status. */
  get isTicketStatusLocked(): boolean {
    const id = Number(this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id);
    return id === 7 || id === 4;
  }

  get isCancelledTicket(): boolean {
    const id = Number(this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id);
    return id === 4;
  }

  get isDoneTicket(): boolean {
    const id = Number(this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id);
    return id === 7;
  }

  get isOngoingTicket(): boolean {
    const id = Number(this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id);
    return this.ongoingStatusIds.includes(id);
  }

  /** True when the status dropdown is set to any Ongoing variant. */
  get isOngoingDropdownSelected(): boolean {
    return this.ongoingStatusIds.includes(Number(this.ticketStatusId));
  }

  /** Show tracking panel when selecting/viewing any Ongoing status, or when notes already exist. */
  get showTrackingNotes(): boolean {
    return this.isOngoingTicket
      || this.isOngoingDropdownSelected
      || this.trackingNotes.length > 0;
  }

  /** Allow typing notes as soon as an Ongoing status is selected. */
  get canComposeTrackingNote(): boolean {
    return this.isOngoingDropdownSelected && !this.isSavingTrackingNote && !this.isSavingTicket;
  }

  /** Post a note immediately only after the ticket is already Ongoing. */
  get canSubmitTrackingNoteNow(): boolean {
    return this.isOngoingTicket && this.canComposeTrackingNote;
  }

  openTicketModal(ticket: any) {
    this.selectedTicket = ticket;
    this.ticketRemarks = ticket?.action_feedback ?? '';
    this.ticketStatusId = ticket?.status_id ?? ticket?.status?.id ?? null;
    this.ticketSaveError = null;
    this.isSavingTicket = false;
    this.resolveFiles = [];
    this.revokeResolveFilePreviews();
    this.showCloseConfirmModal = false;
    this.ticketComment = '';
    this.commentError = null;
    this.isSendingComment = false;
    this.showCommentConfirmModal = false;
    this.clearChatFile();
    this.resetTrackingNotesState();
    this.showTicketModal = true;
    this.loadAttachmentPreviews();
    this.loadTrackingNotes();
  }

  closeTicketModal() {
    this.revokeAttachmentPreviews();
    this.revokeResolveFilePreviews();
    this.clearChatFile();
    this.showCloseConfirmModal = false;
    this.showTicketModal = false;
    this.selectedTicket = null;
    this.ticketRemarks = '';
    this.ticketStatusId = null;
    this.ticketSaveError = null;
    this.isSavingTicket = false;
    this.isLoadingAttachments = false;
    this.resolveFiles = [];
    this.ticketComment = '';
    this.commentError = null;
    this.isSendingComment = false;
    this.showCommentConfirmModal = false;
    this.resetTrackingNotesState();
  }

  private resetTrackingNotesState() {
    this.trackingNotes = [];
    this.trackingNoteDraft = '';
    this.trackingNoteError = null;
    this.isLoadingTrackingNotes = false;
    this.isSavingTrackingNote = false;
  }

  loadTrackingNotes() {
    const ticketId = this.selectedTicket?.id;
    if (!ticketId) {
      return;
    }

    this.isLoadingTrackingNotes = true;
    this.trackingNoteError = null;
    this.http.get(`wahtermelon-tickets/${ticketId}/notes`).subscribe({
      next: (res: any) => {
        this.trackingNotes = res?.data ?? [];
        this.isLoadingTrackingNotes = false;
      },
      error: (err) => {
        this.isLoadingTrackingNotes = false;
        this.trackingNotes = [];
        console.log('Error loading tracking notes:', err?.error?.message ?? err);
      },
    });
  }

  addTrackingNote() {
    if (!this.canSubmitTrackingNoteNow) {
      return;
    }
    this.persistTrackingNote();
  }

  /** Save the draft tracking note after the ticket is Ongoing. */
  private persistTrackingNote(onDone?: () => void) {
    const ticketId = this.selectedTicket?.id;
    const body = this.trackingNoteDraft.trim();
    if (!ticketId || !body) {
      onDone?.();
      return;
    }

    this.isSavingTrackingNote = true;
    this.trackingNoteError = null;
    this.http.post(`wahtermelon-tickets/${ticketId}/notes`, { body }).subscribe({
      next: (res: any) => {
        const note = res?.data;
        if (note) {
          this.trackingNotes = [note, ...this.trackingNotes];
        } else {
          this.loadTrackingNotes();
        }
        this.trackingNoteDraft = '';
        this.isSavingTrackingNote = false;
        onDone?.();
      },
      error: (err) => {
        this.isSavingTrackingNote = false;
        this.trackingNoteError = err?.error?.message
          || 'Failed to save note. Please try again.';
        onDone?.();
      },
    });
  }

  private revokeResolveFilePreviews() {
    this.resolvePendingPreviews.forEach((preview) => {
      if (preview.url?.startsWith('blob:')) {
        URL.revokeObjectURL(preview.url);
      }
    });
    this.resolveFilePreviewUrls = [];
    this.resolvePendingPreviews = [];
  }

  private syncResolveFilePreviews() {
    this.revokeResolveFilePreviews();
    this.resolvePendingPreviews = this.resolveFiles.map((file) => ({
      name: file.name,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }));
    this.resolveFilePreviewUrls = this.resolvePendingPreviews
      .map((preview) => preview.url)
      .filter((url): url is string => !!url);
  }

  private revokeAttachmentPreviews() {
    this.closeLightbox();
    [...this.attachmentPreviews, ...this.resolvePreviews].forEach((preview) => {
      if (preview.url?.startsWith('blob:')) {
        URL.revokeObjectURL(preview.url);
      }
    });
    this.attachmentPreviews = [];
    this.resolvePreviews = [];

    Object.values(this.chatAttachmentPreviews).forEach((previews) => {
      previews.forEach((preview) => {
        if (preview.url.startsWith('blob:')) {
          URL.revokeObjectURL(preview.url);
        }
      });
    });
    this.chatAttachmentPreviews = {};
  }

  openLightbox(preview: AttachmentPreview | null) {
    if (!preview) {
      return;
    }
    this.lightboxPreview = preview;
    // <iframe src> is a resource URL, so Angular needs an explicit trust grant.
    // The URL is a blob we created ourselves from an authenticated download.
    this.lightboxPdfUrl = preview.isPdf
      ? this.sanitizer.bypassSecurityTrustResourceUrl(preview.url)
      : null;
  }

  /** Locally selected files (not yet uploaded) are previewed as plain image URLs. */
  openImageLightbox(url: string | null, label = 'Attachment') {
    if (!url) {
      return;
    }
    this.openLightbox({ url, isPdf: false, label });
  }

  closeLightbox() {
    this.lightboxPreview = null;
    this.lightboxPdfUrl = null;
  }

  onResolveFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (!files.length) {
      return;
    }

    const existingResolveCount = Array.isArray(this.selectedTicket?.ticket_images)
      ? this.selectedTicket.ticket_images.filter((img: any) => !!img?.ticket_resolve).length
      : 0;
    const remaining = this.maxResolveImages - existingResolveCount - this.resolveFiles.length;

    if (remaining <= 0) {
      this.ticketSaveError = `A ticket may have at most ${this.maxResolveImages} support attachments.`;
      input.value = '';
      return;
    }

    const accepted: File[] = [];
    for (const file of files.slice(0, remaining)) {
      if (file.size > this.maxFileSizeBytes) {
        this.ticketSaveError = 'Each file must be 10 MB or less.';
        continue;
      }
      accepted.push(file);
    }

    this.resolveFiles = [...this.resolveFiles, ...accepted];
    this.syncResolveFilePreviews();
    input.value = '';
  }

  removeResolveFile(index: number) {
    this.resolveFiles = this.resolveFiles.filter((_, i) => i !== index);
    this.syncResolveFilePreviews();
  }

  private readFileAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  /** True when the stored object key ends in .pdf, used when the blob type is generic. */
  private isPdfPath(path?: string | null): boolean {
    return !!path && path.split('?')[0].toLowerCase().endsWith('.pdf');
  }

  private previewLabel(path: string | null | undefined, fallback: string): string {
    const name = (path || '').split('?')[0].split('/').pop();
    return name || fallback;
  }

  private previewFromImage(img: {
    id?: string;
    ticket_spaces?: string | null;
    ticket_resolve?: string | null;
  }, field: 'ticket_spaces' | 'ticket_resolve', fallbackLabel: string) {
    const path = field === 'ticket_spaces' ? img?.ticket_spaces : img?.ticket_resolve;
    const label = this.previewLabel(path, fallbackLabel);

    if (!img?.id) {
      if (path && (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:'))) {
        const isPdf = this.isPdfPath(path) || path.startsWith('data:application/pdf');
        return of({ url: path, isPdf, label } as AttachmentPreview);
      }
      return of(null);
    }

    return this.http.getFile(`ticket-images/${img.id}`, { field }).pipe(
      map((blob: Blob) => {
        if (!blob || blob.size === 0) {
          return null;
        }

        const type = (blob.type || '').toLowerCase();
        if (type.includes('json') || type.includes('html')) {
          return null;
        }

        const isPdf = type === 'application/pdf' || (!type.startsWith('image/') && this.isPdfPath(path));
        const isImage = type.startsWith('image/') || !type || type === 'application/octet-stream';

        if (!isPdf && !isImage) {
          return null;
        }

        // A generic content type on a .pdf key still needs the PDF renderer.
        const typedBlob = isPdf && type !== 'application/pdf'
          ? new Blob([blob], { type: 'application/pdf' })
          : blob;

        return { url: URL.createObjectURL(typedBlob), isPdf, label } as AttachmentPreview;
      }),
      catchError(() => of(null))
    );
  }

  /** Load private Spaces images via GET ticket-images/{id} as blob URLs. */
  loadAttachmentPreviews() {
    this.revokeAttachmentPreviews();
    this.loadChatAttachmentPreviews();

    const images = this.normalizeTicketImages(this.selectedTicket?.ticket_images);
    const clientImages = images.filter((img: any) => !!img?.ticket_spaces);
    // Support gallery = ticket_resolve rows + any chat-linked support files
    // (covers responses where ticket_images lags behind message.attachments).
    const resolveById = new Map<string, any>();
    images
      .filter((img: any) => !!img?.ticket_resolve && img?.id)
      .forEach((img: any) => resolveById.set(String(img.id), img));

    this.chatMessages.forEach((message) => {
      message.attachments
        .filter((attachment) => attachment.field === 'ticket_resolve' && attachment.id)
        .forEach((attachment) => {
          if (!resolveById.has(attachment.id)) {
            resolveById.set(attachment.id, { id: attachment.id, ticket_resolve: attachment.name });
          }
        });
    });

    const resolveImages = Array.from(resolveById.values());
    const clientRequests = clientImages.map((img: any, i: number) =>
      this.previewFromImage(img, 'ticket_spaces', `Facility attachment ${i + 1}`));
    const resolveRequests = resolveImages.map((img: any, i: number) =>
      this.previewFromImage(img, 'ticket_resolve', `Support attachment ${i + 1}`));

    if (!clientRequests.length && !resolveRequests.length) {
      return;
    }

    this.isLoadingAttachments = true;
    forkJoin({
      client: clientRequests.length ? forkJoin(clientRequests) : of([]),
      resolve: resolveRequests.length ? forkJoin(resolveRequests) : of([]),
    }).subscribe({
      next: ({ client, resolve }) => {
        this.attachmentPreviews = (client as (AttachmentPreview | null)[])
          .filter((preview): preview is AttachmentPreview => !!preview);
        this.resolvePreviews = (resolve as (AttachmentPreview | null)[])
          .filter((preview): preview is AttachmentPreview => !!preview);
        this.isLoadingAttachments = false;
      },
      error: () => {
        this.isLoadingAttachments = false;
      }
    });
  }

  /** Accept either a bare array or a `{ data: [...] }` resource wrapper. */
  private normalizeTicketImages(raw: unknown): any[] {
    if (Array.isArray(raw)) {
      return raw;
    }
    if (raw && typeof raw === 'object' && Array.isArray((raw as { data?: unknown }).data)) {
      return (raw as { data: any[] }).data;
    }
    return [];
  }

  ticketSenderName(ticket: any): string {
    if (!ticket) {
      return '-';
    }
    return ticket.reporter_name || ticket.reporter?.name || '-';
  }

  ticketReporterDesignation(ticket: any): string {
    if (!ticket) {
      return '';
    }
    return (
      (ticket.reporter_designation || '').trim()
      || (ticket.reporter?.designation || '').trim()
      || ''
    );
  }

  ticketFacilityName(ticket: any): string {
    return ticket?.facility?.facility?.facility_name || '-';
  }

  /** Province, municipality from the facility PSGC codes. */
  ticketFacilityLocation(ticket: any): string {
    const libFacility = ticket?.facility?.facility;
    const province = (libFacility?.province?.name || '').trim();
    const municipality = (libFacility?.municipality?.name || '').trim();

    if (province && municipality) {
      return `${province}, ${municipality}`;
    }

    return province || municipality || '-';
  }

  facilityPartnerNames(facility: any, pluralKey: 'hpps' | 'techs', singularKey: 'hpp' | 'tech'): string {
    const list = Array.isArray(facility?.[pluralKey]) ? facility[pluralKey].filter(Boolean) : [];
    const partners = list.length ? list : (facility?.[singularKey] ? [facility[singularKey]] : []);
    if (!partners.length) {
      return '-';
    }

    return partners.map((user: any) => {
      const suffix = user?.suffix_name && user.suffix_name !== 'NA' ? ` ${user.suffix_name}` : '';
      return `${user?.first_name || ''} ${user?.last_name || ''}${suffix}`.trim();
    }).filter(Boolean).join(', ') || '-';
  }

  ticketReasonDisplay(ticket: any): string {
    const reason = (ticket?.reason || '').trim();
    if (!reason) {
      return '-';
    }

    const normalized = reason.replace(/\s+/g, '').toLowerCase();
    if (normalized === 'e-claims' || normalized === 'eclaims') {
      const claimType = ticket?.type_of_claim_label || ticket?.type_of_claim;
      if (claimType) {
        return `${reason} — ${claimType}`;
      }
    }

    return reason;
  }

  showStructuredAccountDetails(ticket: any = this.selectedTicket): boolean {
    return hasStructuredAccountTicketDetails(ticket?.reason, ticket?.details);
  }

  parsedAccountDetails(ticket: any = this.selectedTicket) {
    return parseAccountTicketDetails(ticket?.details);
  }

  saveTicketUpdates() {
    if (!this.selectedTicket?.id || this.isSavingTicket) {
      return;
    }

    if (this.isTicketStatusLocked && Number(this.ticketStatusId) !== Number(this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id)) {
      this.ticketSaveError = 'Done and Cancelled tickets cannot be changed to another status.';
      this.ticketStatusId = this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id ?? null;
      return;
    }

    if (this.isCancelledTicket) {
      this.ticketSaveError = 'Cancelled tickets cannot be updated.';
      return;
    }

    const lockedStatusId = Number(this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id);
    const nextStatusId = this.isTicketStatusLocked
      ? lockedStatusId
      : (this.ticketStatusId != null && this.ticketStatusId !== ''
        ? Number(this.ticketStatusId)
        : this.selectedTicket.status_id);

    // Closing as Done: remarks required, then summary + confirmation.
    if (Number(nextStatusId) === 7 && !this.isDoneTicket) {
      if (!this.ticketRemarks?.trim()) {
        this.ticketSaveError = 'Remarks are required before marking a ticket as Done.';
        return;
      }
      this.ticketSaveError = null;
      this.showCloseConfirmModal = true;
      return;
    }

    this.performTicketSave(nextStatusId);
  }

  cancelCloseConfirm() {
    if (this.isSavingTicket) {
      return;
    }
    this.showCloseConfirmModal = false;
  }

  confirmCloseTicket() {
    if (!this.showCloseConfirmModal || this.isSavingTicket) {
      return;
    }
    if (!this.ticketRemarks?.trim()) {
      this.showCloseConfirmModal = false;
      this.ticketSaveError = 'Remarks are required before marking a ticket as Done.';
      return;
    }
    this.performTicketSave(7);
  }

  private performTicketSave(nextStatusId: number) {
    this.isSavingTicket = true;
    this.ticketSaveError = null;

    const buildPayload = (ticket_resolve?: string[]) => {
      const payload: Record<string, unknown> = {
        // Coerce so Laravel validation/exists checks see a real status id.
        status_id: Number(nextStatusId),
        action_feedback: (this.ticketRemarks ?? '').trim(),
      };
      if (ticket_resolve?.length) {
        payload['ticket_resolve'] = ticket_resolve;
      }
      return payload;
    };

    const submit = (ticket_resolve?: string[]) => {
      this.http.update('wahtermelon-tickets/', String(this.selectedTicket.id), buildPayload(ticket_resolve)).subscribe({
        next: (res: any) => {
          const updated = this.unwrapTicketPayload(res);
          const savedStatusId = Number(updated?.status_id ?? nextStatusId);
          const statusMeta = this.statuses.find((s) => s.id === savedStatusId);
          const idx = this.support_list?.findIndex((t: any) => t.id === this.selectedTicket.id);
          if (idx > -1) {
            this.support_list[idx] = {
              ...this.support_list[idx],
              ...updated,
              status_id: savedStatusId,
              action_feedback: this.ticketRemarks ?? '',
              status: statusMeta
                ? { ...(this.support_list[idx].status || {}), id: statusMeta.id, desc: statusMeta.desc, status_color: statusMeta.status_color }
                : this.support_list[idx].status,
            };
          }
          this.loadPriorityStats();
          this.isSavingTicket = false;
          this.showCloseConfirmModal = false;
          if (savedStatusId === 7) {
            window.dispatchEvent(new CustomEvent('service-desk-ticket-closed'));
          }

          // Keep modal open after moving to Ongoing so staff can keep adding notes.
          if (this.ongoingStatusIds.includes(savedStatusId)) {
            this.selectedTicket = {
              ...this.selectedTicket,
              ...updated,
              status_id: savedStatusId,
              status: statusMeta
                ? { ...(this.selectedTicket?.status || {}), id: statusMeta.id, desc: statusMeta.desc, status_color: statusMeta.status_color }
                : this.selectedTicket?.status,
            };
            this.ticketStatusId = savedStatusId;
            // Persist any note typed before/while changing status to Ongoing.
            this.persistTrackingNote(() => this.loadTrackingNotes());
            return;
          }

          this.closeTicketModal();
        },
        error: (err) => {
          this.isSavingTicket = false;
          this.showCloseConfirmModal = false;
          this.ticketSaveError = err?.error?.message
            || (typeof err?.error?.error === 'string' ? err.error.error : null)
            || 'Failed to update ticket. Please try again.';
          console.log('Error updating ticket:', err);
        }
      });
    };

    if (Number(nextStatusId) === 7 && this.resolveFiles.length > 0) {
      Promise.all(this.resolveFiles.map((file) => this.readFileAsBase64(file)))
        .then((ticket_resolve) => submit(ticket_resolve))
        .catch(() => {
          this.isSavingTicket = false;
          this.showCloseConfirmModal = false;
          this.ticketSaveError = 'Unable to read one of the selected support attachments.';
        });
      return;
    }

    submit();
  }

  /**
   * Display chat timestamps in Asia/Manila.
   * Treats naive Y-m-d H:i:s as UTC (Laravel app timezone); leaves m/d/Y h:i A as-is.
   */
  formatChatTime(raw: string | null | undefined): string {
    if (!raw) return '';

    const value = String(raw).trim();
    if (!value) return '';

    // Already formatted as PH display string (e.g. 11/08/2026 09:12 AM)
    if (/^\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}\s*(AM|PM)$/i.test(value)) {
      return value;
    }

    try {
      let date: Date;
      if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(value)) {
        date = new Date(value.replace(' ', 'T') + 'Z');
      } else {
        date = new Date(value);
      }

      if (isNaN(date.getTime())) return value;

      return formatDate(date, 'MM/dd/yyyy hh:mm a', 'en-US', 'Asia/Manila');
    } catch {
      return value;
    }
  }

  get chatMessages(): {
    side: string;
    body: string;
    created_at?: string | null;
    author_name?: string | null;
    author_user_id?: string | null;
    attachments: Array<{ id: string; name: string; field: 'ticket_spaces' | 'ticket_resolve' }>;
  }[] {
    const fromApi = this.selectedTicket?.messages;
    if (Array.isArray(fromApi) && fromApi.length) {
      return fromApi
        .map((message: any) => ({
          side: message?.side === 'reporter' ? 'reporter' : 'support',
          body: String(message?.body || '').trim(),
          created_at: this.formatChatTime(message?.created_at) || null,
          author_name: this.resolveMessageAuthorName(message),
          author_user_id: message?.author_user_id ? String(message.author_user_id) : null,
          attachments: Array.isArray(message?.attachments)
            ? message.attachments
                .filter((item: any) => !!item?.id)
                .map((item: any) => ({
                  id: String(item.id),
                  name: String(item.name || 'Attachment'),
                  field: (item.field === 'ticket_resolve' ? 'ticket_resolve' : 'ticket_spaces') as
                    | 'ticket_spaces'
                    | 'ticket_resolve',
                }))
            : [],
        }))
        .filter((message) => message.body.length > 0 || message.attachments.length > 0);
    }

    const messages: {
      side: string;
      body: string;
      created_at?: string | null;
      author_name?: string | null;
      author_user_id?: string | null;
      attachments: Array<{ id: string; name: string; field: 'ticket_spaces' | 'ticket_resolve' }>;
    }[] = [];
    const support = (this.selectedTicket?.initial_comment || '').trim();
    const reporter = (this.selectedTicket?.reporter_reply || '').trim();
    if (support) {
      messages.push({
        side: 'support',
        body: support,
        author_name: null,
        author_user_id: null,
        attachments: [],
      });
    }
    if (reporter) {
      messages.push({
        side: 'reporter',
        body: reporter,
        author_name: (this.selectedTicket?.reporter_name || '').trim() || null,
        attachments: [],
      });
    }
    return messages;
  }

  private resolveMessageAuthorName(message: any): string | null {
    const stored = (message?.author_name || '').trim();
    if (stored) {
      return stored;
    }

    if (message?.side === 'reporter') {
      return (this.selectedTicket?.reporter_name || '').trim() || null;
    }

    // Never fall back to the viewing user's name — that made every staff member
    // see their own name on someone else's already-sent support messages.
    return null;
  }

  chatAuthorLabel(message: { side?: string; author_name?: string | null; author_user_id?: string | null }): string {
    const name = (message?.author_name || '').trim() || this.resolveMessageAuthorName(message);
    if (name) {
      return name;
    }
    return message?.side === 'reporter' ? 'Reporter' : 'Support';
  }

  /** Normalize ticket payloads from { data } or nested { data: { data } } shapes. */
  private unwrapTicketPayload(res: any): any {
    const first = res?.data ?? res;
    if (first && typeof first === 'object' && !first.id && first.data?.id) {
      return first.data;
    }
    return first;
  }

  /**
   * Ongoing subtype for the logged-in Service Desk user.
   * department_id: 1 = Tech → 9, 2 = HPP → 10, else Dev → 11.
   */
  private ongoingStatusIdForCurrentUser(): number {
    const user = this.http.getUserFromJSON();
    const raw = user?.department_id;
    const deptId = Number(
      raw && typeof raw === 'object' ? (raw.id ?? raw.code ?? NaN) : raw
    );
    if (deptId === 1) {
      return 9;
    }
    if (deptId === 2) {
      return 10;
    }
    return 11;
  }

  get canSubmitComment(): boolean {
    const text = this.ticketComment.trim();
    return this.canSendComment && ((text.length >= 3) || this.chatFiles.length > 0);
  }

  chatPreviewsFor(messageIndex: number): AttachmentPreview[] {
    return this.chatAttachmentPreviews[String(messageIndex)] || [];
  }

  get supportMessageCount(): number {
    return this.chatMessages.filter((message) => message.side === 'support').length;
  }

  get reporterMessageCount(): number {
    return this.chatMessages.filter((message) => message.side === 'reporter').length;
  }

  get supportReachedChatLimit(): boolean {
    return this.supportMessageCount >= this.maxChatMessages;
  }

  /** Support has written and the reporter has not answered that message yet. */
  get isWaitingForReporter(): boolean {
    return !!this.selectedTicket?.id
      && !this.isTicketStatusLocked
      && !this.supportReachedChatLimit
      && this.supportMessageCount > this.reporterMessageCount;
  }

  /** Support may send the next message when it is their turn and they are under the cap. */
  get canSendComment(): boolean {
    return !!this.selectedTicket?.id
      && !this.isTicketStatusLocked
      && !this.isSendingComment
      && this.supportMessageCount < this.maxChatMessages
      && this.supportMessageCount === this.reporterMessageCount;
  }

  onChatFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const selected = Array.from(input.files || []);
    input.value = '';

    if (!selected.length || !this.canSendComment) {
      return;
    }

    const remaining = this.maxChatAttachments - this.chatFiles.length;
    if (remaining <= 0) {
      this.commentError = `You can attach at most ${this.maxChatAttachments} files per message.`;
      return;
    }

    const accepted = selected.slice(0, remaining);
    for (const file of accepted) {
      if (file.size > this.maxFileSizeBytes) {
        this.commentError = 'Each file must be 10 MB or less.';
        return;
      }
    }

    for (const file of accepted) {
      this.chatFiles.push(file);
      this.chatFilePreviews.push({
        name: file.name,
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      });
    }

    if (selected.length > remaining) {
      this.commentError = `Only ${this.maxChatAttachments} files are allowed per message. Extra files were skipped.`;
    } else {
      this.commentError = null;
    }
  }

  removeChatFile(index: number) {
    const preview = this.chatFilePreviews[index];
    if (preview?.url) {
      URL.revokeObjectURL(preview.url);
    }
    this.chatFiles.splice(index, 1);
    this.chatFilePreviews.splice(index, 1);
  }

  clearChatFile() {
    this.chatFilePreviews.forEach((preview) => {
      if (preview.url) {
        URL.revokeObjectURL(preview.url);
      }
    });
    this.chatFiles = [];
    this.chatFilePreviews = [];
  }

  openCommentConfirm() {
    if (!this.canSubmitComment) {
      this.commentError = 'Enter at least 3 characters, or attach a file (max 10 MB).';
      return;
    }
    this.commentError = null;
    this.showCommentConfirmModal = true;
  }

  cancelCommentConfirm() {
    if (this.isSendingComment) {
      return;
    }
    this.showCommentConfirmModal = false;
  }

  confirmSendComment() {
    if (!this.canSubmitComment) {
      return;
    }

    const comment = this.ticketComment.trim();
    if (comment.length < 3 && this.chatFiles.length === 0) {
      this.commentError = 'Enter at least 3 characters, or attach a file (max 10 MB).';
      return;
    }

    this.isSendingComment = true;
    this.commentError = null;

    const send = (chatAttachments?: string[]) => {
      const previousStatusId = Number(
        this.selectedTicket?.status_id ?? this.selectedTicket?.status?.id
      );
      const dropdownStatusId = Number(this.ticketStatusId);
      // User may already have picked Done (or another status) before the chat
      // response returns — don't wipe that selection.
      const userPickedDifferentStatus = Number.isFinite(dropdownStatusId)
        && dropdownStatusId > 0
        && dropdownStatusId !== previousStatusId;

      const payload: Record<string, unknown> = {
        initial_comment: comment,
      };
      if (chatAttachments?.length) {
        payload['chat_attachments'] = chatAttachments;
      }
      // Pending → Ongoing on first support chat. Send status explicitly so this
      // works even when the API build does not auto-flip on comment alone.
      if (previousStatusId === 1 && !userPickedDifferentStatus) {
        payload['status_id'] = this.ongoingStatusIdForCurrentUser();
      } else if (userPickedDifferentStatus) {
        payload['status_id'] = dropdownStatusId;
      }

      this.http.update('wahtermelon-tickets/', String(this.selectedTicket.id), payload).subscribe({
        next: (res: any) => {
          const updated = this.unwrapTicketPayload(res);
          const stored = updated?.initial_comment ?? comment;
          const ticketImages = this.normalizeTicketImages(
            updated?.ticket_images ?? this.selectedTicket?.ticket_images
          );

          const savedStatusId = Number(
            updated?.status_id
              ?? updated?.status?.id
              ?? payload['status_id']
              ?? this.selectedTicket?.status_id
          );
          const statusMeta = this.statuses.find((s) => s.id === savedStatusId);
          const wasPending = previousStatusId === 1;

          this.selectedTicket = {
            ...this.selectedTicket,
            ...updated,
            initial_comment: stored,
            messages: updated?.messages ?? this.selectedTicket?.messages,
            ticket_images: ticketImages,
            status_id: savedStatusId || this.selectedTicket?.status_id,
            status: statusMeta
              ? { ...(this.selectedTicket?.status || {}), id: statusMeta.id, desc: statusMeta.desc, status_color: statusMeta.status_color }
              : (updated?.status ?? this.selectedTicket?.status),
          };
          if (savedStatusId && !userPickedDifferentStatus) {
            this.ticketStatusId = savedStatusId;
          }
          this.ticketComment = '';
          this.clearChatFile();
          this.isSendingComment = false;
          this.showCommentConfirmModal = false;
          this.loadAttachmentPreviews();

          const idx = this.support_list?.findIndex((t: any) => t.id === this.selectedTicket.id);
          if (idx > -1) {
            this.support_list[idx] = {
              ...this.support_list[idx],
              ...updated,
              initial_comment: stored,
              reporter_reply: updated?.reporter_reply ?? this.support_list[idx].reporter_reply,
              messages: updated?.messages ?? this.support_list[idx].messages,
              ticket_images: ticketImages,
              status_id: savedStatusId || this.support_list[idx].status_id,
              status: statusMeta
                ? { ...(this.support_list[idx].status || {}), id: statusMeta.id, desc: statusMeta.desc, status_color: statusMeta.status_color }
                : (updated?.status ?? this.support_list[idx].status),
            };
          }

          // Chat on a Pending ticket auto-moves it to Ongoing — refresh the Pending list.
          if (wasPending && savedStatusId !== 1) {
            this.loadPriorityStats(true, () => this.loadTechSupport(this.current_page, true));
          }
        },
        error: (err) => {
          this.isSendingComment = false;
          this.showCommentConfirmModal = false;
          this.commentError = err?.error?.message
            || err?.error?.errors?.initial_comment?.[0]
            || err?.error?.errors?.chat_attachments?.[0]
            || 'Failed to send the comment. Please try again.';
        },
      });
    };

    if (this.chatFiles.length > 0) {
      Promise.all(this.chatFiles.map((file) => this.readFileAsBase64(file)))
        .then((base64Files) => send(base64Files))
        .catch(() => {
          this.isSendingComment = false;
          this.showCommentConfirmModal = false;
          this.commentError = 'Unable to read one of the selected files.';
        });
      return;
    }

    send();
  }

  private loadChatAttachmentPreviews() {
    Object.values(this.chatAttachmentPreviews).forEach((previews) => {
      previews.forEach((preview) => {
        if (preview.url.startsWith('blob:')) {
          URL.revokeObjectURL(preview.url);
        }
      });
    });
    this.chatAttachmentPreviews = {};

    const requests = this.chatMessages.map((message, index) => {
      if (!message.attachments.length) {
        return of({ index, previews: [] as AttachmentPreview[] });
      }

      return forkJoin(
        message.attachments.map((attachment, i) =>
          this.previewFromImage(
            { id: attachment.id },
            attachment.field,
            attachment.name || `Chat attachment ${i + 1}`,
          )
        )
      ).pipe(
        map((previews) => ({
          index,
          previews: (previews as (AttachmentPreview | null)[])
            .filter((preview): preview is AttachmentPreview => !!preview),
        }))
      );
    });

    if (!requests.length) {
      return;
    }

    forkJoin(requests).subscribe({
      next: (results) => {
        const next: Record<string, AttachmentPreview[]> = {};
        results.forEach(({ index, previews }) => {
          if (previews.length) {
            next[String(index)] = previews;
          }
        });
        this.chatAttachmentPreviews = next;
      },
    });
  }

  constructor (
    private http: HttpService,
    private laravelEcho: LaravelEchoService,
    private route: ActivatedRoute,
    private router: Router,
    private sanitizer: DomSanitizer,
  ) { }

  ngOnInit(): void {
    this.loadFormLibraries();
    this.startRealtimeTicketSync();
    this.routeSub = this.route.queryParamMap.subscribe((params) => {
      const ticketId = params.get('ticket');
      if (ticketId) {
        this.openTicketFromNotification(ticketId);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.facilitySearchTimer) {
      clearTimeout(this.facilitySearchTimer);
      this.facilitySearchTimer = null;
    }
    this.revokeAttachmentPreviews();
    this.revokeResolveFilePreviews();
    this.clearChatFile();
    this.routeSub?.unsubscribe();
    this.routeSub = null;
    this.stopTicketPoll();
    document.removeEventListener('visibilitychange', this.onTicketVisibility);
  }

  private clearTicketQueryParam() {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ticket: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private openTicketFromNotification(ticketId: string) {
    if (this.openingNotificationTicketId === ticketId && this.showTicketModal) {
      return;
    }

    this.openingNotificationTicketId = ticketId;
    this.http.get(`wahtermelon-tickets/${ticketId}`).subscribe({
      next: (res: any) => {
        const ticket = this.unwrapTicketPayload(res);
        if (!ticket?.id) {
          this.openingNotificationTicketId = null;
          this.clearTicketQueryParam();
          return;
        }

        const statusId = Number(ticket.status_id ?? ticket.status?.id);
        const isClosed = statusId === 4 || statusId === 7;
        const nextScope: 'pending' | 'open' | 'closed' = isClosed
          ? 'closed'
          : (statusId === 1 ? 'pending' : 'open');
        if (nextScope !== this.ticketScope) {
          this.ticketScope = nextScope;
          this.selectedPriority = null;
          this.loadPriorityStats(false, () => this.loadTechSupport(1));
        }

        this.openTicketModal(ticket);
        this.clearTicketQueryParam();
        this.openingNotificationTicketId = null;
      },
      error: () => {
        this.openingNotificationTicketId = null;
        this.clearTicketQueryParam();
      },
    });
  }

  private startRealtimeTicketSync(): void {
    if (!this.isListeningTickets) {
      this.isListeningTickets = true;
      this.laravelEcho.subscribeToChannel(
        'channel',
        'wahtermelon-tickets',
        'desk',
        'ticket.changed',
        () => this.refreshTicketsQuietly()
      );
      document.addEventListener('visibilitychange', this.onTicketVisibility);
    }

    this.startTicketPoll();
  }

  private startTicketPoll(): void {
    this.stopTicketPoll();
    if (document.hidden) {
      return;
    }

    this.ticketPollInterval = setInterval(
      () => this.refreshTicketsQuietly(),
      this.laravelEcho.isEnabled ? this.pollFallbackMs : this.pollMs,
    );
  }

  private stopTicketPoll(): void {
    if (this.ticketPollInterval) {
      clearInterval(this.ticketPollInterval);
      this.ticketPollInterval = null;
    }
  }

  private refreshTicketsQuietly(): void {
    if (this.showTicketModal || this.isSavingTicket || document.hidden) {
      return;
    }
    this.loadTechSupport(this.current_page, true);
    this.loadPriorityStats(true);
  }
}
