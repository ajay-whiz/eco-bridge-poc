import { ProUserService } from './../../_services/pro-user/pro-user.service';
import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';
// import {AuthService as SocialAuth, FacebookLoginProvider} from 'angularx-social-login';
import * as op from 'object-path';

import { AuthService } from '../../_services/auth/auth.service';
import { environment } from '../../../environments/environment';
import { GoogleOAuthService } from '../../_services/google-oauth/google-oauth.service';
import { AlertDialogService } from '../../modal/alert/alert-dialog.service';
import { COOKIES_EXPIRED_WITHOUT_REMENBER, COOKIES_EXPIRED_WITH_REMENBER, PRO_USER_ROLES } from '../../constant';
import { UniversalStorageService } from '../../_services/universal-storage-service/universal-storage.service';
// import { ChatService } from '../../_services/chat/chat.service';
import {BsModalRef} from 'ngx-bootstrap/modal';

@Component({
  selector: "app-login",
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.scss"],
  standalone:false
})

export class LoginComponent implements OnInit {
  public loginForm: UntypedFormGroup;
  public loading = false;
  public currentUser: any;
  public submitted = false;
  public showErrorMessage = false;
  public returnUrl: any;
  public isAutologin: any;
  public WP_LINK: any = environment.WP_LINK;
  public pros_login: boolean = false;
  curreParams: any;

  constructor(private formBuilder: UntypedFormBuilder,
    public router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
    private spinner: NgxSpinnerService,
    // private sAuth: SocialAuth,
    private authService: AuthService,
    public googleOAuth: GoogleOAuthService,
    // private chatService: ChatService,
    private alertDialog: AlertDialogService,
    private proUserService: ProUserService,
    private cookieService: UniversalStorageService,
    public bsModalRef: BsModalRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.route.queryParams.subscribe((params) => {
      this.returnUrl = params["returnUrl"];
      // console.log('this.returnUrl-----22-------'+this.returnUrl)
    });
    this.curreParams = this.route.snapshot.params['fromWhere'];
    
  }

  ngOnInit() {
    // pro sign p at pro portal by nishant on 11/8/2022.EWO-2567
    if (isPlatformBrowser(this.platformId) && window.location.href.includes('/pro')) {
      this.pros_login = true
    } else {
      this.pros_login = false
    }
    this.loginForm = this.formBuilder.group({
      email: ["", [Validators.required]],
      password: ["", [Validators.required]],
      remember_me: [false]
    });
    setTimeout(() => {
      const autologin = this.cookieService.getItem("autologin");
      this.isAutologin = null
      if (autologin == "autologin") {
        this.isAutologin = "autologin"
        this.autoLogin()
      }
    }, 1000);
    // if (!this.authService.getToken() && this.authService.isTokenExpired())
    //   this.autoLogin()
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.loginForm.controls;
  }

  public async onSubmit() {
    if (!this.submitted) {
      this.submitted = true;
    }
    // stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }
    await this.login(this.loginForm.getRawValue());
  }

  public async loginWithGoogle() {
    try {
      await this.login(await this.googleOAuth.signIn());
    } catch (e) {
      //  // console.error("LoginComponent -> loginWithGoogle ::: ", e);
    }
  }

  public async loginWithFacebook() {
    try {
      // const res: any = await this.sAuth.signIn(FacebookLoginProvider.PROVIDER_ID);
      const obj: any = {};
      // obj.id = res && res.id ? res.id : '';
      // obj.social_type = 'facebook';
      // obj.email = res && res.email ? res.email : '';
      // obj.access_token = res && res.authToken ? res.authToken : '';
      await this.login(obj);
    } catch (e) {
      // console.error("LoginComponent -> loginWithGoogle ::: ", e);
    }
  }

