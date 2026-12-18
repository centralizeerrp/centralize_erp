import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private router: Router,
    private http: HttpClient
  ) { }

  login(data: any){
    return this.http.post('login', data)
  }

  logout(){
    return this.http.post('logout', localStorage.removeItem('access_token'))
  }

  saveUserToLocalStorage(user: string) {
    localStorage.setItem('user', user)
  }

}
