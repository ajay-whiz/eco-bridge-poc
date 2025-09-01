import {Component, OnInit, Inject, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {UserService} from '../../_services/user/user.service';
import {AlertDialogService} from '../../modal/alert/alert-dialog.service';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  standalone:false
})
export class ForgotPasswordComponent implements OnInit {

  public forgotPasswordForm: UntypedFormGroup;
  public submitted: any;
  public pros_login : boolean = false;
  trackFormChanges: any = { "email": false }

  constructor(public router: Router,
              private formBuilder: UntypedFormBuilder,
              private userService: UserService,
              private alertDialog: AlertDialogService,
              @Inject(PLATFORM_ID) private platformId: Object) {

  }

  ngOnInit() {
    this.forgotPasswordForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.pattern("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$")]],
    });
    // pro sign p at pro portal by nishant on 11/8/2022.EWO-2567
    if(isPlatformBrowser(this.platformId) && window.location.href.includes('/pro')){
      this.pros_login = true
    }else{
      this.pros_login = false
    }
    this.onChanges()
  }

  async onSubmit() {
    if (!this.submitted) {
      this.submitted = true;

    }

    // stop here if form is invalid
    if (this.forgotPasswordForm.invalid) {
      return;
    }
    try {
      const res: any = await this.userService.forgotPassword(this.forgotPasswordForm.getRawValue().email);
      if (res && res.status === 'success') {
        // this.alertDialog.alert(res.message);
        this.alertDialog.alert("If your email address is in our database, you will receive an email from us to help you reset your password. <br /> <br /> Please click on the link in the email and follow the steps there.","","500px", "Password Reset - Next Steps");
      }
    } catch (e) {
      if (e && e.error && e.error.message) {
        // this.alertDialog.alert(e.error.message);
        this.alertDialog.alert("If your email address is in our database, you will receive an email from us to help you reset your password. <br /> <br /> Please click on the link in the email and follow the steps there.","","500px", "Password Reset - Next Steps");
      }
    }
  }

  get f() {
    return this.forgotPasswordForm.controls;
  }

  onChanges(): void {
    this.forgotPasswordForm.valueChanges.subscribe(val => {
      this.trackFormChanges.email = val.email.length > 0 ? true : false;
    });
  }
}
