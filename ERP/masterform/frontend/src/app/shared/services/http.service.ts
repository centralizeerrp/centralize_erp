import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
    baseUrl = environment.apiBaseUrl;

  constructor(
    private http: HttpClient,
    private router: Router,
    private cookieService: CookieService,
  ) { }

  user_json: any;

  get(loc: string, data?: any) {
    return this.http.get(`${this.baseUrl}` + loc, data ? data : '')
  }

  post(loc: string, data: any) {
    return this.http.post(`${this.baseUrl}` + loc, data)
  }

  update(loc: string, id: string, data: any) {
    return this.http.put(`${this.baseUrl}` + loc + id, data)
  }

  delete(loc: string, id?: any) {
    // bulk delete
    if (id && typeof id === 'object') {
      return this.http.request('DELETE', `${this.baseUrl}${loc}`, { body: id, });
    }
    
    return this.http.delete(`${this.baseUrl}` + loc + id)
  }

  login(data: any) {
    return this.http.post(`${this.baseUrl}`+'login', data)
  }

  logout() {
    return this.http.get(`${this.baseUrl}`+'logout')
  }

  saveUserToLocalStorage(user: any) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  removeLocalStorageItem(){
    if(localStorage.getItem('user')) localStorage.removeItem('user');

    const clearClientSession = () => {
      if(this.cookieService.get('access_token')) {
        this.cookieService.delete('access_token', '/');
      }
      window.location.reload();
    };

    if(this.cookieService.get('access_token')) {
      this.logout().subscribe({
        next: () => clearClientSession(),
        error: err => {
          console.log(err);
          // Token may already be invalid/expired — still clear local session.
          clearClientSession();
        }
      });
    } else {
      window.location.reload();
    }
  }

  userToJSON(){
    this.user_json = JSON.parse(localStorage.getItem('user')!);
  }

  getUserID(){
    if(!this.user_json) {
      this.userToJSON()
    }

    return this.user_json.id;
  }

  getUserFromJSON() {
    if(!this.user_json) {
      this.userToJSON()
    }

    return this.user_json;
  }

  getUserFacility() {
    if(!this.user_json) {
      this.userToJSON()
    }

    return this.user_json.facility_id;
  }

  getUserFacilityTraining() {
    if(!this.user_json) {
      this.userToJSON()
    }

    return this.user_json.facility_training_id;
  }

  getUrlParams() {
    let facility_code;

    let values = this.router.url.split(';');

    if(values && values[1]) {
      let id = values[1].split('=');
      facility_code = id[1];
    } else {
      facility_code = null;
    }

    return {
      facility_code
    }
  }

  /** GET binary response. Optional second arg is query-string params only. */
  getFile(path: string, queryParams?: Record<string, string | number | boolean>) {
    return this.http.get(`${this.baseUrl}${path}`, {
      ...(queryParams ? { params: queryParams } : {}),
      responseType: 'blob' as const,
    });
  }
}
