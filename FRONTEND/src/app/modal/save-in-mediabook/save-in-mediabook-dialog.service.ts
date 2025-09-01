import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SaveInMediabookComponent } from './save-in-mediabook.component';

@Injectable({
  providedIn: 'root'
})
export class SaveInMediabookDialogService {

  constructor(public dialog: MatDialog) { }

  openModal(data: any): MatDialogRef<SaveInMediabookComponent> {
    return this.dialog.open(SaveInMediabookComponent, {
      width: '450px',
      height: '',
      disableClose: true,
      panelClass: 'save-in-mb',
      data: {data}
    });
  }
}