  private async login(payload, auto = null) {
    try {
      console.log('1111111')
      localStorage.setItem('autoLoginInProgress', 'true')
      this.loading = true;
       
      if(!auto)
      { 
        this.spinner.show();
      }
      else
      {
          this.openModal();
           
      }
      if (
        payload.social_type === "google" ||
        payload.social_type === "facebook"
      ) {
        this.currentUser = await this.authService.socialLogin(payload);
      } else {
        // console.log('userCredentials---------2-------' + JSON.stringify(payload, null, 4))
        this.currentUser = await this.authService.login(payload);
      }
      console.log('this.currentUser', this.currentUser)
      // this.submitted = false;
      // this.loading = false;
      // this.spinner.hide();

      //  // console.log('sdds--------23-----'+this.returnUrl)
      // this.cookieService.setItem('returnUrl', this.returnUrl)
      // alert(this.returnUrl)
      // return false

      // console.log('this.returnUrl------------'+this.returnUrl)
      
          const currentUser: any = op.get(this.currentUser, "user");
          const role: any = op.get(currentUser, "role");
          localStorage.setItem("role", role);

          if (!auto) {
            let cookiePayload: any = payload
            cookiePayload.userType = currentUser.role
            cookiePayload._id = currentUser._id
            // console.log('userCredentials---------2-------' + JSON.stringify(cookiePayload, null, 4))
            if (payload.remember_me) {
              const expiredDate = new Date();
              expiredDate.setDate(expiredDate.getDate() + COOKIES_EXPIRED_WITH_REMENBER);
              // expiredDate.setMinutes(expiredDate.getMinutes() + 10);
              // console.log("inside intewewwrcept-------------0234-----------------" + JSON.stringify(expiredDate));
              console.log(expiredDate , 'expiredDate 177')
              this.cookieService.setItem('expiry', JSON.stringify(expiredDate), {expires: expiredDate});
              this.cookieService.setItem("userCred", JSON.stringify(payload), {expires: expiredDate});
            } else {
              // this.cookieService.setItem("userCred", JSON.stringify({
              //   "email": "cugnovarza@vusra.xxx",
              //   "password": "Brijesh@98374",
              //   "remember_me": false,
              //   "userType": "user_basic",
              //   "_id": "63242ee2047bc31959804ca6"
              // }));
              const expiredDate = new Date();
              // console.log("inside intewewwrcept-------------2211-----------------" + expiredDate);
              expiredDate.setDate(expiredDate.getDate() + COOKIES_EXPIRED_WITHOUT_REMENBER);
              // expiredDate.setMinutes(expiredDate.getMinutes() + 10);
              // console.log("inside intewewwrcept-------------0234-----------------" + JSON.stringify(expiredDate));
              console.log(expiredDate , 'expiredDate 193')
              this.cookieService.setItem('expiry', JSON.stringify(expiredDate), {expires: expiredDate});
              this.cookieService.setItem("userCred", JSON.stringify(payload), {expires: expiredDate});
            }
          }
          if (PRO_USER_ROLES.indexOf(role) > -1) {
            this.proUserService.getProUser(currentUser._id).then(res => {
              if (res) {
                this.submitted = false;
                this.loading = false;
                this.spinner.hide();
                this.closeModal();
                localStorage.setItem('autoLoginInProgress', 'false')
              }
              localStorage.setItem("currentUser", JSON.stringify(res));
              // pro registration is complete or not issue resolve by nishant on 16/11/2022.EWO-2567-NK
              const data = op.get(res, "data")
              const is_complete = data.business ? data.business.is_complete : data.business
              if(is_complete) {this.router.navigate(["/pro/account"])}
              else {
                if(this.curreParams === 'continue_reg'){
                  this.router.navigate(['/pro/resume-registration']);
                }else {
                  const openRegistrationReminderModalRef = this.alertDialog.openRegistrationReminderModal('','400px');
                  openRegistrationReminderModalRef.then((res: any) => {
                    if(!res){
                      this.authService.logout();
                    }
                  })
                }
              }
            });
          } else {
            this.submitted = false;
            this.loading = false;
            this.spinner.hide();
            this.closeModal();

            // pro registration is complete or not issue resolve by nishant on 16/11/2022.EWO-2567-NK
             const is_complete = currentUser.is_complete ? currentUser.is_complete : false
            if(!is_complete) {
              if(this.curreParams === 'continue_reg'){
                this.router.navigate([`/user/${currentUser.username}/edit-profile`]);
              } else {
                const openRegistrationReminderModalRef = this.alertDialog.openRegistrationUserReminderModal(currentUser, '', '400px');
                openRegistrationReminderModalRef.then((res: any) => {
                  if(!res){
                    this.authService.logout();
                  }
                })
              }
            }

            // Always redirect to home page after login
            this.router.navigate(['/']);
            localStorage.setItem('autoLoginInProgress', 'false')
          }
         


      // this.chatService.getLoggedInUserChatList(this.currentUser.user._id)
    } catch (e) {
      this.submitted = false;
      this.loading = false;
      this.spinner.hide();
      this.cookieService.removeItem("expiry");
      this.cookieService.removeItem("userCred");
      localStorage.setItem('autoLoginInProgress', 'false')
      if (!payload.social_type) {
        this.showErrorMessage = true;
        this.loginForm.reset();
      } else if (payload.social_type === "google") {
        if (e && e.error && e.error.message === "Invalid user details") {
          this.alertDialog.alert(
            'Couldn\'t find your EWO account. Please "Create a new account".',
            "",
            "320px",
            'Login alert'
          );
        }
      }
    }
  }

