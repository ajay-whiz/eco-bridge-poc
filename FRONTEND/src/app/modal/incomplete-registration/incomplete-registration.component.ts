import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {Router} from '@angular/router';
import {UserService} from '../../_services/user/user.service';
import {VerifyEmailService} from '../../_services/verify-email/verify-email.service';
import { AlertDialogService } from '../alert/alert-dialog.service';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-incomplete-registration',
  templateUrl: './incomplete-registration.component.html',
  styleUrls: ['./incomplete-registration.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class IncompleteRegistrationComponent implements OnInit {

  public email: any;
  public status: any;

  constructor(private router: Router,
              private dialogRef: MatDialogRef<IncompleteRegistrationComponent>,
              @Inject(MAT_DIALOG_DATA) private data,
              private userService: UserService,
              private verifyEmailService: VerifyEmailService,
              private alertDialog: AlertDialogService) {
  }

  ngOnInit() {
    this.email = this.data && this.data.email;
  }

  // async incompleteRegistration() {
  //   await this.userService.incompleteRegistration(this.email);
  //   this.closeDialog();
  //   this.router.navigate(['/']);
  // }

  async sendEmailNotification() {
    this.closeDialog();
    if (this.data && this.data.email) {
      const res: any = await this.verifyEmailService.sendEmailVerification(this.data.email);
      this.status = res.status;
      if (res && res.status === 'success') {
      this.alertDialog.alert('The email was sent.', '', '325px', 'Success');
      } else if (res && res.status === 'info' && res.message === 'Email already verified.') {
        this.alertDialog.alert('Email already verified.', '', '325px', 'Email alert');
      }
    }
  }

  closeDialog() {
    this.dialogRef.close(null);
  }

}
