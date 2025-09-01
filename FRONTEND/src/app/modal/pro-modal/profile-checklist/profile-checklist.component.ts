import { Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: "app-profile-checklist",
  templateUrl: "./profile-checklist.component.html",
  styleUrls: ["./profile-checklist.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class ProfileChecklistComponent implements OnInit {
  constructor(private dialogRef: MatDialogRef<ProfileChecklistComponent>) {}

  ngOnInit() {}

  closeDialog() {
    this.dialogRef.close();
  }
}
