import { Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { Store } from '@ngrx/store';
import { takeUntil } from 'rxjs/operators';
import { Observable, of, Subject, Subscriber } from 'rxjs';
import Stepper from 'bs-stepper';
import * as op from 'object-path';

import { AuthService } from '../../../_services/auth/auth.service';
import { ProUserService } from '../../../_services/pro-user/pro-user.service';
import { GetProUserAction } from '../../../store/actions/pro-actioin';
import { AppState } from '../../../app.state';
// import { DEFAULT_INTERRUPTSOURCES, Idle } from '@ng-idle/core';
import { WarningReminderService } from '../../../modal/pro-modal/warning-reminder/warning-reminder.service';
import { environment } from '../../../../environments/environment';
import { BasicRegistrationComponent } from '../pro-user-info/basic-registration/basic-registration.component';
import { AlertDialogService } from '../../../modal/alert/alert-dialog.service';
import { MatDialog } from '@angular/material/dialog';
import { InactivityAlertComponent } from '../../../modal/pro-modal/inactivity-alert/inactivity-alert.component';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-pro-sign-up',
  templateUrl: './pro-sign-up.component.html',
  styleUrls: ['./pro-sign-up.component.scss'],
  standalone:false
})
export class ProSignUpComponent implements OnInit, OnDestroy {

  stepper: Stepper | any;
  public stepIndex: any;
  public user_id: any;
  public proUser: any;
  public business: any;
  public destroy$: any = new Subject<any>();
  public showSpinner: boolean = false;
  public tokenDetails: any;
  countdown = null;


