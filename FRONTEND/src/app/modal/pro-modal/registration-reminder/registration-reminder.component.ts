import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ConfirmEmailComponent } from '../../confirm-email/confirm-email.component';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-registration-reminder',
  templateUrl: './registration-reminder.component.html',
  styleUrls: ['./registration-reminder.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class RegistrationReminderComponent implements OnInit {

  constructor( private router: Router,private dialogRef: MatDialogRef<ConfirmEmailComponent>) { }

  ngOnInit() {
  }

  resumeRegistration() {
    this.router.navigate(['/pro/resume-registration']);
    this.closeDialog();
  }


  closeDialog() {
    this.dialogRef.close(true);
  }

  closeModal(){
    // this.closeDialog();
    this.dialogRef.close(false);
  }

}
