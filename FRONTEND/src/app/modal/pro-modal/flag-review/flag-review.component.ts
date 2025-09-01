import {Component, OnInit} from '@angular/core';
import {BsModalRef} from 'ngx-bootstrap/modal';
import {UntypedFormBuilder, UntypedFormGroup} from '@angular/forms';
import {ProReviewsService} from '../../../_services/pro-reviews/pro-reviews.service';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';

@Component({
selector: "app-flag-review",
  templateUrl: "./flag-review.component.html",
  styleUrls: ["./flag-review.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class FlagReviewComponent implements OnInit {
  public title: string;
  public reviewID: string;
  public commentID: string;
  public flagForm: UntypedFormGroup;
  data: any[] = [];

  constructor(
    public bsModalRef: BsModalRef,
    private formBuilder: UntypedFormBuilder,
    private proReviewsService: ProReviewsService
  ) {}

  ngOnInit() {
    this.createFlagForm();
  }

  createFlagForm() {
    this.flagForm = this.formBuilder.group({
      flag_rsn: ["", []],
      flag_note: ["", []],
    });
  }

  get f() {
    return this.flagForm.controls;
  }

  async onFlagSubmit() {
    const data = this.flagForm.getRawValue();
    data.flag_rsn = data.flag_rsn ? data.flag_rsn : "Spam";
    data.is_flagged = true;
    if (this.commentID) {
      await this.proReviewsService.flagComment(
        this.reviewID,
        this.commentID,
        data
      );
    } else {
      await this.proReviewsService.flagReview(this.reviewID, data);
      this.proReviewsService.isFlagReview.next(true);
    }
  }
}