  constructor(
    // private idle: Idle,
    private readonly elementRef: ElementRef,
    private spinner: NgxSpinnerService,
    private store: Store<AppState>,
    public router: Router,
    private auth: AuthService,
    private proUserService: ProUserService,
    private alertDialog: AlertDialogService,
    private warningReminderService: WarningReminderService,
    private activatedRoute: ActivatedRoute,
    public dialog: MatDialog,
    @Inject(PLATFORM_ID) private platformId,
  ) {
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (params: any) => {
        this.tokenDetails = { token: params.verifyToken, email: params.email };
        // if (this.brForm) {
        //   this.updateLocationData();
        // }
      });
  }

  @ViewChild('trackRegistrationFormData') private trackRegistrationFormData: BasicRegistrationComponent

  async ngOnInit() {
    await this.verifyEmail();
    this.spinner.show();
    if (this.router.url.includes('sign-up')) {
      this.store.dispatch(new GetProUserAction(null));
    }

    this.startIdleTimer();
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const stepperEl = this.elementRef.nativeElement.querySelector('#pro-sign-up-stepper');
  
        stepperEl.addEventListener('show.bs-stepper', (event: any) => {
          this.stepIndex = event.detail.to;
          this.stepProgress(event.detail.to);
        });
        // temp comment
        // this.stepper = new Stepper(stepperEl, {
        //   linear: true,
        //   animation: true
        // });
        this.spinner.hide();
        this.getProUser();
      }, 1000)
    }
  }

  async next(data) {
    // data.is_paused = true;
    // if(data.email)
    // delete data['email'];
    if (isPlatformBrowser(this.platformId)) {
    console.log('kjkknknhuchdcdvcvdhchb-------3--------------'+JSON.stringify(data, null, 4))
    await this.updateProUser(data);
    this.stepper.next();
    const res: any = await this.auth.getProUser();
    if (data.is_complete && data.paused_step > 4) {
      const proUser: any = op.get(res, 'data');
      this.router.navigate([`/pro/user/${proUser.username}`]);
    }
    window.scrollTo(0, 0);
    }
  }

  async previous(data) {
    if (isPlatformBrowser(this.platformId)) {
    data.is_paused = true;
    await this.updateProUser(data);
    this.stepper.previous();
    await this.auth.getProUser();
    window.scrollTo(0, 0);
    }
  }

  async pause(data) { // Separate save and save & exit functionalities
    // if(data.isSave){
    //   delete data.isSave;
    //   await this.handelUserAction(data);
    // } else {
    const res: any = await this.alertDialog.pauseRegistration('', '470px');
    if (res) {
      await this.handelUserAction(data);
      this.showSpinner = true;
      await this.logout(true);
      this.showSpinner = false;
    }
    // }
  }

  async handelUserAction(data){
    data.is_paused = true;
    await this.updateProUser(data);
  }

  async logout(isPause?:boolean) {
    try {
      this.spinner.show();
      await this.auth.logout();
      this.spinner.hide();
      this.router.navigate([isPause ? '/' : '/signin']);
    } catch (e) {
      console.error('ProSignUpComponent -> Logout ::: ', e);
    }
  }

  stepProgress(stepIndex: any) {
    if (isPlatformBrowser(this.platformId)) {
    const stepsEl = this.elementRef.nativeElement.querySelector('#pro-sign-up-stepper')
      .querySelector('#pro-sign-up-stepper-header').querySelectorAll('.step');
    for (let intIndex = 0; intIndex < stepsEl.length; intIndex++) {
      stepsEl[intIndex].classList.remove('step-progress');
      const previousElementSibling: any = stepsEl[intIndex].previousElementSibling;
      if (previousElementSibling) {
        previousElementSibling.classList.remove('progress-line');
      }
      const nextElementSibling: any = stepsEl[intIndex].nextElementSibling;
      if (nextElementSibling) {
        nextElementSibling.classList.remove('success-line');
        nextElementSibling.classList.remove('progress-line');
      }
    }
    for (let intIndex = 0; intIndex < stepsEl.length; intIndex++) {
      if (stepIndex !== intIndex) {
        stepsEl[intIndex].classList.add('step-progress');
      }
      const previousElementSibling: any = stepsEl[intIndex].previousElementSibling;
      if (previousElementSibling) {
        previousElementSibling.classList.add('success-line');
      }
      const nextElementSibling: any = stepsEl[intIndex].nextElementSibling;
      if (nextElementSibling && stepIndex === intIndex) {
        nextElementSibling.classList.add('progress-line');
        break;
      }
    }
  }
  }

  async getProUser() {
    if (isPlatformBrowser(this.platformId)) {
    this.store.select('pro')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.proUser = op.get(res, 'proUser');
        this.user_id = op.get(res, 'proUser._id');
        this.business = op.get(res, 'proUser.business');
        if (op.get(this.business, 'is_paused')) {
          let paused_step: any = parseInt(op.get(this.business, 'paused_step'));
          if (paused_step < 1) {
            paused_step = 1;
          } else if (paused_step > 4) {
            paused_step = 4;
          }
          console.log( 'this.stepper' ,!!this.stepper, paused_step, this.stepper)
          if(this.stepper){
            this.stepper.to(paused_step);
          }
        }
      });
    }
  }

  async updateProUser(data) {
    const location: any = op.get(op.get(this.business, 'locations', []).find((o: any) => o.is_default), 'location');
    await this.proUserService.updateProUser(this.user_id, op.get(location, '_id'), data);
  }

  onSubmit() {
    return false;
  }

  startIdleTimer() {
    // temp comment
    // this.idle.setIdle(2.5 * 60);
    // this.idle.setTimeout(2.5 * 60);
    // this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);
    // this.idle.onTimeout
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe(() => {
    //     const is_complete: any = op.get(this.proUser, 'business.is_complete');
    //     this.idle.stop();
    //     this.idle.onTimeout.observers.length = 0;
    //     this.idle.onIdleStart.observers.length = 0;
    //     this.idle.onIdleEnd.observers.length = 0;
    //     this.auth.getformDataForAutoSave.next(true);
    //     this.dialog.open(InactivityAlertComponent).afterClosed().subscribe((res: any) => {
    //       if (res) {
    //         this.idle.stop();
    //         this.idle.onTimeout.observers.length = 0;
    //         this.idle.onIdleStart.observers.length = 0;
    //         this.idle.onIdleEnd.observers.length = 0;
    //         this.logout();
    //       } else {
    //         this.idle.stop();
    //         this.idle.onTimeout.observers.length = 0;
    //         this.idle.onIdleStart.observers.length = 0;
    //         this.idle.onIdleEnd.observers.length = 0;
    //         this.startIdleTimer();
    //         this.reset();
    //       }
    //     });
    //   });
    // // this.idle.onTimeoutWarning.subscribe(seconds => this.countdown = seconds);
    // // this.idle.stop();
    // this.reset();
  }

  async savePauseStateAndLogout() {
    await this.updateProUser({ is_paused: true });
    await this.auth.logout();
    window.location.href = `${environment.SITE_URL}/signin`;
  }

  reset() {
    // this.idle.watch();
  }

  // async canDeactivate(): Promise<boolean | Observable<boolean>> {
  //   if (this.trackRegistrationFormData.brForm.dirty) {
  //     const res: any = await this.unsavedProRegDataService.openModal();
  //     return res;
  //   } else {
  //     return true
  //   }
  // }

  async verifyEmail() {
    try {
      if (this.tokenDetails.token && this.tokenDetails.email) {
        this.spinner.show();
        await this.auth.verifyEmailToken(
          this.tokenDetails.token,
          this.tokenDetails.email.toLowerCase()
        );
        this.router.navigate(['pro/resume-registration']);
        this.spinner.hide();
        // window.location.href = `${environment.SITE_URL}/pro/resume-registration`;
      }
    } catch (e) {
      console.error("ProVerifyEmailComponent -> verifyEmail ::: ", e);
      this.spinner.hide();
      await this.auth.logout();
      await this.router.navigate(["/"]);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
    // this.idle.stop();
  }

}
