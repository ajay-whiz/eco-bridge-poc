import {Injectable} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import {IncompleteRegistrationComponent} from './incomplete-registration.component';

@Injectable({
  providedIn: 'root'
})
export class IncompleteRegistrationDialogService {

  constructor(public dialog: MatDialog) {
  }

  public openModal(data?: any) {
    const isAnyDialogOpen: any = document.getElementsByClassName('incomplete-registration').length;
    if (!isAnyDialogOpen) {
      this.dialog.open(IncompleteRegistrationComponent, {
        disableClose: true,
        height: '',
        width: '460px',
        panelClass: 'incomplete-registration',
        data
      });
    }
  }
}
