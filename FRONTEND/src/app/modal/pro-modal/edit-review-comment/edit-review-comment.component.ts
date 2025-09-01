import { SpaceValidator } from './../../../constant/index';
import { ProReviewsService } from './../../../_services/pro-reviews/pro-reviews.service';
import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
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
selector: 'app-edit-review-comment',
  templateUrl: './edit-review-comment.component.html',
  styleUrls: ['./edit-review-comment.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class EditReviewCommentComponent implements OnInit {

  comment: string = '';
  public commentsForm: UntypedFormGroup;
  public submitted: any = false;

  constructor(
    private dialogRef: MatDialogRef<EditReviewCommentComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
    private formBuilder: UntypedFormBuilder,
    private proReviewsService: ProReviewsService,
  ) { 
    this.createForm();
  }

  ngOnInit() {
    this.commentsForm.patchValue({comment: this.data.comment.comment});
  }

  get f() {
    return this.commentsForm.controls;
  }

  createForm() {
    this.commentsForm = this.formBuilder.group({
      comment: ['', [Validators.required, SpaceValidator.cannotContainSpace]],
    });
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }


  onSubmit(){

    if (!this.submitted) {
      this.submitted = true;
    }
    if (this.commentsForm.invalid) {
      return;
    }

    const data = {
      comment: this.commentsForm.value.comment,
      business: this.data.business,
      location: this.data.location,
      commentType: 'edit',
      commentID: this.data.commentID
    }

    this.proReviewsService.editReviewComment(
    this.data.reviewID , data
    ).then((res: any) => {
      if(res.status == "success"){
        this.closeDialog(true);
      }
    })
  }

}
