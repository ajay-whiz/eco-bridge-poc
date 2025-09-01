import { Component, OnDestroy, OnInit } from "@angular/core";
import { UntypedFormBuilder, UntypedFormGroup } from "@angular/forms";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";

import { AlertDialogService } from "../../../../modal/alert/alert-dialog.service";
import { GoogleOAuthService } from "../../../../_services/google-oauth/google-oauth.service";
import { EmailsValidator } from "../../../../constant";
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import * as _ from "lodash";
import { SampleEmailComponent } from "../../../../modal/pro-modal/sample-email/sample-email.component";
import { takeUntil } from "rxjs/operators";
@Component({
  selector: "app-ratings-and-reviews",
  templateUrl: "./ratings-and-reviews.component.html",
  styleUrls: ["./ratings-and-reviews.component.scss"],
  standalone:false
})
export class RatingsAndReviewsComponent implements OnInit, OnDestroy {
  public requestReviewsForm: UntypedFormGroup;
  public proUser: any;
  public destroy$: any = new Subject<any>();
  public submitted: any = false;
  public showtooltip: any = false;
  public msg: any = "";
  public formSaved: boolean = false;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private proUserService: ProUserService,
    private alertDialog: AlertDialogService,
    private googleOAuth: GoogleOAuthService,

    private store: Store<any>,

    public dialog: MatDialog
  ) {
    // this.msg += "Dear client,\n\n";
    this.msg +=
      "We rely on your referrals to improve our online reputation and grow our business. \n\n";
    this.msg +=
      "We would sincerely appreciate it if you could write a brief review of our services at ewo360.com, ";
    this.msg += "an online marketplace dedicated to wellness. ";
    this.msg += "Our sincere thanks for your assistance.";
  }

  ngOnInit() {
    this.createRequestReviews();
    this.getProUser();
  }




  get f() {
    return this.requestReviewsForm.controls;
  }

  trimWhiteSpace(str: any) {
    this.requestReviewsForm.patchValue({ emails: str.replace(/\s+/g, " ") });
  }

  createRequestReviews() {
    this.requestReviewsForm = this.formBuilder.group({
      emails: ["", [EmailsValidator.emailsValidator]],
      message: [this.msg, []],
      btnName: "Send",
      tagline: ''
    });
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
          console.log("pro user ",this.proUser)
        }
      });
  }

  updateForm(data?) {
    this.formSaved = false;
    const emails: any = data && data.emails ? data.emails : "";
    const message: any = this.msg;
    this.requestReviewsForm.patchValue({ emails, message });
    this.requestReviewsForm.markAsPristine();
  }

  async getMails() {
    this.samplemail();
    const emails: any = await this.googleOAuth.fetchMails();
    this.requestReviewsForm.patchValue({ emails: "" });
    this.requestReviewsForm.patchValue({ emails });
  }

  samplemail() {
    let businessName = this.proUser.business.name.name;
    let message = this.requestReviewsForm.controls['message'].value;

    let profile_image = this.proUser.picture_url;
    const dialogRef = this.dialog.open(SampleEmailComponent, {
      height: "",
      width: "890px",
      data: {
        businessName: businessName,
        profile_image: profile_image,
        message: message,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log("The dialog was closed");
      // this.animal = result;
    });
  }

  async saveRR() {
    const payload: any = await this.onRRSubmit();
    this.formSaved = false;
    if (payload) {
      this.sendReviewsRequests(payload);
    }
  }

  async onRRSubmit() {
   const inValidEmails = this.removeValidemails(this.requestReviewsForm.controls['emails'].value).toString();
    if (!this.submitted) {
      this.submitted = true;
    }
    this.requestReviewsForm.patchValue({ tagline: this.proUser.business.tagline });
    // stop here if form is invalid
    if (this.requestReviewsForm.invalid) {
      await this.alertDialog.alert(
        "The following are not valid email addresses. Please check them and re-enter correctly: " +
        inValidEmails, '', '420px','Email address Alert'
      );
      return;
    }
    return this.requestReviewsForm.getRawValue();
  }

  removeValidemails(data){
    const emails = data.split(',');
    const inValidEmails = emails.filter( email => {
      if (!(email.trim().match(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,6}$/))) {
        return email;
      }
    })
    return inValidEmails;
  }

  async sendReviewsRequests(data) {
    try {
      this.requestReviewsForm.markAsPristine();

      this.requestReviewsForm.patchValue({btnName: 'Sending'});
      const res: any = await this.proUserService.sendReviewsRequests(this.proUser._id, data);
      this.requestReviewsForm.patchValue({btnName: 'Sent'});
      if (res && res.status === 'success') {
        await this.alertDialog.alert('Your requests have been sent. Reviews are verified before being publicly posted. You will be alerted when a new review is posted.', '', '465px', 'Email(s) sent');
        this.updateForm(res.data);
      }
    } catch (e) {
      this.requestReviewsForm.patchValue({ btnName: "Not Sent" });
      console.log("RatingsAndReviewsComponent -> sendReviewsRequests", e);
    }
  }

  resetBtnName() {
    this.formSaved = true
    this.requestReviewsForm.patchValue({ btnName: "Send" });
  }

  showTooltip() {
    this.showtooltip = !this.showtooltip;
    if (this.showtooltip == true) {
      setTimeout(() => {
        this.showtooltip = false;
      },10000);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