  async autoLogin() {
    console.log('autoLogin')
    if (this.isAutologin == "autologin") {
      // console.log('*********************** AUTO LOGIN ***********************')
      const userCredentials = this.cookieService.getItem("userCred");
      const userCredentialsExpiry = this.cookieService.getItem("expiry");
      // console.log('userCredentials----------------' + JSON.stringify(userCredentials))
      const today = new Date()
      const userData = JSON.parse(userCredentials)
      const userCredentialExpiry = JSON.parse(userCredentialsExpiry)
      const dateTemp = new Date(userCredentialExpiry)
      let timeDifference = dateTemp.getTime() - today.getTime()
      let daysDifference = timeDifference / (1000 * 60 * 60 * 24)
      console.log('ssds--------99---------------------' + this.getMinDiff(today, dateTemp))
      // 👇️ (45 minutes - 30 minutes = 15 minutes)
      // alert('scdfddfdsf------------------'+this.getMinDiff(
      //     new Date(2022, 11, 29, 14, 30, 0),
      //     new Date(2022, 1, 24, 9, 45, 0)),
      // );

      this.returnUrl = this.cookieService.getItem("returnUrl");
        console.log('this.returnUrl------------------  '+this.returnUrl)
        // Test logics
      // const minutesDifference = this.getMinDiff(today, dateTemp)
      // console.log('minutesDifference------------------  '+minutesDifference)
      const time = today.getMinutes() - dateTemp.getMinutes()
      console.log('Time difference in login --------------------------' + time)
      
      if (userData.remember_me) {
        if (time <= 10) {
          await this.login(userData, 'auto')
        }
      } else {
        if (time <= 5) {
          await this.login(userData, 'auto')
        }
      }

      // Actual logics
      // if (userData.remember_me) {
      //   if (daysDifference <= 30) {
      //     await this.login(userData, 'auto')
      //   }
      // } else {
      //   if (daysDifference <= 7) {
      //     await this.login(userData, 'auto')
      //   }
      // }
    }
  }

  getMinDiff(startDate, endDate) {
    console.log('ssds--------22---------------------' + startDate)
    console.log('ssds--------99---------------------' + endDate)

    const msInMinute = 60 * 1000;
    return Math.round(
      Math.abs(endDate.getTime() - startDate.getTime()) / msInMinute
    );
  }

  isModalOpen = false;

  openModal() {
    this.isModalOpen = true;
    return true;
  }

  closeModal() {
    this.isModalOpen = false;
    return true;
  } 

  //Password show hide
  password: string = '';
	passwordFieldType: string = 'password';

	togglePasswordVisibility(): void {
		this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
	}
}
   