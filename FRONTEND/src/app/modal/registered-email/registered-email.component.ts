import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {Router} from '@angular/router';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import { RouterModule } from '@angular/router';

@Component({
selector: 'app-registered-email',
  templateUrl: './registered-email.component.html',
  styleUrls: ['./registered-email.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule,RouterModule]
})
export class RegisteredEmailComponent implements OnInit {

  public email: any;

  constructor(private router: Router,
              private dialogRef: MatDialogRef<RegisteredEmailComponent>,
              @Inject(MAT_DIALOG_DATA) private data) {
  }

  ngOnInit() {
    this.email = this.data && this.data.email;
  }


  closeDialog() {
    this.dialogRef.close(null);
  }

}
