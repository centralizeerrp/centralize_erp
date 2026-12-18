import { Component, NgModule } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-success-prompt',
  standalone: true,
  templateUrl: './success-prompt.component.html',
  styleUrl: './success-prompt.component.scss',
  imports: [
    CommonModule,
  ]
})
export class SuccessPromptComponent {
constructor (
  private http: HttpService,
  private router: Router
) { }

showPasswordReset: boolean = true;
showRegisterSuccess: boolean = true;

goBack() {
  this.router.navigate(['/']);
}
}
