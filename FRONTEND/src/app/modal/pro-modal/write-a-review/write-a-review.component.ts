import { Component, Inject, OnDestroy, OnInit } from "@angular/core";
// import { BsModalRef } from "ngx-bootstrap/modal";/
import {
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from "@angular/forms";
import { takeUntil } from "rxjs/operators";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import * as op from "object-path";

import { ProReviewsService } from "../../../_services/pro-reviews/pro-reviews.service";
import { NgxSpinnerService } from "ngx-spinner";
import { SpaceValidator } from "../../../constant";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';
@Component({
selector: "app-write-a-review",
  templateUrl: "./write-a-review.component.html",
  styleUrls: ["./write-a-review.component.scss"],
  standalone: true,
  imports: [CommonModule,MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule,RouterModule]
})
export class WriteAReviewComponent implements OnInit, OnDestroy {
  public title: string;
  // public review: any;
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

  constructor(
    private activatedRoute: ActivatedRoute,
    // public bsModalRef: BsModalRef,
    private formBuilder: UntypedFormBuilder,
    private spinner: NgxSpinnerService,
    private store: Store<any>,
    private proReviewsService: ProReviewsService,
    private dialogRef: MatDialogRef<WriteAReviewComponent>,
              @Inject(MAT_DIALOG_DATA) public review
  ) {
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.locationId = op.get(params, "locId");
      });
    this.createForm();
  }

  ngOnInit() {
    this.getProUser();
    if (this.review) {
      this.updateForm();
    }
  }

  createForm() {
    this.writeAReviewForm = this.formBuilder.group({
      details: ["", [Validators.required, SpaceValidator.cannotContainSpace]],
      title: ["", [Validators.required, SpaceValidator.cannotContainSpace]],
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
      rate: [""],
      consent: ["", [Validators.required,Validators.requiredTrue]]
    });
  }

  get keywordsCtrl(): UntypedFormArray {
    return this.writeAReviewForm.get("keywords") as UntypedFormArray;
  }

  get f() {
    return this.writeAReviewForm.controls;
  }

  get ratings() {
    return this.f["keywords"]['controls'];
  }

  getKeywords() {
    return this.writeAReviewForm.get('keywords').value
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

  async writeAReviewSubmit() {
    if (!this.wrSubmitted) {
      this.wrSubmitted = true;
    }

    // stop here if form is invalid
    if (this.writeAReviewForm.invalid || !(this.ratings.RKEY0.value || this.ratings.RKEY1.value || this.ratings.RKEY2.value || this.ratings.RKEY3.value || this.ratings.RKEY4.value || this.ratings.RKEY5.value || this.ratings.RKEY6.value || this.ratings.RKEY7.value || this.ratings.RKEY8.value || this.ratings.RKEY9.value)) {
      return;
    }
    const data = this.writeAReviewForm.getRawValue();
    data.ratings = data.rate;
    data.keywords = this.getKeywords();
    data.business = op.get(this.business, "_id");
    data.location = op.get(this.location, "_id");
    if (data.rate) {
      delete data.rate;
    }
    this.spinner.show();
    if (this.review && this.review._id) {
      await this.proReviewsService.editReviews(this.review._id, data);
    } else {
      await this.proReviewsService.addReviews(data);
    }
    this.spinner.hide();
    // this.bsModalRef.hide();
    // this.onClose.next(true);
    this.closeDialog(true);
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
      const commit: any =
      this.review && this.review.commit ? ""+this.review.commit : "";
    this.writeAReviewForm.patchValue({ details, title, rate, commit });
    keywords.map((key, index) => {
      this.writeAReviewForm.get('keywords').get(key.key).patchValue(key.rate)
    })
  }
  get keywordsArr(){  return this.writeAReviewForm.get('keywords') as UntypedFormArray }

  clearRatings() {
    const keywords: any = this.keywords.reduce((a, o) => {
      a[o.key] = '';
      return a;
    }, {});
    this.writeAReviewForm.patchValue({keywords});
  }

  closeDialog(flag:boolean){
    this.dialogRef.close(flag);
  }

}
