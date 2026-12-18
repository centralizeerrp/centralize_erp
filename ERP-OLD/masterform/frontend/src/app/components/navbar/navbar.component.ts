import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { faBell, faClipboardList, faGear, faRightFromBracket, faUser } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { CommonModule, Location, formatDate } from '@angular/common';
import { HttpService } from '../../shared/services/http.service';
import { LaravelEchoService } from '../../shared/services/laravel-echo.service';
import { FormsModule } from '@angular/forms';
import { Subject, catchError, concat, debounceTime, distinctUntilChanged, filter, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { FacilityFormComponent } from '../../shared/shared-components/facility-list/modals/facility-form/facility-form.component';

export interface AppNotification {
  id: string;
  type: string;
  data: {
    message?: string;
    title?: string;
    type?: string;
    ticket_id?: string | number;
    ticket_number?: string;
    facility_name?: string;
    reporter_name?: string;
    reason?: string;
    priority_level?: string;
    priority_color?: string;
    type_of_claim?: string;
    type_of_claim_label?: string;
    opened_date?: string;
  };
  read_at: string | null;
  created_at?: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  imports: [
    FontAwesomeModule,
    RouterModule,
    CommonModule,
    NgSelectModule,
    FormsModule,
    NgOptionHighlightModule,
    FacilityFormComponent,
  ],
})
export class NavbarComponent implements OnInit, OnDestroy {
/*   @ViewChild('mySelect') mySelect: NgSelectComponent | undefined; */

