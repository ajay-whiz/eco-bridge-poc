import {Component, Inject, OnInit} from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-create-media-book',
  templateUrl: './pause-registration.component.html',
  styleUrls: ['./pause-registration.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class PauseRegistrationComponent implements OnInit {
  
  constructor(
    private dialogRef: MatDialogRef<PauseRegistrationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,) {

  }

  ngOnInit() {
  }

  public closeModal(type:boolean) {
    this.dialogRef.close(type);
  }

}
