import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'review-confirmation',
  templateUrl: './review-confirmation.component.html',
  styleUrls: ['./review-confirmation.component.scss'],
  standalone:false
})
export class ReviewConfirmationComponent {

  constructor( private dialogRef: MatDialogRef<ReviewConfirmationComponent>,
    @Inject(MAT_DIALOG_DATA) public data){}

  nextEvent() {
    this.dialogRef.close({
      event: "Next"
    });
  }

  closeEvent() {
    this.dialogRef.close({ event: "Cancel" });
  }
}
