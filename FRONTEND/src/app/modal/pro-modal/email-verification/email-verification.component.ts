import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BsModalRef } from 'ngx-bootstrap/modal';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
selector: 'app-create-media-book',
  templateUrl: './email-verification.component.html',
  styleUrls: ['./email-verification.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule,RouterModule]
})
export class EmailVerificationComponent implements OnInit {
  public title: string;
  public role: string;
  // public data: any[] = [];


  constructor(private dialogRef: MatDialogRef<EmailVerificationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  ngOnInit() {
  }

  closeDialog() {
    this.dialogRef.close();
  }

  closeModal() {
    this.closeDialog();
  }
}
