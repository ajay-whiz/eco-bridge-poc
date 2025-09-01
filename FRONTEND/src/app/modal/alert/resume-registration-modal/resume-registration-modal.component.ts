import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { DuplicateBusinessComponent } from '../../pro-modal/duplicate-business-name/duplicate-business-name.component';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
selector: 'app-resume-registration-modal',
  templateUrl: './resume-registration-modal.component.html',
  styleUrls: ['./resume-registration-modal.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule,RouterModule]
})
export class ResumeRegistrationModalComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<DuplicateBusinessComponent>) { }

  ngOnInit() {
  }

  closeDialog() {
    this.dialogRef.close();
  }

}
