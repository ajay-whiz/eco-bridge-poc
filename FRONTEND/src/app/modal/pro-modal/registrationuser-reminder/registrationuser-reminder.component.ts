import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-registrationuser-reminder',
  templateUrl: './registrationuser-reminder.component.html',
  styleUrls: ['./registrationuser-reminder.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class RegistrationUserReminderComponent implements OnInit {
  public currentUser: any;

  constructor(
    private router: Router,
    private dialogRef: MatDialogRef<RegistrationUserReminderComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.currentUser = data.currentUser;
  }

  ngOnInit() {
  }

  resumeRegistration() {
    this.router.navigate([`/user/${this.currentUser.username}/edit-profile`]);
    this.closeDialog();
  }

  closeDialog() {
    this.dialogRef.close(true);
  }

  closeModal() {
    this.dialogRef.close(false);
  }
}
