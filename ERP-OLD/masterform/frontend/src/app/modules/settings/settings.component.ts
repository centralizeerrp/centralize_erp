import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../shared/services/http.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent  implements OnInit {

  constructor (
    private http: HttpService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }


  user_json: any;
  employee_list: any;

  user = {
    email: ''
  };

  loadEmployee(){
    this.http.getUserFromJSON();
    this.http.get('users')
  }

  changeEmail: FormGroup = new FormGroup({
    newEmail: new FormControl<string| null> (''),
    emailCode: new FormControl<string| null> (''),
  });


  ngOnInit(): void {
    let val=this.http.getUserFromJSON();

    this.user.email = val.email;
    this.loadEmployee();
    console.log('test')

  }
}
