import {Injectable} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import {RegisteredEmailComponent} from './registered-email.component';

@Injectable({
  providedIn: 'root'
})
export class RegisteredEmailDialogService {

  constructor(public dialog: MatDialog) {
  }

  public openModal(data?: any) {
    const isAnyDialogOpen: any = document.getElementsByClassName('registered-email').length;
    if (!isAnyDialogOpen) {
      this.dialog.open(RegisteredEmailComponent, {
        disableClose: true,
        height: '',
        width: '550px',
        panelClass: 'registered-email',
        data: data
      });
    }
  }
}
