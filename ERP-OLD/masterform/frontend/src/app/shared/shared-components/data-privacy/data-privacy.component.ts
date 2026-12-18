import { Component, EventEmitter, Output } from '@angular/core';
import {
  faBriefcase,
  faCalendarDays,
  faCheckCircle,
  faCircleInfo,
  faEnvelope,
  faFont,
  faLocationDot,
  faPhone,
  faTimesCircle,
  faUser,
  faVenusMars,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-data-privacy',
  standalone: true,
  templateUrl: './data-privacy.component.html',
  styleUrl: './data-privacy.component.scss',
  imports: [FontAwesomeModule, CommonModule]
})
export class DataPrivacyComponent {
  @Output() closed = new EventEmitter<void>();

  showPrivacyStatement: boolean = true;

  faTimesCircle = faTimesCircle;
  faCheckCircle = faCheckCircle;

  personalDataItems = [
    { label: 'First Name', icon: faUser },
    { label: 'Middle Initial', icon: faFont },
    { label: 'Last Name', icon: faUser },
    { label: 'Suffix', icon: faCircleInfo },
    { label: 'Birthday', icon: faCalendarDays },
    { label: 'Gender', icon: faVenusMars },
    { label: 'Mobile Number', icon: faPhone },
    { label: 'Email Address', icon: faEnvelope },
    { label: 'Designation', icon: faBriefcase },
  ];

  purposeItems = [
    'To Improve healthcare service delivery and enhance patient care',
    'To help improve our data and services and customize user experience',
    'To participate in and facilitate transactions',
    'To engage in data mining and build up activities',
    'To deliver the products and services that you have requested',
    'To perform research and analysis about your use of, or interest in, our products, services, or content, or products, services or content offered by others',
    'To communicate about relevant services, ads and/or advisories through whichever means are available the Provincial Government',
    'To provide better customer experience to the Provincial Government clients and improve, develop, identify and implement services',
    'To follow safety, security, public service or legal requirements and processes',
    'To process information for statistical, analytical, and research purposes',
    'To identify and prevent errors and inefficiencies due to misuse of the platform',
    'To enforce our terms and conditions',
  ];

  contactItems = [
    { label: 'Name', value: 'Kevin Greg Alvarado', icon: faUser },
    { label: 'Telephone', value: '(045) 985-5607', icon: faPhone },
    { label: 'Email', value: 'Privacy@wah.ph', icon: faEnvelope },
    { label: 'Address', value: '2nd Floor Diwa ng Tarlac Building, San Vicente, Tarlac City, 2300', icon: faLocationDot },
  ];

  close() {
    this.showPrivacyStatement = false;
    this.closed.emit();
  }
}
