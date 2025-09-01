import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import {DomSanitizer} from '@angular/platform-browser';
import {Router } from "@angular/router";
import {CommonModule} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class AlertComponent implements OnInit {

  constructor(public sanitizer: DomSanitizer,
              private dialogRef: MatDialogRef<AlertComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any,
              public router: Router) {
  }

  ngOnInit() {
    console.log('this.data', this.data);
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }
  upgradePros(flag: any){
    this.router.navigate(['growth/pro-pricing']);
    this.dialogRef.close(flag);
  }

}
