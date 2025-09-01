import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: "app-sample-email",
  templateUrl: "./sample-email.component.html",
  styleUrls: ["./sample-email.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class SampleEmailComponent implements OnInit {
  FullYear: number;
  constructor(
    public sanitizer: DomSanitizer,
    private dialogRef: MatDialogRef<SampleEmailComponent>,
    @Inject(MAT_DIALOG_DATA) public data
  ) {}

  ngOnInit() {
    this.generateTemplate();
    this.FullYear=new Date().getFullYear();
  }
  generateTemplate() {
    if (!this.data.heading) {
      this.data.heading = "Request for Reviews";
    }
    if (!this.data.businessName) {
      this.data.businessName = "";
    }
    if (!this.data.profile_image || this.data.profile_image.length<=0 ) {

      this.data.profile_image = "assets/img/avatar.jpg";
    }

  }



  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }
}
