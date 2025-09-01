import { ProReviewsService } from './../../../_services/pro-reviews/pro-reviews.service';
import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';

@Component({
selector: 'app-flag-review-comment',
  templateUrl: './flag-review-comment.component.html',
  styleUrls: ['./flag-review-comment.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class FlagReviewCommentComponent implements OnInit {
  public flagTab: any[] = [
    {
      value: "spam",
      lable: "Spam",
    },
    {
      value: "offensive",
      lable: "Offensive",
    },
    {
      value: "custom",
      lable: "Enter text",
    },
  ];
  public currentItem:string = 'spam';
  public flagForm:UntypedFormGroup;
  public reviewID: string;
  public commentID: string;

  constructor(
    private dialogRef: MatDialogRef<FlagReviewCommentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb:UntypedFormBuilder,
    private proReviewsService: ProReviewsService
  ) { 
    this.flagForm = this.fb.group({
      complainText:['']
    });
    this.flagForm.controls['complainText'].disable();
  }

  ngOnInit() {
    this.reviewID = this.data.reviewID;
    this.commentID = this.data.commentID;
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
    this.currentItem = 'spam';
    this.flagForm.reset();
  }

  public getItem(value) {
    this.currentItem = value;
    if(this.currentItem == 'spam' || this.currentItem == 'offensive'){
      this.flagForm.reset();
      this.onSubmitReport();
    }else if(this.currentItem == 'custom'){
      this.flagForm.controls['complainText'].enable();
      document.getElementById("flag_textArea").focus();
    }
  }

  async onSubmitReport() {
    if(this.commentID){
      const data = {
        flag_rsn: this.currentItem,
        is_flagged: true,
        flag_note: this.flagForm.value.complainText,
        user_id: this.data.currentUser._id
      }
      await this.proReviewsService.flagComment(this.reviewID, this.commentID, data);
      this.closeDialog(false);
      this.proReviewsService.isFlagReview.next(true);
    } else {
      const data = {
        flag_rsn: this.currentItem,
        is_flagged: true,
        flag_note: this.flagForm.value.complainText,
        user_id: this.data.currentUser._id
      }
      await this.proReviewsService.flagReview(this.reviewID, data);
      this.closeDialog(false);
      this.proReviewsService.isFlagReview.next(true);
    }

  }
}
