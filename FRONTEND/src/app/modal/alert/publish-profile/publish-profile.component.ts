import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {DomSanitizer} from '@angular/platform-browser';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-publish-profile',
  templateUrl: './publish-profile.component.html',
  styleUrls: ['./publish-profile.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class PublishProfileComponent implements OnInit {

  constructor(public sanitizer: DomSanitizer,
              private dialogRef: MatDialogRef<PublishProfileComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }

}
