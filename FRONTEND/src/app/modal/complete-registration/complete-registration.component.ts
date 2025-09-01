import { BehaviorSubject } from 'rxjs';
import { AuthAPIService } from './../../_services/auth-api/auth-api.service';
import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
selector: 'app-complete-registration',
  templateUrl: './complete-registration.component.html',
  styleUrls: ['./complete-registration.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule,RouterModule]
})
export class CompleteRegistrationComponent implements OnInit {

  public name: any;
  public isEmailOptIn: boolean = true;
  public isNewsLatter = new BehaviorSubject(true)

  constructor(private dialogRef: MatDialogRef<CompleteRegistrationComponent>,
    @Inject(MAT_DIALOG_DATA) public data,private _auth: AuthAPIService) {
  }


  ngOnInit() {    
    if (this.data) {
      this.name = `${this.data.first_name && this.data.first_name.trim().charAt(0).toUpperCase()}${this.data.first_name && this.data.first_name.trim().slice(1)} ${this.data.last_name && this.data.last_name.trim().charAt(0).toUpperCase()}`;
    }
    this.isNewsLatter.subscribe((res:any) => {
      let formData: FormData = new FormData();
      formData.append("news_letter_opt_in", res);
      this._auth.newsLatterFlag(formData);
    })
  }

  closeDialog() {
    this.dialogRef.close(null);
  }

  handleEmailOptIn(event: any) {
    this.isNewsLatter.next(event.target.checked)
  }
}
