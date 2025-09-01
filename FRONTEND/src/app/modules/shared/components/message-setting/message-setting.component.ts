import { Component, OnInit, OnDestroy, Input, EventEmitter, Output } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { ConfigurationService } from '../../../../_services/configuration/configuration.service';

@Component({
  selector: 'app-message-setting',
  templateUrl: './message-setting.component.html',
  styleUrls: ['./message-setting.component.scss'],
  standalone:false
})
export class MessageSettingComponent implements OnInit, OnDestroy {

  public destroy$: any = new Subject<any>();
  @Output() next = new EventEmitter<any>();
  public messageSettingsForm: UntypedFormGroup;
  @Input() editUser: any;
  formSaved: boolean = false;

  constructor(private formBuilder: UntypedFormBuilder, public configurationService: ConfigurationService) {
    this.createMessagingSettingForm()
  }

  ngOnInit() {
    this.doGetMessagingSettings()
  }

  createMessagingSettingForm() {
    this.messageSettingsForm = this.formBuilder.group({
      isMessageValidationEnabled: [null, Validators.required],
      btnName: ['Save']
    });
  }

  submit() {
		this.messageSettingsForm.patchValue({btnName: 'Saving'})
    this.configurationService.updateMessagingSettings({ "allow_message": this.messageSettingsForm.get('isMessageValidationEnabled').value })
      .then((res: any) => {
        this.messageSettingsForm.markAsPristine();
        this.messageSettingsForm.patchValue({
          btnName: 'Saved'
        })
      });
  }

  doGetMessagingSettings() {
    this.configurationService.updateMessagingSettings().then((res: any) => {
        if (res && res.allow_message) {
          this.messageSettingsForm.get('isMessageValidationEnabled').setValue(res.allow_message)
        }
        this.formSaved = true;
      });
  }

	resetBtnName(){
		this.formSaved = false;
		this.messageSettingsForm.patchValue({btnName: 'Save'})
	}

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}