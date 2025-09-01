import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';

@Component({
selector: 'app-duplicate-business-name',
  templateUrl: './duplicate-business-name.component.html',
  styleUrls: ['./duplicate-business-name.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class DuplicateBusinessComponent implements OnInit {

  constructor(public sanitizer: DomSanitizer,
    private dialogRef: MatDialogRef<DuplicateBusinessComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  duplicateBusinessForm: UntypedFormGroup;
  isValidSelection: boolean = false;

  ngOnInit() {
    this.duplicateBusinessForm = new UntypedFormGroup({
      'signInToExistingAccount': new UntypedFormControl({value: false, disabled: true}),
      'addNewLocationToExistingAccount': new UntypedFormControl({value: false, disabled: true}),
      'register': new UntypedFormControl(false)
    });
    this.onChanges();
  }

  onChanges(): void {
    this.duplicateBusinessForm.valueChanges.subscribe(val => {
      if (val.signInToExistingAccount) {
        this.isValidSelection = true;
      } else {
        this.isValidSelection = false;
      }
      if (val.addNewLocationToExistingAccount) {
        this.isValidSelection = true;
      } else {
        this.isValidSelection = false;
      }
      if (val.register) {
        this.isValidSelection = true;
      } else {
        this.isValidSelection = false;
      }
    });
  }

  onSubmit() {
    console.log(this.duplicateBusinessForm.getRawValue(), 'this.duplicateBusinessForm.value')
    this.closeDialog(this.duplicateBusinessForm.getRawValue())
  }

  closeDialog(formValue: any) {
    this.dialogRef.close(formValue);
  }

}
