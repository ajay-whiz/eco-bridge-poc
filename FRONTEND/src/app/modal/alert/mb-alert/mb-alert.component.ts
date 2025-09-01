import { Component,Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {DomSanitizer} from '@angular/platform-browser';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-mb-alert',
  templateUrl: './mb-alert.component.html',
  styleUrls: ['./mb-alert.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class MbAlertComponent implements OnInit {

  constructor(
    public sanitizer: DomSanitizer,
    private dialogRef: MatDialogRef<MbAlertComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
  ) { }

  ngOnInit() {
  }
  
  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }
}
