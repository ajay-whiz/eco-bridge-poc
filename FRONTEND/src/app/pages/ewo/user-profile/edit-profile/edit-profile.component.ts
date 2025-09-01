import { ZipcodeDialogService } from './../../../../modal/change-zipcode/change-zipcode-dailog.service';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { FormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { fromEvent, Subject, Subscription } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import * as _ from 'lodash';

import * as op from 'object-path';
import { environment } from '../../../../../environments/environment';
import { UserService } from '../../../../_services/user/user.service';
import { countries } from '../../../../constant/country';
import { MustMatch, MustNotMatch } from '../../../../_helpers/must-match.validator';
import { MainService } from '../../../../_services/main.service';
import { BroadcasterService } from '../../../../_services/broadcaster/broadcaster.service';
import { AlertDialogService } from '../../../../modal/alert/alert-dialog.service';
import { DateValidatorWithDMY, DATE_FORMAT3, DATE_FORMAT4, PRO_USER_ROLES, SpaceValidator } from '../../../../constant';
import { ConfigurationService } from "../../../../_services/configuration/configuration.service";
import  moment from 'moment';
import { AuthService } from '../../../../_services/auth/auth.service';
import { AngularEditorComponent, AngularEditorConfig } from '@kolkov/angular-editor';
import { AnyTxtRecord } from 'dns';
import { QuillEditorComponent } from 'ngx-quill';
import { RestrictedWordsValidator } from '../../../../validators/restricted-words.validator';

@Component({
	selector: 'app-edit-profile',
	templateUrl: './edit-profile.component.html',
	styleUrls: ['./edit-profile.component.scss'],
	standalone:false
})
export class EditProfileComponent implements OnInit, OnDestroy {
	public zipArr: any = [];
	public city: string = "";
	public state: string = "";
	public isZipAvailable: Boolean = false;
	public isUsernameTouched: Boolean = true;

	public DISSCUSSION_LINK: any = environment.DISSCUSSION_LINK;
	public profileInfoForm: UntypedFormGroup;
	public changePasswordForm: UntypedFormGroup;
	public messageSettingsForm: UntypedFormGroup;
	public submitted: any = false;
	public submitted2: any = false;
	public changePasswordSubmitted: any = false;
	// public ages: any = [{value: '18-24'}, {value: '25-34'}, {value: '35-44'}, {value: '45-54'}, {value: '55-64'}, {value: '65-74'}];
	public currentUser: any;
	public currentUserData: any;
	public statesArr: any = [];
	public showMyInfoView: any = true;
	public ShowProfile: any = false
	public ShowPassword: any = false
	public ShowMessagingSettings: any = false
	public showConversation:any = false
	public profileUrl: any;
	public url: any = {};
	public destroy$: any = new Subject<any>();
	public selectedAtHomeOption: any;
	public selectedtravelDataOption: any;
	public selectedTechKnowledgeId: any;
	public state_code: any
	// @ViewChild('quillEditor') quillEditor : QuillEditorComponent;
	// public zipArr = [];
	public techKnowledgeAndComfortList: any = [
		{ name: "Beginner", value: 1 },
		{ name: "Comfortable with computers and mobile", value: 2 },
		{ name: "I guide my friends and family", value: 3 },
		{ name: "I work with technology", value: 4 },
		{ name: "Tech guru", value: 5 }
	];

	public stayAtHomeList: any = [
		{ name: "Nutrition & Weight loss", value: 11 },
		{ name: "Beauty and Personal Care", value: 12 },
		{ name: "Physical activity (Fitness)", value: 13 },
		{ name: "Wellness Lifestyle Real Estate", value: 14 },
		{ name: "Mental Wellness", value: 15 },
		{ name: "Pet wellness", value: 16 },
		{ name: "Integrative Medicine", value: 17 },
		{ name: "Wellness tourism", value: 18 },
		{ name: "Resorts & Spas", value: 19 },
		{ name: "Thermal/Mineral Springs", value: 20 },
		{ name: "Workplace Wellness", value: 21 },
		{ name: "Precision public health", value: 22 },
		{ name: "Philanthropy", value: 23 },
		{ name: "Global warming", value: 24 },
		{ name: "Wildlife", value: 25 },
		{ name: "Renewable planet", value: 26 },
	  ];

	public educationList: any = [
		{ name: "No formal education", value: 1 },
		{ name: "Primary education", value: 2 },
		{ name: "Secondary education or high school", value: 3 },
		{ name: "GED", value: 4 },
		{ name: "Vocational qualification", value: 5 },
		{ name: "Bachelor's degree", value: 6 },
		{ name: "Master’s degree", value: 7 },
		{ name: "Doctorate or higher", value: 8 }
	];
	countryWithCode: any;
	// city = '';
	// public isZipAvailable: boolean = false;
	public zipCode: String;
	newPlaceHolder: String;

	trackFormChanges: any = {
		"username": false,
		"email": false,
		"first_name": false,
		"last_name": false,
		"city": false,
		"country_code": false,
		"country": false,
		"state": false,
		"about_me": false,
		"hobbies": false,
		"address": false,
		"address2": false,
		"zip": false,
		"education": false,	
		"occupation": false,		
		"mobile": false,
		"birth_date": false
	}
	quillConfig={
    toolbar: {
      container: [
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ],
    }
  }
	config: AngularEditorConfig = {
		editable: true,
		spellcheck: true,
		height: '110px',
		minHeight: '110px',
		maxHeight: '110px',
		width: '100%',
		minWidth: '300px',
		translate: 'no',
		placeholder: 'This is what visitors to your profile will see. What are your interests? What aspects of wellness are you most interested in?',
		enableToolbar: true,
		showToolbar: true,
		defaultParagraphSeparator: '',
		defaultFontName: '',
		defaultFontSize: '',
		fonts: [
			{ class: 'roboto', name: 'Roboto' },
		],
		customClasses: [
			{
				name: 'quote',
				class: 'quote',
			},
			{
				name: 'redText',
				class: 'redText'
			},
			{
				name: 'titleText',
				class: 'titleText',
				tag: 'h1',
			},
		],
		sanitize: true,
		toolbarPosition: 'bottom',
		toolbarHiddenButtons: [
			[
				'undo',
				'redo',
				'bold',
				'italic',
				'underline',
				'strikeThrough',
				'subscript',
				'superscript',
				'justifyLeft',
				'justifyCenter',
				'justifyRight',
				'justifyFull',
				'indent',
				'outdent',
				'heading',
				'fontName',

			],
			[
				'fontSize',
				'textColor',
				'backgroundColor',
				'customClasses',
				'link',
				'insertImage',
				'insertVideo',
				'unlink',
				'insertHorizontalRule',
				'removeFormat',
				'toggleEditorMode',
			]
		]
	};

	subscription: Subscription
	showMyInfoViewSave: boolean = false;
	showProfileSave: boolean = false;
	showPasswordSave: boolean = true;
	showMessagingSettingsSave: boolean = false;
	passwordFormSaveButtonText: string = 'Save';


	constructor(private store: Store<any>,
		private formBuilder: UntypedFormBuilder,
		private userService: UserService,
		private _userService: UserService,
		private _mainService: MainService,
		public broadcaster: BroadcasterService,
		private alertDialogService: AlertDialogService,
		public configurationService: ConfigurationService,
		private location: Location,
		private router: Router,
		private authSrv: AuthService,
		private route: ActivatedRoute,
		private zipcodeDialogService: ZipcodeDialogService) {
		this.createForm();
		this.createChangePasswordForm();
		this.filterState('United States');

	}

	ngOnInit() {
		this.listenPasswordFromChange();
		// get user settings
		this.broadcaster.getuuid.pipe(take(1)).subscribe(async res =>{
			const uuid:any = res;
			const conversationSettings:any = await this.configurationService.getConversationSettings(uuid);
			conversationSettings.uuid = uuid
			this.configurationService.conversationSettings.next(conversationSettings)
		})
		this.getLoginUser();
		// changePasswordFormtoggleDateView(false)
		this.doGetMessagingSettings();
		this.broadcaster.isShowProfile.subscribe(value => {
			this.broadcaster.setMessagingSettings(false)
			this.ShowProfile = value
			// this.userService = value
			this.showMyInfoView = false
			this.ShowMessagingSettings = false
			this.ShowPassword = false
			this.showConversation = false
			if (this.ShowProfile = true) {
				this.profileInfoForm.get('about_me').setValidators([Validators.required, SpaceValidator.cannotContainSpace])
				this.profileInfoForm.get('occupation').setValidators([Validators.required, Validators.minLength(2)]);
				this.profileInfoForm.get('hobbies').setValidators([Validators.required, Validators.minLength(2)]);		

    
			}
			window.scrollTo(0, 0);
		})
		this.broadcaster.isShowpassword.subscribe(value => {
			this.broadcaster.setMessagingSettings(false)
			this.ShowPassword = value
			this.showMyInfoView = false
			this.ShowProfile = false
			this.ShowMessagingSettings = false
			this.showConversation = false
		})
		this.broadcaster.isShowMessagingSettings.subscribe(value => {
			this.broadcaster.setMessagingSettings(true)
			this.ShowMessagingSettings = value
			this.showMyInfoView = false
			this.ShowProfile = false
			this.ShowPassword = false
			this.showConversation = false
			this.createMessagingSettingForm();
		})
		this.broadcaster.isShowMyInfo.subscribe(value => {
			this.broadcaster.setMessagingSettings(false)
			this.showMyInfoView = value;
			this.ShowProfile = false
			this.ShowPassword = false
			this.ShowMessagingSettings = false
			this.showConversation = false
			this.profileInfoForm.get('about_me').setValidators([])
			window.scrollTo(0, 0);
		});
		this.broadcaster.isShowConversation.subscribe(value => {
			this.broadcaster.setMessagingSettings(false)
			this.showConversation = value
			this.ShowPassword = false
			this.showMyInfoView = false
			this.ShowProfile = false
			this.ShowMessagingSettings = false
			this.profileInfoForm.get('about_me').setValidators([])
			window.scrollTo(0, 0);			
		});

		const urlStr: string = this.router.url
		let tempStr: string = ''
		if(urlStr.includes('edit-profile')){
			tempStr = 'edit-profile'
		}else if(urlStr.includes('profile-info')){
			tempStr = 'profile-info'
		}else if(urlStr.includes('security')){
			tempStr = 'security'
		}else if(urlStr.includes('settings')){
			tempStr = 'settings'
		}else if(urlStr.includes('messaging')){
			tempStr = 'messaging'
		}
		switch (tempStr) {
			case 'edit-profile':
				this.broadcaster.showMyInfoView(true)
				this.goToTab('/edit-profile')
				break;
			case 'profile-info':
				this.broadcaster.showMyProfile(true)
				this.goToTab('/profile-info')
				break;
			case 'security':
				this.broadcaster.showPassword(true)
				this.goToTab('/security')
				break;
			case 'settings':
				this.broadcaster.showMyConversation(true)
				this.goToTab('/settings')
				break;
			case 'messaging':
				this.broadcaster.showMessagingSettings(true)
				this.goToTab('/messaging')
				break;
		}

	}

	charLength(control: any): number {
		const value = control && control.replace(/<\/?[^>]+(>|$)/g, "");
		return value && value.length ? value.length : 0;
	}

	isFocussed: boolean = false
	addRemoveFocus(isFocus: boolean) {
		this.isFocussed = isFocus;
	}

	aboutMeChange(control: UntypedFormControl) {
		const value = control.value.replace(/<\/?[^>]+(>|$)/g, "")

		if (value.length > 2000) {
			control.setValue(value.slice(0, 2000))
		}
	}

	getLoginUser() {
		this.store.select('loginUser')
			.pipe(takeUntil(this.destroy$))
			.subscribe((res) => {

				this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
				if (this.currentUser) {
					this.city = this.currentUser.city;
					this.state = this.currentUser.state;
					this.zipCode = this.currentUser.zip;
					this.profileUrl = `${environment.DISSCUSSION_LINK}user/${res.data.username}`;
					this.updateForm();
					this.getZipCode(this.zipCode);
				}
			});
	}

	createForm() {
		const zip = /^(?:\d{5},\s?)*\d{5}$/;
		this.profileInfoForm = this.formBuilder.group({
			username: [{ value: '', disabled: true }, Validators.required],
			email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
			first_name: [{ value: '', disabled: false }, [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
			last_name: [{ value: '', disabled: false }, [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
			gender: [{ value: '', disabled: false }, [Validators.required]],
			occupation: [''],
			city: ['', [Validators.required, SpaceValidator.cannotContainSpace]],
			country_code: ['+1'],
			country: ['United States', [Validators.required]],
			state: ['', [Validators.required]],
			about_me: [''],
			hobbies: [''],
			birth_date: [{ value: '', disabled: false }, [Validators.required, DateValidatorWithDMY.dateValidator]],
			address: ['', [Validators.required]],
			address2: [''],
			zip: ['', [Validators.required, SpaceValidator.cannotContainSpace, Validators.pattern(zip)]],
			mobile: [''],
			isDateEdit: [false],
			tech_knowledge: [''],
			stay_home: [[]], // Initialize as an empty array
			loc_share: [false],
			education: [''],
			btnName: ['Save']
		});


		// this.trackFormChanges.username = username.length > 0 ? true : false;
		// this.trackFormChanges.email = email.length > 0 ? true : false;
		// this.trackFormChanges.first_name = first_name.length > 0 ? true : false;
		// this.trackFormChanges.last_name = last_name.length > 0 ? true : false;
		// this.trackFormChanges.city = city.length > 0 ? true : false;
		// this.trackFormChanges.country_code = country_code.length > 0 ? true : false;
		// this.trackFormChanges.country = country.length > 0 ? true : false;
		// this.trackFormChanges.state = state.length > 0 ? true : false;
		// this.trackFormChanges.about_me = about_me.length > 0 ? true : false;
		// this.trackFormChanges.hobbies = hobbies.length > 0 ? true : false;
		// this.trackFormChanges.address = address.length > 0 ? true : false;
		// this.trackFormChanges.address2 = address2.length > 0 ? true : false;
		// this.trackFormChanges.zip = zip.length > 0 ? true : false;
		// this.trackFormChanges.education = education.length > 0 ? true : false;
		// this.trackFormChanges.mobile = mobile.length > 0 ? true : false;
		// this.trackFormChanges.birth_date = birth_date.length > 0 ? true : false;
	}

	createMessagingSettingForm() {
		this.messageSettingsForm = this.formBuilder.group({
			isMessageValidationEnabled: [null, Validators.required],
			btnName: ['Save'],
		});
	}

	createChangePasswordForm() {
		const strPattern: any = /^(?=\D*\d)(?=[^a-z]*[a-z])(?=[^A-Z]*[A-Z]).{6,30}$/;
		this.changePasswordForm = this.formBuilder.group({
			oldPassword: ['', [Validators.required]],
			newPassword: ['', [Validators.required, Validators.pattern(strPattern)]],
			confirmPassword: ['', Validators.required],
		}, {
			validator: [
				MustNotMatch('oldPassword', 'newPassword'),
				MustMatch('newPassword', 'confirmPassword')
			]
		});

		this.onPasswordFormChanges()
	}

	updateForm() {
		const username: any = this.currentUser && this.currentUser.username ? this.currentUser.username : '';
		const email: any = this.currentUser && this.currentUser.email ? this.currentUser.email : '';
		const first_name: any = this.currentUser && this.currentUser.first_name ? this.currentUser.first_name : '';
		const last_name: any = this.currentUser && this.currentUser.last_name ? this.currentUser.last_name : '';
		const gender: any = this.currentUser && this.currentUser.gender ? this.currentUser.gender.toString() : '';
		// const age: any = this.currentUser && this.currentUser.age ? this.currentUser.age : '';
		const occupation: any = this.currentUser && this.currentUser.occupation ? this.currentUser.occupation : '';
		const city: any = this.currentUser && this.currentUser.city ? this.currentUser.city : '';
		const country_code: any = this.currentUser && this.currentUser.country_code ? this.currentUser.country_code : '';
		const country: any = this.currentUser && this.currentUser.country ? this.currentUser.country : '';
		const state: any = this.currentUser && this.currentUser.state ? this.currentUser.state : '';
		const about_me: any = this.currentUser && this.currentUser.about_me ? this.currentUser.about_me : '';
		const hobbies: any = this.currentUser && this.currentUser.hobbies ? this.currentUser.hobbies : '';
		const address: any = this.currentUser && this.currentUser.address ? this.currentUser.address : '';
		const address2: any = this.currentUser && this.currentUser.address2 ? this.currentUser.address2 : '';
		const zip: any = this.currentUser && this.currentUser.zip ? this.currentUser.zip : '';
		const education: any = this.currentUser && this.currentUser.education ? this.currentUser.education : '';
		const mobile: any = this.currentUser && this.currentUser.mobile ? this.currentUser.mobile : '';
		const birth_date: any = this.currentUser && this.currentUser.birth_date ? this.currentUser.birth_date : '';
		const tech_knowledge: any = this.currentUser && this.currentUser.tech_knowledge ? this.currentUser.tech_knowledge : '';
		const stay_home: any = this.currentUser && this.currentUser.stay_home ? this.currentUser.stay_home.split(',') : [];
		const loc_share: any = this.currentUser && this.currentUser.loc_share ? this.currentUser.loc_share : '';
		this.countryWithCode = country + `${" (" + country_code + ")"}`
		this.profileInfoForm.patchValue({
			username, first_name, last_name, email, gender, occupation,
			city, country_code, country, state, about_me, hobbies, address, address2, zip, education, mobile, birth_date, tech_knowledge, stay_home, loc_share
		});
		if (first_name) {
			this.profileInfoForm.get('first_name').disable();
		}
		if (last_name) {
			this.profileInfoForm.get('last_name').disable();
		}
		if (gender) {
			this.profileInfoForm.get('gender').disable();
		}
		if (birth_date) {
			this.profileInfoForm.get('birth_date').disable();
		}
		this.profileInfoForm.patchValue({isDateEdit: true})
		this.textLength = this.charLength(about_me) + 1;
		this.filterState(country);

		this.trackFormChanges.username = username.length > 0 ? true : false;
		this.trackFormChanges.email = email.length > 0 ? true : false;
		this.trackFormChanges.first_name = first_name.length > 0 ? true : false;
		this.trackFormChanges.last_name = last_name.length > 0 ? true : false;
		this.trackFormChanges.city = city.length > 0 ? true : false;
		this.trackFormChanges.country_code = country_code.length > 0 ? true : false;
		this.trackFormChanges.country = country.length > 0 ? true : false;
		this.trackFormChanges.state = state.length > 0 ? true : false;
		this.trackFormChanges.about_me = about_me.length > 8 ? true : false;
		this.trackFormChanges.hobbies = hobbies.length > 0 ? true : false;
		this.trackFormChanges.occupation = occupation.length > 0 ? true : false;
		this.trackFormChanges.address = address.length > 0 ? true : false;
		this.trackFormChanges.address2 = address2.length > 0 ? true : false;
		this.trackFormChanges.zip = zip.length > 0 ? true : false;
		this.trackFormChanges.education = education.length > 0 ? true : false;
		this.trackFormChanges.mobile = mobile.length > 0 ? true : false;
		this.trackFormChanges.birth_date = birth_date.length > 0 ? true : false;
		this.trackFormChanges.stay_home = stay_home.length > 0 ? true : false;

		this.showMyInfoViewSave = true;
		this.showProfileSave = true;
		this.onFormChanges()
	}

	filterState(name: string) {
		this.statesArr = [];
		if (name) {
			const obj: any = countries.find((o: any) => o.name === name);
			if (obj) {
				this.statesArr = obj.states;
			}
		}
	}

	get f() {
		return this.profileInfoForm.controls;
	}

	get f1() {
		return this.changePasswordForm.controls;
	}

	async onChangePasswordSubmit() {
		if (!this.changePasswordSubmitted) {
			this.changePasswordSubmitted = true;
		}
		if (this.changePasswordForm.invalid) {
			return;
		}
		
		this.showPasswordSave = true;
		const data: any = this.changePasswordForm.getRawValue();
		data.email = this.currentUser.email;
		if (data.about_me) {
			data.about_me = data.about_me.trim();
		}
		
		this.passwordFormSaveButtonText = 'Saving'
		const res: any = await this._userService.updatePassword(data);
		this.passwordFormSaveButtonText = 'Save'

		if (res && res.status && res.message) {
			this.alertDialogService.alert(res.message, '', '320px');
		}
		if (res && res.status && res.messages && res.messages.length) {
			this.alertDialogService.alert(res.messages[0]['message'], '', '320px');
		}
		this.changePasswordSubmitted = false;
		this.changePasswordForm.reset();
		this.showPasswordSave = true;
	}

	selectTechKnowledgeAndComfortOptions(selectedTechKnowledgeId) {
		this.selectedTechKnowledgeId = selectedTechKnowledgeId;
	}

	selectAtHomeOptions(selectedHome) {
		let stay_home = this.profileInfoForm.get('stay_home').value;
		if (!Array.isArray(stay_home)) {
			stay_home = [];
		}
		const index = stay_home.indexOf(selectedHome);
		if (index === -1) {
			stay_home.push(selectedHome);
		} else {
			stay_home.splice(index, 1);
		}
		this.profileInfoForm.patchValue({ stay_home });
		this.profileInfoForm.markAsDirty(); // Mark the form as dirty
		this.profileInfoForm.updateValueAndValidity(); // Trigger change detection
		this.trackFormChanges.stay_home = stay_home.length > 0 ? true : false;

		this.resetShowProfileBtnName();
	}

	getConvertedDate(d: string) {
		return d ? moment(d, DATE_FORMAT3).format(DATE_FORMAT4) : DATE_FORMAT3;
	}

	toggleDateView(isDateEdit: any) {
		this.profileInfoForm.patchValue({ isDateEdit: !isDateEdit });
		setTimeout(() => {
			const inputEle: any = document.getElementById(`birth_date`);
			if (inputEle) {
				inputEle.focus();
			}
		}, 100);
	}

	nextEvent() {
		if (!this.submitted) {
			this.submitted = true;
		}
		if (this.profileInfoForm.invalid) {
			Object.keys(this.profileInfoForm.controls).forEach(key => {
				if (this.profileInfoForm.controls[key].invalid) {
					console.log(`Field ${key} is invalid`);
				}
			});
			return;
		}
		this.ShowProfile = true
		this.showMyInfoView = false
		const data: any = this.profileInfoForm.getRawValue();
		data.state = typeof data.state == "object" ? data.state.name : data.state;
		this.profileInfoForm.get('about_me').setValidators([Validators.required, SpaceValidator.cannotContainSpace]);
		this.trackFormChanges.about_me = this.profileInfoForm.get('about_me').value.length > 0;
    this.profileInfoForm.get('occupation').setValidators([Validators.required, Validators.minLength(2)]);
		this.trackFormChanges.occupation = this.profileInfoForm.get('occupation').value.length > 0;
		this.profileInfoForm.get('hobbies').setValidators([Validators.required, Validators.minLength(2)]);		
		this.trackFormChanges.hobbies = this.profileInfoForm.get('hobbies').value.length > 0;
		this.profileInfoForm.get('education').setValidators([Validators.required, Validators.minLength(2)]);
		window.scrollTo(0, 0);
	}

	preEvent() {
		this.ShowProfile = false;
		this.showMyInfoView = true;
		this.profileInfoForm.get('occupation').clearValidators();
		this.profileInfoForm.get('hobbies').clearValidators();
		this.profileInfoForm.get('education').clearValidators();
		this.profileInfoForm.get('about_me').clearValidators();
	}

	async onSubmit() {
		if (!this.submitted2) {
			this.submitted2 = true;
		}
		if (!this.submitted) {
			this.submitted = true;
		}
		if (this.profileInfoForm.invalid) {
			this.profileInfoForm.get('about_me').markAsTouched();
			this.profileInfoForm.get('occupation').markAsTouched();
			this.profileInfoForm.get('hobbies').markAsTouched();
			this.profileInfoForm.get('education').markAsTouched();
			return;
		}
		const data: any = this.profileInfoForm.getRawValue();

		delete data?.btnName; // delete button key
		
		data.education = typeof data.education == "object" ? data.education.name : data.education;
		data.state = typeof data.state == "object" ? data.state.name : data.state;
		// data.mobile =  { cnt_code: "+1", num: data.mobile};
		data.state_code = this.state_code
		data.tech_knowledge = typeof data.tech_knowledge == "string" ? parseInt(data.tech_knowledge) : data.tech_knowledge;
		data.stay_home = data.stay_home.join(',');
		// this.authSrv.openCompleteRegModal(this.currentUser);
		
		this.profileInfoForm.patchValue({btnName: 'Saving'})
		await this._mainService.updateUserProfile(this.currentUser._id, data);
		this.profileInfoForm.patchValue({btnName: 'Saved'})
		
		this.zipcodeDialogService.sessionUserLocation.next({city: data?.city, state: data?.state_code ,zip: data?.zip  })
		this.router.navigate(['/user/' + this.currentUser.username], { relativeTo: this.route });
	}

	ngOnDestroy() {
		this.destroy$.next();
		// Now let's also unsubscribe from the subject itself:
		this.destroy$.complete();
	}

	async setState(event) {
		this.state = event.name;
		await this.getZipCode(event);
		// this.validateZip(this.zipCode)
	}

	async getZipCode(zip) {
		//let zip:string = event.target && event.target.value;
		let location: any;
		if (zip && zip.length === 5) {
			this.zipCode = zip;
			const response: any = await this.configurationService.getUserCity(
				zip
			);
			location = response.data[0];
			this.state_code = location.st
			if (location.zip === zip) {
				this.isZipAvailable = false;
				// this.currentUser.state = location.state;
				// this.currentUser.city = location.city;
				// this.currentUser.zip = location.zip;
				// this.updateForm();
				this.profileInfoForm.patchValue({ city: location.city, state: location.state, zip: location.zip });
			}
			else {
				this.isZipAvailable = true;
			}
		}
		else {
			this.isZipAvailable = true;
		}
	}

	onKeyUp(event) {
		this.city = event.target.value;
	}

	validateZip(zip) {
		if (this.zipArr.includes(zip)) {
			this.isZipAvailable = false;
		}
		else {
			this.isZipAvailable = true;
		}
	}

	submit() {
		this.messageSettingsForm.patchValue({btnName: 'Saving'})
		this.configurationService.updateMessagingSettings({ "allow_message": this.messageSettingsForm.get('isMessageValidationEnabled').value })
			.then((res: any) => {
				this.messageSettingsForm.patchValue({'btnName': 'Saved'})
				this.messageSettingsForm.markAsPristine()
			});
	}

	 doGetMessagingSettings() {
		this._userService.getFollowerFollowingCount(this.currentUser.username).then((res: any) => {
			if (res && res.data.allow_message && this.messageSettingsForm) {
				this.messageSettingsForm.patchValue({isMessageValidationEnabled: res.data.allow_message });
			}
			this.showMessagingSettingsSave = true;
		})

		// this.configurationService.updateMessagingSettings().then((res: any) => {
		// 	if (res && res.allow_message) {
		// 		this.messageSettingsForm.get('isMessageValidationEnabled').setValue(res.allow_message)
		// 	}
		// });
	}

	onFormChanges() {
		this.profileInfoForm.valueChanges.subscribe(val => {
			this.trackFormChanges.first_name = val.first_name.length > 0 ? true : false;
			this.trackFormChanges.last_name = val.last_name.length > 0 ? true : false;
			this.trackFormChanges.city = val.city.length > 0 ? true : false;
 			this.trackFormChanges.country = val.country.length > 0 ? true : false;
			this.trackFormChanges.state = val.state.length > 0 ? true : false;
			this.trackFormChanges.about_me = val.about_me && val.about_me.length > 0 ? true : false;
			this.trackFormChanges.occupation = val.occupation && val.occupation.length > 0 ? true : false;
			this.trackFormChanges.hobbies = val.hobbies.length > 0 ? true : false;
			this.trackFormChanges.address = val.address.length > 0 ? true : false;
			this.trackFormChanges.address2 = val.address2.length > 0 ? true : false;
			this.trackFormChanges.zip = val.zip.length > 0 ? true : false;
			this.trackFormChanges.mobile = val.mobile.length > 0 ? true : false;
			this.trackFormChanges.birth_date = val.birth_date.length > 0 ? true : false;
			this.trackFormChanges.stay_home = val.stay_home.length > 0 ? true : false;
		});
	}

	public textLength:any;
	
	textChanged($event: any) {
		this.trackFormChanges.about_me = $event.editor.getLength() > 1 ? true : false;
    if ($event.editor.getLength() > 2000) {
      $event.editor.deleteText(2000, $event.editor.getLength());
    }
		this.textLength = $event.editor.getLength() - 1;
  }
  textChanged1($event: any) {
	this.trackFormChanges.occupation = this.profileInfoForm.get('occupation').value.length > 0;


}
textChanged2($event: any) {
	this.trackFormChanges.hobbies = this.profileInfoForm.get('hobbies').value.length > 0;


}

	educationSelect() {
		const edu = this.profileInfoForm.get('education').value
		this.trackFormChanges.education = edu.name ? true : false;
	}

	usernameTouched() {
	}

	onPasswordFormChanges() {
		this.changePasswordForm.valueChanges.subscribe(val => {

			this.trackFormChanges.oldPassword = val.oldPassword.length > 0 ? true : false;
			this.trackFormChanges.newPassword = val.newPassword.length > 0 ? true : false;
			this.trackFormChanges.confirmPassword = val.confirmPassword.length > 0 ? true : false;

		});
	}

	goToTab(url) {
		this.getLoginUserDetails()
		// const userData = op.get(this.currentUserData, 'username')
		// const currentUserId: any = JSON.parse(localStorage.getItem("user"))
		const username: any = this.currentUser && this.currentUser.username ? this.currentUser.username : '';
		let user: string = ''
		if (PRO_USER_ROLES.indexOf(this.currentUser.role) > -1) {
			user = `/pro/`
		} else {
			user = `/user/`
		}
		this.location.replaceState(`${user}${username}${url}`);
		this.trackFormChanges.about_me = this.profileInfoForm.get('about_me').value.length > 0;

	}

	getLoginUserDetails() {
		this.store.select('loginUser')
			.pipe(takeUntil(this.destroy$))
			.subscribe((res) => {

				this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
				if (this.currentUser) {
					this.city = this.currentUser.city;
					this.state = this.currentUser.state;
					this.zipCode = this.currentUser.zip;
					this.profileUrl = `${environment.DISSCUSSION_LINK}user/${res.data.username}`;
					this.updateForm();
					this.getZipCode(this.zipCode);
				}
			});
	}

	resetMyInfoViewBtnName(){
		this.showMyInfoViewSave = false;
	}

	resetShowProfileBtnName(){
		this.showProfileSave = false;
		this.profileInfoForm.patchValue({btnName: 'Save'})
	}

	listenPasswordFromChange(){
		this.changePasswordForm.valueChanges.subscribe((res: any) => {
			this.showPasswordSave = false;
			this.passwordFormSaveButtonText = 'Save'
		})
	}

	resetMessagingSettingsBtnName(){
		this.showMessagingSettingsSave = false;
		this.messageSettingsForm.patchValue({btnName: 'Save'})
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



