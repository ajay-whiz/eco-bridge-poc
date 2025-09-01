import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import * as op from 'object-path';
import { AuthService } from '../../../_services/auth/auth.service';
// --------------------------- registration
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import * as _ from 'lodash';
import { environment } from '../../../../environments/environment';
import { countries } from '../../../constant/country';
import { MainService } from '../../../_services/main.service';
import { BroadcasterService } from '../../../_services/broadcaster/broadcaster.service';
import { DateValidatorWithDMY, DATE_FORMAT3, DATE_FORMAT4, SpaceValidator } from '../../../constant';
import { ConfigurationService } from "../../../_services/configuration/configuration.service";
import  moment from 'moment';
import { RestrictedWordsValidator } from '../../../validators/restricted-words.validator';

@Component({
  selector: 'app-verify-email',
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.scss'],
  standalone:false
})
export class VerifyEmailComponent implements OnInit {

  public verifyToken: any;
  public email: any;

  // ---------------------------------------------- registration
  public zipArr: any = [];
  public city: string = "";
  public state: string = "";
  public isZipAvailable: Boolean = false;
  public isUsernameTouched: Boolean = true;

  public DISSCUSSION_LINK: any = environment.DISSCUSSION_LINK;
  public profileInfoForm: UntypedFormGroup;
  public submitted: any = false;
  public submitted2: any = false;
  public currentUser: any;
  public currentUserData: any;
  public statesArr: any = [];
  public showMyInfoView: any = false;
  public ShowProfile: any = false
  public profileUrl: any;
  public url: any = {};
  public destroy$: any = new Subject<any>();
  public selectedAtHomeOption: any;
  public selectedtravelDataOption: any;
  public selectedTechKnowledgeId: any;
  public state_code: any
  // public zipArr = [];
  public techKnowledgeAndComfortList: any = [
    { name: "Beginner", value: 1 },
    { name: "Comfortable with computers and mobile", value: 2 },
    { name: "I guide my friends and family", value: 3 },
    { name: "I work with technology", value: 4 },
    { name: "Tech guru", value: 5 }
  ];

  public stayAtHomeList: any = [
    { name: "Nutrition & Weight loss", value: 1 },
    { name: "Beauty and Personal Care", value: 2 },
    { name: "Physical activity (Fitness)", value: 3 },
    { name: "Wellness Lifestyle Real Estate", value: 4 },
    { name: "Mental Wellness", value: 5 },
    { name: "Pet wellness", value: 6 },
    { name: "Integrative Medicine", value: 7 },
    { name: "Wellness tourism", value: 8 },
    { name: "Resorts & Spas", value: 9 },
    { name: "Thermal/Mineral Springs", value: 10 },
    { name: "Workplace Wellness", value: 11 },
    { name: "Precision public health", value: 12 },
    { name: "Philanthropy", value: 13 },
    { name: "Global warming", value: 14 },
    { name: "Wildlife", value: 15 },
    { name: "Renewable planet", value: 16 },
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
    "mobile": false,
    "birth_date": false
  }

  subscription: Subscription;
  newPlaceHolder: any;


  constructor(public router: Router,
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private _auth: AuthService,
    private store: Store<any>,
    private formBuilder: UntypedFormBuilder,
    private _mainService: MainService,
    public broadcaster: BroadcasterService,
    public configurationService: ConfigurationService,
    private authSrv: AuthService) {
    this.activatedRoute.queryParams.subscribe(async (params: any) => {
      this.verifyToken = params.verifyToken;
      this.email = params.email;
    });
    this.createForm();
    this.filterState('United States');
  }

  async verifyEmail() {
    try {
      if (this.verifyToken && this.email) {
        this.spinner.show();
        const res: any = await this._auth.verifyEmailToken(this.verifyToken, this.email);
        this.spinner.hide();
        if (op.get(res, 'status') === 'success') {
          this.showMyInfoView = true;
          // this.router.navigate([`/user/${op.get(res, 'user.username')}/edit-profile`]);
        } else {
          this.router.navigate(['/']);
        }
      } else {
        this.router.navigate(['/']);
      }
    } catch (e) {
      console.error('VerifyEmailComponent -> verifyEmail ::: ', e);
      this.spinner.hide();
      this.router.navigate(['/']);
    }
  }

  // ------------------------ registration

