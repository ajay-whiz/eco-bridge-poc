import { SignUpPopupTimerService } from './../../_services/sign-up-popup-timer/sign-up-popup-timer.service';
import {Injectable} from '@angular/core';
import {Router} from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import {AuthService} from '../../_services/auth/auth.service';
import {SignUpPopupComponent} from './sign-up-popup.component';

@Injectable({
  providedIn: 'root'
})
export class SignUpDialogService {

  public signUpPopupRef: MatDialogRef<SignUpPopupComponent>;
  constructor(public dialog: MatDialog,
              public _router: Router,
              private _auth: AuthService,
              private supTimerService: SignUpPopupTimerService) {
  }

  public openModal(isOpen?: any, registerModelisShow: boolean = false) {
    const isAnyDialogOpen: any = document.getElementsByClassName('mat-mdc-dialog-container').length;
    
    if (!isAnyDialogOpen && !this._auth.getToken() && !this._router.url.includes('growth') && !this._router.url.includes('signin')
      && !this._router.url.includes('password') && !this._router.url.includes('pro') && !this._router.url.includes('sign-up') && !registerModelisShow) {
      this.signUpPopupRef = this.dialog.open(SignUpPopupComponent, {panelClass: 'sign-up-dialog', maxWidth: '100vw', maxHeight: '100vh'});
      this.signUpPopupRef.afterClosed().subscribe((res) => {
        this.supTimerService.stopTimer();
        this.supTimerService.startTimer(1000 * 60, 1000 * 60);
      })
      this.closeModel();
    } else if (isOpen && !isAnyDialogOpen && !this._router.url.includes('sign-up')) {
      this.signUpPopupRef = this.dialog.open(SignUpPopupComponent, {panelClass: 'sign-up-dialog', maxWidth: '100vw', maxHeight: '100vh'});
      this.signUpPopupRef.afterClosed().subscribe((res) => {
        this.supTimerService.stopTimer();
        this.supTimerService.startTimer(1000 * 60, 1000 * 60);
      })
      this.closeModel();
    }
  }
  
  public closeModel() {
    return this.signUpPopupRef.afterClosed();
  }
}
