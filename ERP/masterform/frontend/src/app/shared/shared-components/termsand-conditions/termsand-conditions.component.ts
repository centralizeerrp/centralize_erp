import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faTimesCircle } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-termsand-conditions',
  standalone: true,
  templateUrl: './termsand-conditions.component.html',
  styleUrl: './termsand-conditions.component.scss',
  imports: [FontAwesomeModule, CommonModule]
})
export class TermsandConditionsComponent {

  showTermsConditions: boolean = true;

  faTimesCircle = faTimesCircle;
}
