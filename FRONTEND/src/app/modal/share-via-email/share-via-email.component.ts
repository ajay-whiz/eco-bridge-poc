import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import * as _ from "lodash";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';

@Component({
selector: 'app-share-via-email',
  templateUrl: './share-via-email.component.html',
  styleUrls: ['./share-via-email.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class ShareViaEmailComponent implements OnInit {

  public shareViaEmailForm: UntypedFormGroup;
  public submitted: any = false;
  public imageData: any;
  public destroy$: any = new Subject<any>();
  public currentUser: any;
  
  constructor(private dialogRef: MatDialogRef<ShareViaEmailComponent>,
              private formBuilder: UntypedFormBuilder, @Inject(MAT_DIALOG_DATA) public data,
              private store: Store<any>
              ) {
    this.createForm();
  }

  ngOnInit() {
    if (this.data) {
      this.imageData = this.data.data;
      if (this.imageData) {
        this.updateForm();
      }
    }
  }

  createForm() {
    this.store
    .select("loginUser")
    .pipe(takeUntil(this.destroy$))
    .subscribe((res) => {
      this.currentUser =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
    });
    
    const EMAIL_REGEXP: any = /^(\s?[^\s,]+@[^\s,]+\.[^\s,]+\s?,)*(\s?[^\s,]+@[^\s,]+\.[^\s,]+)$/;
    this.shareViaEmailForm = this.formBuilder.group({
      emails: ['', [Validators.required, Validators.pattern(EMAIL_REGEXP)]],
      subject: [{value: ''}, Validators.required],
      // Show different message in email for pro and user by nishant on 21/11/2022.EWO-2978
      message: (this.currentUser.role == 'user_basic') ? ['Here is some interesting stuff I found on EWO. Let me know what you think.'] : ['I am sending you a link to some EWO content which I hope you will find interesting.']
    });
  }

  updateForm() {
    const subject: any = this.imageData && this.imageData.subject ? this.imageData.subject : (this.imageData.title ? this.imageData.title : '');
    this.shareViaEmailForm.patchValue({subject});
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.shareViaEmailForm.controls;
  }

  async onSubmit() {
    if (!this.submitted) {
      this.submitted = true;
    }

    // stop here if form is invalid
    if (this.shareViaEmailForm.invalid) {
      return;
    }

    this.closeDialog(this.shareViaEmailForm.getRawValue());
  }

  closeDialog(data?: any) {
    this.dialogRef.close(data);
  }

}
