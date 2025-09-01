import { Component, OnDestroy, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import {
  FormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from "@angular/forms";
import { takeUntil } from "rxjs/operators";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import * as op from "object-path";

import { ProReviewsService } from "../../../../_services/pro-reviews/pro-reviews.service";
import { NgxSpinnerService } from "ngx-spinner";
import { SpaceValidator } from "../../../../constant";
import { ActivatedRoute, Router } from "@angular/router";
import {AlertDialogService} from '../../../../modal/alert/alert-dialog.service';
import { MatDialog } from "@angular/material/dialog";
import { ReviewConfirmationComponent } from "../../pro-user-info/review-confirmation/review-confirmation.component";

@Component({
  selector: "app-pro-user-review-add-edit",
  templateUrl: "./pro-user-review-add-edit.component.html",
  styleUrls: ["./pro-user-review-add-edit.component.scss"],
  standalone:false
})
export class ProUserReviewAddEditComponent implements OnInit, OnDestroy {
  public username: string;
  public id: string;
  public title: string;
  public review: any;
  public writeAReviewForm: UntypedFormGroup;
  public data: any[] = [];
  public wrSubmitted: any;
  public reviews: any;
  public max: any = 5;
  public keywords: any[] = [
    {key: "RKEY0", text: "Meaningful communication"},
    {key: "RKEY1", text: "Care & compassion"},
    {key: "RKEY2", text: "Establishes trust"},
    {key: "RKEY3", text: "Punctual, minimal wait"},
    {key: "RKEY4", text: "Knowledgeable"},
    {key: "RKEY5", text: "Followup care, attention"},
    {key: "RKEY6", text: "Explains service options"},
    {key: "RKEY7", text: "Office and staff"},
    {key: "RKEY8", text: "Personal attention"},
    {key: "RKEY9", text: "General satisfaction"},
  ];
  public destroy$: any = new Subject<any>();
  public business: any;
  public location: any;
  public onClose: Subject<any> = new Subject<any>();
  public locationId: any;
  public reviewId: any;
  public ratingConfig = {
    spacing: 2,
    showOnlyFilled: false,
    fontSize: '16px'
  }

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private formBuilder: UntypedFormBuilder,
    private spinner: NgxSpinnerService,
    private store: Store<any>,
    private proReviewsService: ProReviewsService,
    private alertDialog: AlertDialogService,
    public dialog: MatDialog
  ) {
    this.activatedRoute.parent.params.subscribe((params: any) => {
      console.log("params", params);
      this.username = params.username;
      this.id = params.id;
    });
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.locationId = op.get(params, "locId");
      });
    this.activatedRoute.params.subscribe((params: any) => {
      this.reviewId = params.id
    })
    this.createForm();
    this.username = this.username ? this.username : this.router.url.split('/')[3]
  }

  async ngOnInit() {
    await this.getProUser();
    if (this.review) {
      this.updateForm();
    }
    if(this.reviewId){
      this.getReviewById();
    }
  }

  createForm() {
    this.writeAReviewForm = this.formBuilder.group({
      details: ["", [Validators.required, SpaceValidator.cannotContainSpace]],
      title: ["", [Validators.required, SpaceValidator.cannotContainSpace]],
      // keywords: new FormArray(this.keywords.map((o) => new FormControl(false))),
      keywords: new UntypedFormGroup({
        RKEY0: new UntypedFormControl(""),
        RKEY1: new UntypedFormControl(""),
        RKEY2: new UntypedFormControl(""),
        RKEY3: new UntypedFormControl(""),
        RKEY4: new UntypedFormControl(""),
        RKEY5: new UntypedFormControl(""),
        RKEY6: new UntypedFormControl(""),
        RKEY7: new UntypedFormControl(""),
        RKEY8: new UntypedFormControl(""),
        RKEY9: new UntypedFormControl("")
      }),
      commit: [""],
      consent: ["", [Validators.required,Validators.requiredTrue]]
    });
  }

  // get keywordsCtrl(): FormArray {
  //   return this.writeAReviewForm.get("keywords") as FormArray;
  // }

  get f() {
    return this.writeAReviewForm.controls;
  }

  get ratings() {
    return this.f['keywords']['controls'];
  }

  get starStyle() {
    return {
      opacity: this.ratingConfig.showOnlyFilled ? 0 : 1,
      visibility: this.ratingConfig.showOnlyFilled ? 'hidden' : ''
    }
  }

  getKeywords() {
    return this.writeAReviewForm.value.keywords
      .map((v, i) => {
        let o = new Object();
        o[this.keywords[i].key] = v ? v : 0;
        return o;
      })
      .filter((v) => v !== null);
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.business = op.get(res.proUser, "business");
          this.location = op.get(
            op.get(this.business, "locations", []).find((o: any) => {
              return this.locationId
                ? this.locationId === op.get(o, "location._id")
                : o.is_default;
            }),
            "location"
          );
        }
      });
  }

  private handelPopup(){
    const deleteDialogRef = this.dialog.open(ReviewConfirmationComponent, {
      disableClose: true,
      height: '',
      width: '385px',
      panelClass: 'delete-dialog',
    });

    deleteDialogRef.afterClosed()
      .subscribe((res) => {
        console.log('Close :>> ');
      })
  }
  private allKeysHaveValues(obj) {
    for (let key in obj) {
      if (!obj[key].value) {
        return false;
      }
    }
    return true;
  }

  async writeAReviewSubmit() {
    if (!this.wrSubmitted) {
      this.wrSubmitted = true;
    }
  
    if(!this.allKeysHaveValues(this.ratings)){
      this.handelPopup();
    }

    // stop here if form is invalid or rating not selected
    if (this.writeAReviewForm.invalid || !this.allKeysHaveValues(this.ratings)) {
      return;
    }
    const data = this.writeAReviewForm.getRawValue();
    data.business = op.get(this.business, "_id");
    data.location = op.get(this.location, "_id");
    console.log("Review Data:", data);
    this.spinner.show();
    if (this.review && this.review._id) {
      await this.proReviewsService.editReviews(this.review._id, data);
    } else if (this.reviewId){
      await this.proReviewsService.editReviews(this.reviewId, data);
    } else {
      await this.proReviewsService.addReviews(data);
    }
    this.spinner.hide();
    await this.alertDialog.alert('We appreciate your patience while we process your review. This typically takes several days.  We will email you when it is online.', '', '480px', 'Review submitted', null).then(() => {
      this.router.navigate(['/pro/user/'+ this.username]);

    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  updateForm() {
    const details: any =
      this.review && this.review.details ? this.review.details : "";
    const title: any =
      this.review && this.review.title ? this.review.title : "";
    const rate: any =
      this.review && this.review.ratings ? this.review.ratings : "";
    const keywords: any =
      this.review && this.review.keywords ? this.review.keywords : "";
    this.writeAReviewForm.patchValue({ details, title, rate, keywords });
  }

  clearRatings() {
    const keywords: any = this.keywords.reduce((a, o) => {
      a[o.key] = '';
      return a;
    }, {});
    this.writeAReviewForm.patchValue({keywords});
  }

  getReviewById(){
    this.proReviewsService.getReviewByID(this.reviewId).then((res: any) => {
      console.log(res, 'res')
      if(res?.data?.length == 1 ){
        this.updateReviewForm(res.data[0]);
      }
    }).catch((error: any) => {
      console.error(error)
    })
  }

  updateReviewForm(reviewData: any){
    console.log(reviewData.commit, 'reviewData.commit');
    console.log(reviewData, 'reviewData')
    this.writeAReviewForm.patchValue({commit: reviewData.commit?.toString(), title: reviewData.title, details: reviewData.details});
    reviewData?.keywords?.forEach((element: any) => {
      this.ratings[element.key].patchValue(element.rate);
    });
  }
}
