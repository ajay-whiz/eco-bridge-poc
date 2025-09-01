import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MustMatch } from '../../_helpers/must-match.validator';
import { AuthService } from '../../_services/auth/auth.service';
import { SpaceValidator } from '../../constant';
import { RestrictedWordsValidator } from '../../validators/restricted-words.validator';

@Component({
  selector: 'app-basic-account-setup',
  templateUrl: './basic-account-setup.component.html',
  styleUrls: ['./basic-account-setup.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule]
})
export class BasicAccountSetupComponent implements OnInit {

  public basicAccountSetupForm: UntypedFormGroup;
  public submitted: any = false;
  public message: any;
  trackFormChanges: any = { "first_name": false, "last_name": false, "password": false, "confirm_password": false, social_id: false, social_type: false }

  constructor(private dialogRef: MatDialogRef<BasicAccountSetupComponent>,
    @Inject(MAT_DIALOG_DATA) private data,
    private formBuilder: UntypedFormBuilder,
    private _auth: AuthService) {
    this.createForm();
  }

  ngOnInit() {
    this.updateForm();
    this.onChanges()
  }

  createForm() {
    const email: string = this.data && this.data.email ? this.data.email : '';
    const isEmail: any = email !== '';
    const strPattern: any = /^(?=\D*\d)(?=.*[!@#$.,'"?\/%^&*])(?=[^a-z]*[a-z])(?=[^A-Z]*[A-Z]).{6,30}$/;
    this.basicAccountSetupForm = this.formBuilder.group({
      first_name: ['', [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
      last_name: ['', [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
      email: [{ value: '', disabled: isEmail }, [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(strPattern)]],
      confirm_password: ['', Validators.required],
      social_id: [''],
      social_type: ['']
    }, {
      validator: MustMatch('password', 'confirm_password')
    });
  }

  updateForm() {
    const first_name: string = this.data && this.data.firstName ? this.data.firstName : '';
    const last_name: string = this.data && this.data.lastName ? this.data.lastName : '';
    const email: string = this.data && this.data.email ? this.data.email : '';
    const social_id: string = this.data && this.data.id ? this.data.id : '';
    const social_type: string = this.data && this.data.social_type ? this.data.social_type : '';
    this.basicAccountSetupForm.patchValue({ first_name, last_name, email, social_id, social_type });

    this.trackFormChanges.first_name = first_name.length > 0 ? true : false;
    this.trackFormChanges.last_name = last_name.length > 0 ? true : false;
    this.trackFormChanges.email = email.length > 0 ? true : false;
    this.trackFormChanges.social_id = social_id.length > 0 ? true : false;
    this.trackFormChanges.social_type = social_type.length > 0 ? true : false;
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.basicAccountSetupForm.controls;
  }

  async onSubmit() {
    if (!this.submitted) {
      Object.keys(this.basicAccountSetupForm.controls).forEach(control => {
        this.basicAccountSetupForm.controls[control].markAsDirty();
      });
      this.submitted = true;
    }

    // stop here if form is invalid
    if (this.basicAccountSetupForm.invalid) {
      return;
    }

    const res: any = await this._auth.signUp(this.basicAccountSetupForm.getRawValue());
    if (res && res.status && res.message) {
      this.message = res.message;
    }
    if (res && res.status && res.messages && res.messages.length) {
      this.message = res.messages[0]['message'];
    }
    if (res.status === 'success' && res.user) {
      this.closeDialog();
      this._auth.openConfirmEmailModal(res.user);
    }
  }

  closeDialog(data?: any) {
    this.dialogRef.close(data);
  }

  onChanges(): void {
    this.basicAccountSetupForm.valueChanges.subscribe(val => {
      this.trackFormChanges.first_name = val.first_name.length > 0 ? true : false;
      this.trackFormChanges.last_name = val.last_name.length > 0 ? true : false;
      this.trackFormChanges.password = val.password.length > 0 ? true : false;
      this.trackFormChanges.confirm_password = val.confirm_password.length > 0 ? true : false;
      this.trackFormChanges.social_id = val.social_id.length > 0 ? true : false;
      this.trackFormChanges.social_type = val.social_type.length > 0 ? true : false;
    });
  }

  //Password show hide
  password: string = '';
	passwordFieldType: string = 'password';
  confirmPassword: string = '';
  confirmPasswordFieldType: string = 'password';

	togglePasswordVisibility(): void {
		this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
	}
  togglePasswordVisibilityConfirm(): void {
		this.confirmPasswordFieldType = this.confirmPasswordFieldType === 'password' ? 'text' : 'password';
	}
}
