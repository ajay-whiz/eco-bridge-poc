import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { MediaBookService } from '../../../_services/media-book/media-book.service';
import { AlertDialogService } from '../../../modal/alert/alert-dialog.service';
import { SpaceValidator } from '../../../constant';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-media-book',
  templateUrl:'./create-media-book.component.html',
  styleUrls: ['./create-media-book.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class CreateMediaBookComponent implements OnInit {

  public mediaBookForm: UntypedFormGroup;
  public submitted: any = false;
  public isDefault: any = false;
  public isAboutUs: any = false;
  public isShared: any = false;
  public errMsg: any;
  public savedItems: any;
  constructor(private formBuilder: UntypedFormBuilder,
    private dialogRef: MatDialogRef<CreateMediaBookComponent>,
    private alertDialog: AlertDialogService,
    @Inject(MAT_DIALOG_DATA) public data,
    private mediaBookService: MediaBookService) {
    this.createForm();
  }

  ngOnInit() {
    this.isDefault = this.data && this.data._id && this.data.default;
    this.isAboutUs = this.data && this.data._id && this.data.default && this.data.seq == 2;
    this.isShared = this.data && this.data._id && this.data.shared;
    this.savedItems = this.data && this.data._id && this.data.saved_items;
    // user not able to change visibility after shareing by nishant on 7/09/2022.EWO-1674
    if(this.data.shareCount > 0){
      this.isShared = true
    }
    if (this.data) {
      this.updateForm();
    }
  }

  createForm() {
    this.mediaBookForm = this.formBuilder.group({
      name: ['', [Validators.required, SpaceValidator.cannotContainSpace]],
      desc: [''],
      private: [''],
    });
  }

  updateForm() {
    const name: string = this.data && this.data.name ? this.data.name : '';
    const desc: string = this.data && this.data.desc ? this.data.desc : '';
    const isPrivate: string = this.data && this.data.private ? this.data.private : false;
    this.mediaBookForm.patchValue({ name, desc, private: isPrivate });
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.mediaBookForm.controls;
  }

  async onSubmit() {
    if (!this.submitted) {
      this.submitted = true;
    }

    // stop here if form is invalid
    if (this.mediaBookForm.invalid) {
      return;
    }
    try {
      if (this.data && this.data._id) {
        await this.mediaBookService.updateMediaBook(this.data._id, this.mediaBookForm.getRawValue()
        );
        const value = this.mediaBookForm.getRawValue()
        this.closeDialog(true);
      } else {
        const formValues = this.mediaBookForm.getRawValue();
        formValues.private = formValues.private !== false;
        const resp = await this.mediaBookService.createMediaBook(formValues);
        this.closeDialog(resp);
      }
    } catch (e) {
      this.errMsg = e.error.message;
      this.alertDialog.alert(this.errMsg,'', '320px','Duplicate item found');
    }
  }

  closeDialog(data?: any) {
    this.dialogRef.close(data);
  }
}
