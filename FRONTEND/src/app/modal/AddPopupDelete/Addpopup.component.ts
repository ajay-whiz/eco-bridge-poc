import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-AddPopupDelete',
  templateUrl: './Addpopup.component.html',
  styleUrls: ['./Addpopup.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class AddpopupComponent implements OnInit {

  constructor( private dialogRef: MatDialogRef<AddpopupComponent>, public dialog: MatDialog ,
              @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }
 confirm(title: any, message: any) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('delete-dialog').length) {
        this.dialogRef = this.dialog.open(AddpopupComponent, {
          disableClose: true,
          height: '',
          width: '385px',
          panelClass: 'confirm-dialog',
          data: {title, message}
        });
        console.log(message);
        this.dialogRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({status: 'error'});
            }
          }, (e) => reject(e));
      }
    });
  }
}