  async ngOnInit() {
    await this.verifyEmail();
    this.getLoginUser();
    this.toggleDateView(false)

    // this.showMyInfoView = true;
    // this.ShowProfile = false
    this.getLoginUserDetails()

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
      first_name: ['', [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
      last_name: ['', [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
      gender: ['', [Validators.required]],
      occupation: [''],
      city: ['', [Validators.required, SpaceValidator.cannotContainSpace]],
      country_code: ['+1'],
      country: ['United States', [Validators.required]],
      state: ['', [Validators.required]],
      about_me: [''],
      hobbies: [''],
      birth_date: ['', [Validators.required, DateValidatorWithDMY.dateValidator]],
      address: ['', [Validators.required]],
      address2: [''],
      zip: ['', [Validators.required, SpaceValidator.cannotContainSpace, Validators.pattern(zip)]],
      mobile: [''],
      isDateEdit: [false],
      tech_knowledge: [''],
      stay_home: [[]], // Initialize as an empty array
      loc_share: [false],
      education: ['']
    });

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
    this.countryWithCode = `${"(" + country_code + ") "}` + country
    this.profileInfoForm.patchValue({
      username, first_name, last_name, email, gender, occupation,
      city, country_code, country, state, about_me, hobbies, address, address2, zip, education, mobile, birth_date, tech_knowledge, stay_home, loc_share
    });
    this.filterState(country);

    this.trackFormChanges.username = username.length > 0 ? true : false;
    this.trackFormChanges.email = email.length > 0 ? true : false;
    this.trackFormChanges.first_name = first_name.length > 0 ? true : false;
    this.trackFormChanges.last_name = last_name.length > 0 ? true : false;
    this.trackFormChanges.city = city.length > 0 ? true : false;
    this.trackFormChanges.country_code = country_code.length > 0 ? true : false;
    this.trackFormChanges.country = country.length > 0 ? true : false;
    this.trackFormChanges.state = state.length > 0 ? true : false;
    this.trackFormChanges.about_me = about_me.length > 0 ? true : false;
    this.trackFormChanges.hobbies = hobbies.length > 0 ? true : false;
    this.trackFormChanges.address = address.length > 0 ? true : false;
    this.trackFormChanges.address2 = address2.length > 0 ? true : false;
    this.trackFormChanges.zip = zip.length > 0 ? true : false;
    this.trackFormChanges.education = education.length > 0 ? true : false;
    this.trackFormChanges.mobile = mobile.length > 0 ? true : false;
    this.trackFormChanges.birth_date = birth_date.length > 0 ? true : false;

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
		this.trackFormChanges.stay_home = stay_home.length > 0 ? true : false;
	}

  getConvertedDate(d: string) {
    return d ? moment(d, DATE_FORMAT3).format(DATE_FORMAT4) : DATE_FORMAT3;
  }

  toggleDateView(isDateEdit: any) {
    this.profileInfoForm.patchValue({ isDateEdit: !isDateEdit });
    setTimeout(() => {
      const inputEle: any = document.getElementById(`first_name`);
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
      return;
    }
    this.ShowProfile = true
    this.showMyInfoView = false
    const data: any = this.profileInfoForm.getRawValue();
    data.state = typeof data.state == "object" ? data.state.name : data.state;
    this.profileInfoForm.get('about_me').setValidators([Validators.required, SpaceValidator.cannotContainSpace])
    this.profileInfoForm.get('occupation').setValidators([Validators.required, Validators.minLength(2)]);
    this.profileInfoForm.get('hobbies').setValidators([Validators.required, Validators.minLength(2)]);
    this.profileInfoForm.get('education').setValidators([Validators.required, Validators.minLength(2)]);
     
    window.scrollTo(0, 0);
  }

  async onSubmit() {
    if (!this.submitted2) {
      this.submitted2 = true;
    }
    if (!this.submitted) {
      this.submitted = true;
    }
    if (this.profileInfoForm.invalid) {
      return;
    }
    const data: any = this.profileInfoForm.getRawValue();
    data.education = typeof data.education == "object" ? data.education.name : data.education;
    data.state = typeof data.state == "object" ? data.state.name : data.state;
    // data.mobile =  { cnt_code: "+1", num: data.mobile};
    data.state_code = this.state_code
    data.tech_knowledge = typeof data.tech_knowledge == "string" ? parseInt(data.tech_knowledge) : data.tech_knowledge;
    data.stay_home = data.stay_home.join(',');
    this.authSrv.openCompleteRegModal(data);
    console.log(this.currentUser);

    console.log(data);

    await this._mainService.updateUserProfile(this.currentUser._id, data);
    // this.router.navigate(['/user/' + this.currentUser.username], { relativeTo: this.route });
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  goToAccountInfo() {
    this.ShowProfile = false;
    this.showMyInfoView = true;
    this.submitted = false;
    this.profileInfoForm.get('about_me').clearValidators();
    this.profileInfoForm.get('about_me').updateValueAndValidity();
    this.profileInfoForm.get('occupation').clearValidators();
    this.profileInfoForm.get('education').clearValidators();
    this.profileInfoForm.get('hobbies').clearValidators();
    this.profileInfoForm.get('occupation').updateValueAndValidity();
    this.profileInfoForm.get('education').updateValueAndValidity();
    this.profileInfoForm.get('hobbies').updateValueAndValidity();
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

  onFormChanges() {
    this.profileInfoForm.valueChanges.subscribe(val => {
      // this.trackFormChanges.email = val.email.length > 0 ? true : false;
      this.trackFormChanges.first_name = val.first_name.length > 0 ? true : false;
      this.trackFormChanges.last_name = val.last_name.length > 0 ? true : false;
      this.trackFormChanges.city = val.city.length > 0 ? true : false;
      // this.trackFormChanges.country_code = val.country_code.length > 0 ? true : false;
      this.trackFormChanges.occupation = val.occupation.length > 0 ? true : false;
      this.trackFormChanges.country = val.country.length > 0 ? true : false;
      this.trackFormChanges.state = val.state.length > 0 ? true : false;
      this.trackFormChanges.about_me = val.about_me.length > 0 ? true : false;
      this.trackFormChanges.hobbies = val.hobbies.length > 0 ? true : false;
      this.trackFormChanges.address = val.address.length > 0 ? true : false;
      this.trackFormChanges.address2 = val.address2.length > 0 ? true : false;
      this.trackFormChanges.zip = val.zip.length > 0 ? true : false;
      this.trackFormChanges.mobile = val.mobile.length > 0 ? true : false;
      this.trackFormChanges.birth_date = val.birth_date.length > 0 ? true : false;
      this.trackFormChanges.stay_home = val.stay_home.length > 0 ? true : false;
    });
  }

  educationSelect() {
    const edu = this.profileInfoForm.get('education').value
    this.trackFormChanges.education = edu.name ? true : false;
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
}
