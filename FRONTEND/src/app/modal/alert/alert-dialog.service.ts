import { DuplicateBusinessComponent } from './../pro-modal/duplicate-business-name/duplicate-business-name.component';
import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { AlertComponent } from './alert.component';
import { PublishProfileComponent } from './publish-profile/publish-profile.component';
import { ResumeRegistrationModalComponent } from './resume-registration-modal/resume-registration-modal.component';
import { FlagMessageComponent } from './flag-message/flag-message.component';
import { EmailVerificationComponent } from '../pro-modal/email-verification/email-verification.component';
import { RegistrationReminderComponent } from '../pro-modal/registration-reminder/registration-reminder.component';
import { PauseRegistrationComponent } from '../pro-modal/pause-registration/pause-registration.component';
import { WriteAReviewComponent } from '../pro-modal/write-a-review/write-a-review.component';
import { MbAlertComponent } from './mb-alert/mb-alert.component';
import { RegistrationUserReminderComponent } from '../pro-modal/registrationuser-reminder/registrationuser-reminder.component';

@Injectable({
  providedIn: 'root'
})
export class AlertDialogService {
  private alertDialogRef: MatDialogRef<AlertComponent>;
  private publishProfileDialogRef: MatDialogRef<PublishProfileComponent>;
  private EmailVerificationDialogRef: MatDialogRef<EmailVerificationComponent>;
  private duplicateBusinessnameDialogRef: MatDialogRef<DuplicateBusinessComponent>;
  private resumeRegistrationModalDialogRef: MatDialogRef<ResumeRegistrationModalComponent>;
  private flagMessageModalDialogRef: MatDialogRef<FlagMessageComponent>;
  private RegistrationReminderDialogRef: MatDialogRef<RegistrationReminderComponent>;
  private PauseRegistrationDialogRef: MatDialogRef<PauseRegistrationComponent>;
  private writeAReviewDialogRef: MatDialogRef<WriteAReviewComponent>;
  private mbAlertRef: MatDialogRef<MbAlertComponent>;
  private RegistrationUserReminderDialogRef: MatDialogRef<RegistrationUserReminderComponent>;

  constructor(public dialog: MatDialog) {
  }

  public alert(message: any, height: any = null, width: any = '580px', heading?, heading2?, upgrade? , textAlign?, btnText = 'Close', textCenter?) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.alertDialogRef = this.dialog.open(AlertComponent, {
          height: height, width: width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: { message, heading, heading2, upgrade, textAlign, btnText,textCenter}
        });
        this.alertDialogRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  public alertCustom(message: any, height: any = '260px', width: any = '580px', heading?, heading2?) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.publishProfileDialogRef = this.dialog.open(PublishProfileComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: { message, heading, heading2 }
        });
        this.alertDialogRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  public openWriteAReview(data: any, height: any = 'auto', width: any = '840px') {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.writeAReviewDialogRef = this.dialog.open(WriteAReviewComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: data
        });
        this.writeAReviewDialogRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  public duplicateBusiness(message: any, height: any = 'auto', width: any = '765px', heading?, heading2?) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.duplicateBusinessnameDialogRef = this.dialog.open(DuplicateBusinessComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: { message, heading, heading2 }
        });
        this.duplicateBusinessnameDialogRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  public openRegistrationReminderModal(height: any = 'auto', width: any = '765px') {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.RegistrationReminderDialogRef = this.dialog.open(RegistrationReminderComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: {}
        });
        this.RegistrationReminderDialogRef.afterClosed()
          .subscribe((result) => {
            return resolve(result);
          }, (e) => reject(e));
      }
    });
  }

  public openEmailVerificationModal(data, height: any = 'auto', width: any = '360px') {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.EmailVerificationDialogRef = this.dialog.open(EmailVerificationComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: {data}
        });
        this.EmailVerificationDialogRef.afterClosed()
          .subscribe((res) => {
            return resolve(res);
          }, (e) => reject(e));
      }
    });
  }

  public pauseRegistration(height: any = 'auto', width: any = '400px') {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.PauseRegistrationDialogRef = this.dialog.open(PauseRegistrationComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
        });
        this.PauseRegistrationDialogRef.afterClosed()
          .subscribe((res) => {
            return resolve(res);
          }, (e) => reject(e));
      }
    });
  }

  public ResumeRegistrationModalComponent(message: any, height: any = '430px', width: any = '765px', heading?, heading2?) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.resumeRegistrationModalDialogRef = this.dialog.open(ResumeRegistrationModalComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: { message, heading, heading2 }
        });
        this.resumeRegistrationModalDialogRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  public FlagMessageComponent(height: any, width: any, data: any) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.flagMessageModalDialogRef = this.dialog.open(FlagMessageComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: data
        });
        this.flagMessageModalDialogRef.afterClosed()
          .subscribe((response) => {

            if (response && response.res.data) {

              if(data.status)
              this.alert('Content has been flagged for moderation.', '', '370px','Success')
              else
              this.alert('Content has been Unflagged.', '', '370px','Success')
              return resolve(response.type);
            } else if (response.res.status == 400) {
              this.alert('You have already flagged this post.', '', '370px', 'Error')
              return resolve(response.type);
            }
            else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  
  public mbAlert(message: any, height: any = null, width: any = '580px', heading?) {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.mbAlertRef = this.dialog.open(MbAlertComponent, {
          height: height, width: width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: { message, heading}
        });
        this.mbAlertRef.afterClosed()
          .subscribe((res) => {
            if (res) {
              return resolve(res);
            } else {
              return reject({ status: 'error' });
            }
          }, (e) => reject(e));
      }
    });
  }

  public openRegistrationUserReminderModal(currentUser: any, height: any = 'auto', width: any = '765px') {
    return new Promise((resolve, reject) => {
      if (!document.getElementsByClassName('alert-dialog').length) {
        this.RegistrationUserReminderDialogRef = this.dialog.open(RegistrationUserReminderComponent, {
          height, width,
          disableClose: true,
          panelClass: 'alert-dialog',
          data: { currentUser }
        });
        this.RegistrationUserReminderDialogRef.afterClosed()
          .subscribe((result) => {
            return resolve(result);
          }, (e) => reject(e));
      }
    });
  }

}
