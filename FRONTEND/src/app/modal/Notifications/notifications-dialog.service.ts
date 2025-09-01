import {Injectable} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {NotificationsComponent} from './notifications.component';

@Injectable()
export class NotificationsDialogService {
  private notificationsDialogRef: MatDialogRef<NotificationsComponent>;

  constructor(public dialog: MatDialog) {
  }

  public Notifications(message: any, height: any = null, width: any = '580px', heading?, heading2?) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('notifications-dialog').length) {
        this.notificationsDialogRef = this.dialog.open(NotificationsComponent, {
          height, width,
          disableClose: true,
          panelClass: 'notifications-dialog',
          data: {message, heading, heading2}
        });
        this.notificationsDialogRef.afterClosed()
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