  constructor (
    private http: HttpService,
    private router: Router,
    private location: Location,
    private laravelEcho: LaravelEchoService,
  ) {
    this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
      tap(() => {
        this.current_url = this.location.path();
        console.log('Current URL:', this.current_url);
      })
    ).subscribe();
  }

  facility$: any;
  searchInput$ = new Subject<string>();
  minLengthTerm = 3;

  showCreate: any;
  selectedFacility: any;

  faGear = faGear;
  faBell = faBell;
  faUser = faUser;
  faEmployeeList = faClipboardList;
  faLogOut = faRightFromBracket;
  showMenu: boolean = false;
  showNotifications: boolean = false;
  notifications: AppNotification[] = [];
  slaColors: Record<string, string> = {};
  unreadCount = 0;
  isLoadingNotifications = false;
  private notificationPollInterval: ReturnType<typeof setInterval> | null = null;
  private readonly notificationPollMs = 60000;
  private readonly notificationPollFallbackMs = 300000;
  private isListeningNotifications = false;
  private readonly onNotificationVisibility = () => {
    if (document.hidden) {
      this.stopNotificationPoll();
      return;
    }
    this.loadUnreadCount();
    this.startNotificationPoll();
  };
  private readonly onTicketClosed = () => {
    this.loadUnreadCount();
    if (this.showNotifications) {
      this.loadNotifications();
    }
  };
  facilityLoading:boolean = false;
  click!: boolean;

  menuList: {name:string, location:string}[] = [
    {name: 'Dashboard', location: 'admin'},
    {name: 'Facility List', location: 'facilities'},
    {name: 'Municipalities', location: 'municipalities'},
    {name: 'Service Desk', location: 'tech-support'},
    // {name: 'Support', location: 'support'}
  
  ];

  user = {
    first_name: '',
    last_name: '',
    department_id: {desc: ''},
  };

  loadFacilities() {
    this.facility$ = concat(
      of([]),
      this.searchInput$.pipe(
        filter (res => {
          return res !== null && res.length >= this.minLengthTerm
        }),
        distinctUntilChanged(),
        debounceTime(800),
        tap(() => this.facilityLoading = true),

        switchMap(term => {
          return this.getFacility(term).pipe(
            catchError(() => of([])),
            tap(() => this.facilityLoading = false)
          )
        })
      )
    );
  }

  statuses: any;

  loadFormLibraries(){
    const getStatus = this.http.get('libraries/facility-status');

    forkJoin([getStatus]).subscribe({
      next: ([dataStatus]: any) => {
        this.statuses = dataStatus.data;
      },
      error: err => console.log(err)
    })
  }


  onSelect(selectedFacility: any){
    this.selectedFacility = null;

    if(selectedFacility) {
      this.router.navigate(['facility', {id:selectedFacility.id}]);
    }
  }

  getFacility(term: string) {
    return this.http.get('facilities', {params:{'search':term, per_page: 'all'}})
    .pipe(map((resp:any) => {
      this.showCreate = resp.data.length == 0 ? true: false;
      console.log(resp);
      console.log(term);
      return resp.data;
    }))
  }

  resetList(){
    this.selectedFacility = null;
    this.loadFacilities();
  }


  logout(){
    this.http.removeLocalStorageItem();
  }

  toggleMenu(){
    this.showMenu = !this.showMenu;
    if (this.showMenu) {
      this.showNotifications = false;
    }
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.showMenu = false;
      this.loadNotifications();
    }
  }

  loadSlaColors() {
    this.http.get('wahtermelon-tickets/stats/priority').subscribe({
      next: (res: any) => {
        const rows = Array.isArray(res?.data) ? res.data : [];
        this.slaColors = rows.reduce((map: Record<string, string>, sla: any) => {
          if (sla?.code && sla?.color) {
            map[sla.code] = sla.color;
          }
          return map;
        }, {});
      },
      error: () => {},
    });
  }

  loadUnreadCount() {
    this.http.get('notifications/unread-count').subscribe({
      next: (res: any) => {
        this.unreadCount = Number(res?.unread_count ?? 0);
      },
      error: () => {
        // Keep prior count on transient errors.
      },
    });
  }

  private startNotificationSync() {
    const userId = this.http.getUserID();
    if (this.laravelEcho.isEnabled && userId && !this.isListeningNotifications) {
      this.isListeningNotifications = true;
      this.laravelEcho.subscribeToChannel(
        'channel',
        'wahtermelon-ticket-notifications',
        String(userId),
        'notification.changed',
        (payload) => this.applyNotificationChange(payload),
      );
    }

    this.startNotificationPoll();
  }

  private startNotificationPoll() {
    this.stopNotificationPoll();
    if (document.hidden) {
      return;
    }

    this.notificationPollInterval = setInterval(
      () => this.loadUnreadCount(),
      this.laravelEcho.isEnabled ? this.notificationPollFallbackMs : this.notificationPollMs,
    );
  }

  private stopNotificationPoll() {
    if (this.notificationPollInterval) {
      clearInterval(this.notificationPollInterval);
      this.notificationPollInterval = null;
    }
  }

  private applyNotificationChange(payload: any) {
    if (payload?.audience && payload.audience !== 'staff') {
      return;
    }

    const userId = String(this.http.getUserID() ?? '');
    if (payload?.user_id && String(payload.user_id) !== userId) {
      return;
    }

    if (typeof payload?.unread_count === 'number') {
      this.unreadCount = Number(payload.unread_count);
    }

    if (payload?.action === 'read_all') {
      this.notifications = this.notifications.map((n) => ({
        ...n,
        read_at: n.read_at || new Date().toISOString(),
      }));
      return;
    }

    const incoming = payload?.notification;
    if (payload?.action === 'created' && incoming?.id) {
      const exists = this.notifications.some((n) => n.id === incoming.id);
      if (!exists) {
        this.notifications = [incoming, ...this.notifications].slice(0, 20);
      }
    }
  }

  loadNotifications() {
    this.isLoadingNotifications = true;
    this.http.get('notifications', { params: { per_page: 20 } }).subscribe({
      next: (res: any) => {
        this.notifications = Array.isArray(res?.data) ? res.data : [];
        this.unreadCount = Number(res?.unread_count ?? this.unreadCount);
        this.isLoadingNotifications = false;
      },
      error: () => {
        this.isLoadingNotifications = false;
      },
    });
  }

  markAllNotificationsRead() {
    this.http.post('notifications/read-all', {}).subscribe({
      next: () => {
        this.unreadCount = 0;
        this.notifications = this.notifications.map((n) => ({
          ...n,
          read_at: n.read_at || new Date().toISOString(),
        }));
      },
      error: () => {},
    });
  }

  openNotification(item: AppNotification) {
    if (!item.read_at) {
      this.http.post(`notifications/${item.id}/read`, {}).subscribe({
        next: (res: any) => {
          item.read_at = res?.data?.read_at || new Date().toISOString();
          this.unreadCount = Number(res?.unread_count ?? Math.max(0, this.unreadCount - 1));
        },
        error: () => {},
      });
    }

    this.showNotifications = false;

    const ticketId = item.data?.ticket_id;
    if (ticketId != null && `${ticketId}`.length > 0) {
      this.router.navigate(['tech-support'], {
        queryParams: { ticket: ticketId },
      });
      return;
    }

    this.router.navigate(['tech-support']);
  }

  priorityColor(item: AppNotification): string {
    const level = item.data?.priority_level;
    if (level && this.slaColors[level]) {
      return this.slaColors[level];
    }

    return item.data?.priority_color || '#6b7280';
  }

  notifCategory(item: AppNotification): string {
    const reason = item.data?.reason || '-';
    if (reason === 'E-Claims Concerns') {
      const claim = item.data?.type_of_claim_label || item.data?.type_of_claim;
      return claim ? `${reason} — ${claim}` : reason;
    }
    return reason;
  }

  notifReporter(item: AppNotification): string {
    const name = item.data?.reporter_name || '';
    return name.replace(/^\([^)]*\)\s*/, '').trim() || '-';
  }

  notifDate(item: AppNotification): string {
    const raw = item.data?.opened_date || item.created_at || '';
    if (!raw) return '';

    // Already formatted as PH display string (e.g. 09/24/2026 06:08 PM)
    if (/^\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}\s*(AM|PM)$/i.test(raw.trim())) {
      return raw.trim();
    }

    try {
      let date: Date;
      // Laravel stores timestamps in UTC app timezone as "Y-m-d H:i:s" without offset
      if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(raw.trim())) {
        date = new Date(raw.trim().replace(' ', 'T') + 'Z');
      } else {
        date = new Date(raw);
      }

      if (isNaN(date.getTime())) return raw;

      return formatDate(date, 'MM/dd/yyyy hh:mm a', 'en-US', 'Asia/Manila');
    } catch {
      return raw;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.order-last')) {
      this.showMenu = false;
      this.showNotifications = false;
    }
  }

  goSettings() {
    this.router.navigate(['settings']);
  }

  goEmployees() {
    this.router.navigate(['employee-list']);
  }

  navigateTo(loc: string){
    this.router.navigate([loc]);
    this.click = false;
    this.showCreate = false;
  }

  facility_list: any = [];

  loadLibraries(){
    this.http.get('facilities').subscribe({
      next: (data:any) => {
        this.facility_list = data.data;
        console.log(this.facility_list, 'data');
      },
      error: err => {
        console.log('error')
      }
    })
  }

  department_list: any = [];

  loadDepartments(){
    this.http.get('user-department').subscribe({
      next: (data:any) => {
        this.department_list = data.data;
      },
      error: err => {
        console.log('error')
      }
    })
  }

  facility_to_edit: any;
  modals: any = [];
  toggleModal(name: string, data?: {}){
    this.facility_to_edit = data ? data : null;
    this.modals[name] = !this.modals[name];
  }

  current_url!: string;
  navigationEnd$ = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    tap(() => {
      this.current_url = this.location.path();
      console.log('Current URL:', this.current_url);
    })
  );

  ngOnInit(): void {
    let val=this.http.getUserFromJSON();

    this.current_url = this.location.path();

    if(val) {
      this.user.last_name = val.last_name;
      this.user.first_name = val.first_name;
      this.user.department_id.desc = val.department_id.desc;

      this.loadFacilities();
      this.loadSlaColors();
      this.loadUnreadCount();
      this.startNotificationSync();
      window.addEventListener('service-desk-ticket-closed', this.onTicketClosed);
      document.addEventListener('visibilitychange', this.onNotificationVisibility);
      // this.loadLibraries();
      // this.loadFormLibraries();
    }
  }

  ngOnDestroy(): void {
    window.removeEventListener('service-desk-ticket-closed', this.onTicketClosed);
    document.removeEventListener('visibilitychange', this.onNotificationVisibility);
    this.stopNotificationPoll();
  }
}
