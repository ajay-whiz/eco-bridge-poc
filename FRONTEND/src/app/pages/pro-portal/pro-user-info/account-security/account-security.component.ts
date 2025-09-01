import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {MustMatch, MustNotMatch} from '../../../../_helpers/must-match.validator';
import { Subject } from 'rxjs';
import {Store} from '@ngrx/store';
import {UserService} from '../../../../_services/user/user.service';
import {AlertDialogService} from '../../../../modal/alert/alert-dialog.service';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-account-security',
  templateUrl: './account-security.component.html',
  styleUrls: ['./account-security.component.scss'],
  standalone:false
})
export class AccountSecurityComponent implements OnInit, OnDestroy {
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Input() newUser: any;
  @Input() editUser: any;
  public accountSecurityForm: UntypedFormGroup;
  public asSubmitted: any;
  public destroy$: any = new Subject<any>();
  public proUser: any;
  public saveButtonText: string = 'Save';
  public formSaved: boolean = true;

  constructor(private formBuilder: UntypedFormBuilder, private store: Store<any>,
              private userService: UserService, private alertDialogService: AlertDialogService) {
  }

  ngOnInit() {
    this.createAccountSecurityForm();
    this.getProUser();

    this.accountSecurityForm.valueChanges.subscribe((res: any) => {
      this.formSaved = false;
      this.saveButtonText = 'Save'
    })
  }


  createAccountSecurityForm() {
    const strPattern: any = /^(?=\D*\d)(?=[^a-z]*[a-z])(?=[^A-Z]*[A-Z]).{6,30}$/;
    this.accountSecurityForm = this.formBuilder.group({
      oldPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.pattern(strPattern)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validator: [
        MustNotMatch('oldPassword', 'newPassword'),
        MustMatch('newPassword', 'confirmPassword')
      ]
    });
  }

  get f() {
    return this.accountSecurityForm.controls;
  }

  getProUser() {
    this.store.select('pro')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
        }
      });
  }

  async onASSubmit() {
    if (!this.asSubmitted) {
      this.asSubmitted = true;
    }

    // stop here if form is invalid
    if (this.accountSecurityForm.invalid) {
      return;
    }

    this.formSaved = true;
    const data: any = this.accountSecurityForm.getRawValue();
    data.email = this.proUser.email;
    this.saveButtonText = 'Saving';
    const res: any = await this.userService.updatePassword(data);
    this.saveButtonText = 'Saved';
    if (res && res.status && res.message) {
      this.alertDialogService.alert(res.message,'','320px');
    }
    if (res && res.status && res.messages && res.messages.length) {
      this.alertDialogService.alert(res.messages[0]['message'],'','320px');
    }
    this.asSubmitted = false;
    this.accountSecurityForm.reset();
    this.formSaved = true;
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  //Password show hide
	passwordOld: string = '';
	passwordOldFieldType: string = 'password';
	passwordNew: string = '';
	passwordNewFieldType: string = 'password';
	passwordConfirm: string = '';
	passwordConfirmFieldType: string = 'password';

	togglePasswordOldVisibility(): void {
	this.passwordOldFieldType = this.passwordOldFieldType === 'password' ? 'text' : 'password';
	}
	togglePasswordNewVisibility(): void {
	this.passwordNewFieldType = this.passwordNewFieldType === 'password' ? 'text' : 'password';
	}
	togglePasswordConfirmVisibility(): void {
	this.passwordConfirmFieldType = this.passwordConfirmFieldType === 'password' ? 'text' : 'password';
	}
}
