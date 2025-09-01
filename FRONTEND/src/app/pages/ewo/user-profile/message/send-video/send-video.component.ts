import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-send-video',
  templateUrl: './send-video.component.html',
  styleUrls: ['./send-video.component.scss'],
  standalone: false,
})
export class SendVideoComponent implements OnInit {

  videoURL: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data,
    private dialogRef: MatDialogRef<SendVideoComponent>,

  ) { }

  ngOnInit() {
  }

  closeEvent() {
    this.dialogRef.close({ event: "Cancel" });
  }

  submit(){
    this.dialogRef.close({
      event: 'Submit',
      data: this.videoURL
    })
  }

}
