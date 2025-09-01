import {Component, Inject, OnInit} from '@angular/core';
import {DomSanitizer} from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {AlertComponent} from '../alert/alert.component';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-third-party-cookies',
  templateUrl: './third-party-cookies.component.html',
  styleUrls: ['./third-party-cookies.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class ThirdPartyCookiesComponent implements OnInit {

  constructor(public sanitizer: DomSanitizer,
              private dialogRef: MatDialogRef<AlertComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {
  }

  closeDialog() {
    this.dialogRef.close();
  }

  acceptAllCookies() {
    // Trigger ngcookie "allow" button click
    const allowBtn = document.querySelector('.cc-allow') as HTMLElement;
    if (allowBtn) {
      allowBtn.click();
    }
    // Close this popup
    this.closeDialog();
  }
}
