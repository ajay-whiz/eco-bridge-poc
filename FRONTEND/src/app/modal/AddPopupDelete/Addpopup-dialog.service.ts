import {Injectable} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {AddpopupComponent} from './Addpopup.component';

@Injectable()
export class AddpopupDialogService {

  private deleteDialogRef: MatDialogRef<AddpopupComponent>;

  constructor(public dialog: MatDialog) {
  }

  public async delete(message: any) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('delete-dialog').length) {
        this.deleteDialogRef = this.dialog.open(AddpopupComponent, {
          disableClose: true,
          height: '',
          width: '385px',
          panelClass: 'delete-dialog',
          data: {message}
        });

        this.deleteDialogRef.afterClosed()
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
  public async confirm(title: any, message: any) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('delete-dialog').length) {
        this.deleteDialogRef = this.dialog.open(AddpopupComponent, {
          disableClose: true,
          height: '',
          width: '385px',
          panelClass: 'confirm-dialog',
          data: {title, message}
        });
        console.log(message);
        this.deleteDialogRef.afterClosed()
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
// AddpopupDialogModule