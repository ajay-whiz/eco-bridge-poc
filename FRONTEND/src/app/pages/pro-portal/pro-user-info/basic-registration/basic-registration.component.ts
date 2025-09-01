import {
  Component,
  ComponentFactoryResolver,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  AbstractControl,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  ValidationErrors,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { Observable, of, Subject } from "rxjs";
import { debounceTime, distinctUntilChanged, mergeMap, switchMap, takeUntil, tap, timeout } from "rxjs/operators";
import { NgxSpinnerService } from "ngx-spinner";
import { GooglePlaceDirective } from "ngx-google-places-autocomplete";
import * as _ from "lodash";
import * as op from "object-path";
import { MustMatch } from "../../../../_helpers/must-match.validator";
import { AuthService } from "../../../../_services/auth/auth.service";
import { AlertDialogService } from "../../../../modal/alert/alert-dialog.service";
import { UserService } from "../../../../_services/user/user.service";
import { BusinessService } from "../../../../_services/business/business.service";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { VerifyEmailService } from "../../../../_services/verify-email/verify-email.service";
import { environment } from "../../../../../environments/environment";
import { SpaceValidator } from "../../../../constant";
import { countries } from "../../../../constant/country";
import { ConfigurationService } from "../../../../_services/configuration/configuration.service";
import { MatDialog } from "@angular/material/dialog";
import { AddNewCategoryComponent } from "../add-new-category/add-new-category.component";
import { RestrictedWordsValidator } from '../../../../validators/restricted-words.validator';
// import { EmailVerificationService } from "../../../../modal/pro-modal/email-verification/email-verification.service";
@Component({
  selector: "app-basic-registration",
  templateUrl: "./basic-registration.component.html",
  styleUrls: ["./basic-registration.component.scss"],
  standalone:false
})
export class BasicRegistrationComponent implements OnInit, OnDestroy {
  @Output() next = new EventEmitter<any>();
  @Output() save = new EventEmitter<any>();
  @Output() pause = new EventEmitter<any>();
  @Input() newUser: any;
  @Input() editUser: any;
  @Input() addLocation: any;
  @Input() currentStep: any;
  @ViewChild("businessName") businessName: ElementRef;
  @ViewChild("placesRef") placesRef: GooglePlaceDirective;
  zipArr: any = [];
  city: "";
  state: "";
  isZipAvailable: Boolean = true;
  disableJobTitle: Boolean = true;
  public tokenDetails: any;
  public lcForm: UntypedFormGroup;
  public lcSubmitted: any = false;
  public brSubmitted: any = false;
  public brForm: UntypedFormGroup;
  public emailResponse: any;
  public destroy$: any = new Subject<any>();
  public selectedSubCat: any;
  public categories = [];
  public proUser: any;
  public business: any;
  public isEmailResend = false;
  public website: any;
  public selectedState: any;
  public websiteError: string = "";
  public statesArr: any = [];
  public businessNames: Observable<any>;
  public businessCategory$: Observable<any>;
  public subcategories: any = [];
  public businessTypes: any[] = [];
  public WP_LINK = `${environment.WP_LINK}`;
  public locationId: any;
  public isShowCatError: boolean;
  public selectedLoc: any;
  public subCategoryExist: boolean = false;
  public showdropdown: boolean = false;
  public showtooltip: boolean = false;
  public changeBusiness: boolean;
  public state_code: any
  public instructions: string =
    "1. Set up your Master Account using the Business name in  your state registration. You can choose from the dropdown if displayed, or you can enter it manually.\n\n 2. If the dropdown returns a long name (for e.g. including city and state), please shorten it to 30 chars or less for optimal display.";
  public mapsAddress: any = {};
  public options: any = {
    componentRestrictions: { country: "US" },
    types: ["establishment"],
  };
  public zipCode: string;
  public jobTypeArr: any = [
    { name: "Business Owner", value: "Owner" },
    { name: "Employee", value: "Employee" },
  ];
  public types = [
    { id: 1, name: 'Physical location', value: 'physical' },
    { id: 2, name: 'Virtual location', value: 'virtual' },
    { id: 3, name: 'Both types', value: 'all' }
  ]
  autoSaveInSeconds: number = 300;
  autoSaveInterval: any
  currentUrl: any
  eventUrl$: any;
  defaultFormValue: any;
  public selectedOfficeType: any = 'physical';
  public showZipCodeSpinner: boolean = false;
  public nextButtonClick: boolean = false;
  public formSaved: boolean = false;
  public categoryError: boolean = false;
  public businessError: boolean = false;
  linkPriviewWebsite = new Subject();
  public saveStatus: string = 'Saving...';
  public isSaveClick: boolean = false;
  public getCategoryLength$;
  public catCreated: boolean = false;
  public catStatus: boolean = false;
  public isNewCategory: boolean = false;
  public isExistCategory: boolean = false;
  public showCategoryError: boolean = false;
  public tempCategoryValue!: string;
  public lastSubmitBtnName!:string;
  // public totalCategory: number;


  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store<any>,
    private spinner: NgxSpinnerService,
    public router: Router,
    public auth: AuthService,
    private proUserService: ProUserService,
    private activatedRoute: ActivatedRoute,
    // private emailVerificationDialogService: EmailVerificationService,
    private _auth: AuthService,
    private userService: UserService,
    private businessService: BusinessService,
    private alertDialog: AlertDialogService,
    private verifyEmailService: VerifyEmailService,
    private configurationService: ConfigurationService,
    public dialog: MatDialog,
  ) {
    this.getCategoryLength$ = this.businessService.getCategoryLength$;
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (params: any) => {
        this.tokenDetails = { token: params.verifyToken, email: params.email };
        this.locationId = op.get(params, "locId");
        // if (this.brForm) {
        //   this.updateLocationData();
        // }
      });
    this.filterState("United States");


    this.currentUrl = router.url
    this.eventUrl$ = this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationStart) {
        this.currentUrl = event.url
      }
    });
  }

  async ngOnInit() {
    console.log('app-basic-registration')
    // this.verifyEmail();
    this.createLoginCredentialsForm();
    this.createBusinessRegistrationForm();
    this.searchBusinessName();
    this.searchBusinessCategory();
    this.getProUser();
    this.getBusinessType();
    const location: any = op.get(this.selectedLoc, "location");
    const city: any = op.get(location, "city");
    const state: any = op.get(location, "state");
    this.zipCode = op.get(location, "zip");
    this.getZipCode(this.zipCode);
    //this.getZipCode(state,'state')
    // Autosave Basic Registration
    this.autoSaveInterval = setInterval(() => { this.autoSaveBasicRegistration() }, this.autoSaveInSeconds * 1000);
    this.auth.getformDataForAutoSave.subscribe(async (res) => {
      if (this.newUser) {
        this.autoSaveBasicRegistration();
        // const payload: any = this.getPayload();
        // payload.phone = { cnt_code: this.phoneNumberCntCode, num: payload.phone };
        // const locationData: any = op.get(op.get(this.business, 'locations', []).find((o: any) => o.is_default), 'location');
        // await this.proUserService.updateProUser(this.proUser._id, op.get(locationData, '_id'), payload);
        // await this.logout();
      }
    })

    this.linkPriviewWebsite.pipe(debounceTime(1500), distinctUntilChanged(), mergeMap((search: any) => {
      this.linkPreview();
      return search
    })).subscribe(() => { });
    this.proUserService.save$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (this.isSaveClick) {
        setTimeout(() => {
          // this.isSaveClick = false;
          this.saveStatus = 'Saved';
        }, 5000);
        if (res) {
          this.saveStatus = 'Saved';
          // this.isExistCategory = true;
        } else {
          this.saveStatus = 'Save failed';
          this.isExistCategory = false;
        }
      }
    });
  }

  pauseEvent() {
    const payload: any = this.getPayload();
    this.checkBusinessAndCategory();
    const validaCat: boolean = this.brForm.controls['category'].value['_id'] || this.isNewCategory;
    if (!payload.name || !validaCat) {
      return true;
    } else {
      if (payload) {
        payload.paused_step = 1;
        payload.phone = { cnt_code: this.phoneNumberCntCode, num: payload.phone };
        this.pause.emit(payload);
      }
    }
  }

  nextEvent() {
    this.lastSubmitBtnName = 'Next'
    const payload: any = this.onBRSubmit();
    if (payload) {
      payload.phone = { cnt_code: this.phoneNumberCntCode, num: payload.phone }
      payload.name = payload.name;
      payload.category = payload.category;
      const location: any = op.get(this.selectedLoc, "location");
      const locID: any = op.get(location, "_id");
      payload.paused_step = 2;
      console.log('called')
      this.next.emit(payload);
    }
  }

  saveEvent() {
    this.lastSubmitBtnName = 'Save'
    const payload: any = this.getPayload();
    const validaCat: boolean = this.brForm.controls['category'].value['_id'] || this.isNewCategory;
    if (!payload.name || !validaCat) {
      return true;
    } else {
      if (payload) {
        this.isSaveClick = true;
        payload.phone = { cnt_code: this.phoneNumberCntCode, num: payload.phone }
        payload.name = payload.name;
        payload.category = payload.category;
        payload.paused_step = 1;
        console.log('called')
        this.save.emit(payload)
      }
    }
  }

  async checkBusinessNameExists(businessName) {
    if (businessName) {
      this.businessError = false;
      try {
        if (businessName.name) {
          await this.proUserService.checkBusinessName({
            name: businessName.name,
          });
        }
      } catch (e) {
        if (op.get(e, "error.message") === "Error: Name already exist") {
          // Need to add pop-up for - Duplicate Business Name
          // let msg: any = "";
          // msg += "This business has already been claimed. ";
          // msg +=
          //   "Please contact our Support team if this business name belongs to you.";
          const response: any = await this.alertDialog.duplicateBusiness('Duplicate Business Name');
          if (response.register) {
            //  No action
          } else {
            this.brForm.patchValue({ name: { _id: "", name: "" } });
            this.businessName.nativeElement.focus();
          }
          // response.afterClosed().subscribe((response) => {

          // })
        } else {
        }
      }
    }
  }


  saveBR() {
    const payload: any = this.onBRSubmit();
    if (payload) {
      this.formSaved = true;
      if (this.editUser) {
        this.brForm.markAsPristine();
        this.brForm.patchValue({ btnName: "Saving" });
        payload.name = payload.name ? payload.name : payload.name._id;
        payload.category = payload.category ? payload.category : payload.category._id;
        payload.phone = { cnt_code: "+1", num: payload.phone };
        this.next.emit(payload);
      } else if (this.addLocation) {
        const newLoc: any = {};
        newLoc.address = payload.address;
        newLoc.address2 = payload.address2;
        newLoc.country = payload.country;
        newLoc.state = payload.state;
        newLoc.city = payload.city;
        newLoc.zip = payload.zip;
        newLoc.phone = { cnt_code: "+1", num: payload.phone };
        this.addNewBusinessLocation(newLoc);
      } else if (!this.addLocation) {
        this.brForm.markAsPristine();
        this.brForm.patchValue({ btnName: "Saving" });
        this.next.emit(payload);
      }
    }
  }

  async updateBusinessLocation(payload: any) {
    try {
      const res: any = await this.businessService.UpdateBusiness(
        this.business._id,
        payload
      );
    } catch (e) {
    }
  }

  async addNewBusinessLocation(payload: any) {
    try {
      const res: any = await this.businessService.addNewBusinessLocation(
        this.business._id,
        payload
      );
      if (op.get(res, "status") === "success") {
        const locId: any = op.get(res, "data.location._id");
        this.router.navigate([`/pro/account/basic-registration/${locId}`]);
      }
    } catch (e) {
    }
  }

  searchBusinessName() {
    this.businessNames = new Observable((observer: any) => {
      observer.next(this.bName.get("name").value);
    }).pipe(
      switchMap((query: string) => {
        if (query) {
          // using github public api to get users by name
          return this.businessService.searchBusinessName(query);
        }
        return of([]);
      })
    );
  }

  addCustomSubCat(cat) {
    return { _id: null, name: cat };
  }

  updateBusinessName() {
    this.brForm.patchValue({
      name: { _id: null, name: this.bName.get("name").value },
    });
  }

  onBusinessNameSelect(event: any): void {
    if (event && event.item) {
      this.brForm.patchValue({ name: event.item });
    }
  }

  searchBusinessCategory() {
    this.businessCategory$ = new Observable((observer: any) => {
      if(this.isExistCategory){
        return;
      }
      observer.next(this.tempbCatName.get("name").value);
    }).pipe(
      debounceTime(500),
      switchMap((query: string) => {
        if (query) {
          // using github public api to get users by name
          this.brSubmitted = false;
          this.isNewCategory = false;
          return this.businessService.searchBusinessCategory(query).pipe(tap((res: any) => {
            // this.totalCategory = res?.length;
          }));
        } else {
          // this.totalCategory = 0;
        }
        return of([]);
      })
    );
  }

  updateBusinessCatName(event) {
    const value = event.target.value;
    const capitalizedValue = this.capitalizeFirstLetters(value);
    this.tempbCatName.get("name")?.setValue(capitalizedValue, { emitEvent: false });
    if(event.key !== 'Tab'){
      this.tempCategoryValue = value;
      this.brForm.patchValue({
        category: { _id: null, name: this.tempbCatName.get("name").value || value },
      });
    }
    this.showCategoryError = false; //TODO: remove
    this.subcategories = [];
    this.isShowCatError = false;
    // if (value == "" || value == undefined) {
    this.subCategoryExist = false;
    this.showdropdown = false;
    this.categoryError = false;
    // this.brForm.controls["subcategory"].setValue({
    //   active: true,
    //   name: "",
    //   _id: "",
    // });
    // }
  }

  capitalizeFirstLetters(input: string): string {
    return input?.replace(/\b\w/g, char => char?.toUpperCase());
  }

  // updateBusinessSubCatName(value) {
  //   this.brForm.patchValue({
  //     subcategory: {
  //       _id: null,
  //       name: this.bSubCatName.get("name").value || value,
  //     },
  //   });
  // }

  // onBusinessCategorySelect(event: any): void {
  //   if (event && event.item) {
  //     this.brForm.patchValue({ category: event.item });
  // this.brForm.patchValue({ subcategory: { "_id": null, "name": null } });
  // this.subcategories = [];
  // this.searchBusinessCategoryForSubCategories(event.item);
  // setTimeout(() => {
  //   event.item.subcategories.forEach((item) => {
  //     this.subcategories.push(item);
  //   });
  //   if (this.subcategories.length == 1) {
  //     this.subcategories = [];
  //   }
  //   if (this.subcategories.length === 0) {
  //     // this.subCategoryExist = true;
  //     this.showdropdown = false;
  //     this.changeBusiness = false;
  //   } else {
  //     // this.subCategoryExist = false;
  //   }
  // }, 1000);
  //   }
  // }

  async searchBusinessCategoryForSubCategories(query) {
    await this.businessService.searchBusinessCategoryList(query.name)
      .then((res: any) => {
        if (res && res.data) {
          if (res.data.length > 0) {
            this.subcategories = res.data[0].subcategories;
          }
        }
      });
  }

  // onBusinessSubCategorySelect(event: any): void {
  //   if (event && event.item) {
  //     this.brForm.patchValue({ subcategory: event.item });
  //   }
  // }

  // subCategoryText() {
  //   this.showdropdown = true;
  // }

  // updateSubCatName(evt) {
  //   if (evt.target.innerText != "") {
  //     var subName = evt.target.innerText;
  //     this.brForm.controls.subcategory.setValue(this.selectedSubCat);
  //     if (
  //       subName == "" ||
  //       subName == undefined ||
  //       subName == "Select sub-category" ||
  //       subName == "No sub-categories available"
  //     ) {
  //       this.subCategoryExist = false;
  //       // this.changeBusiness = false;
  //     } else {
  //       this.subCategoryExist = true;
  //     }
  //     // this.showdropdown = false;
  //   }
  // }

  // onSubCategorySelect(event: any): void {
  //   if (event && event.item) {
  //     this.brForm.patchValue({ subcategory: event.item });
  //   }
  // }

  async getBusinessType() {
    await this.businessService.getBusinessTypes();
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.bussTypes) {
          this.businessTypes = _.sortBy(res.bussTypes, function (item) {
            return item.name === "Service provider" ? 0 : 1;
          });
          this.movebusinessTypes(this.businessTypes, 3, 2);
          this.updateBusinessTypesFA();
        }
      });
  }

  movebusinessTypes(arr, old_index, new_index) {
    if (new_index >= arr.length) {
      let k = new_index - arr.length + 1;
      while (k--) {
        arr.push(undefined);
      }
    }
    arr.splice(new_index, 0, arr.splice(old_index, 1)[0]);
    return arr;
  }

  createLoginCredentialsForm() {
    const email = "[A-Za-z0-9._%-]+@[A-Za-z0-9._%-]+\\.[a-z]{2,3}";
    const passPattern: any =
      /^(?=\D*\d)(?=.*[!@#$.,'"?\/%^&*])(?=[^a-z]*[a-z])(?=[^A-Z]*[A-Z]).{6,30}$/;
    this.lcForm = this.formBuilder.group(
      {
        email: [
          "",
          [Validators.required, Validators.email, Validators.pattern(email)],
        ],
        password: ["", [Validators.required, Validators.pattern(passPattern)]],
        confirm_password: ["", Validators.required],
        captcha: [null, Validators.required],
      },
      {
        validator: MustMatch("password", "confirm_password"),
      }
    );
  }

  onBusinessNameChange(evt) {
    if (evt.target.value.length > 59) {
      this.alertDialog.alert(
        "Please continue registration. Support has been notified. If necessary, we will contact you soon.",
        '',
        '440px',
        "Business name is limited to 60 chars."
      );
    }
  }

  createBusinessRegistrationForm() {
    const zip = /^(?:\d{5},\s?)*\d{5}$/;
    const websitePattern =
      "^(https?://)?(www\\.)?([-a-z0-9]{1,63}\\.)*?[a-z0-9][-a-z0-9]{0,67}[a-z0-9]\\.[a-z]{2,6}(/[-\\w@\\+\\.~#\\?&/=%]*)?$";
    this.brForm = this.formBuilder.group(
      {
        first_name: ['', [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
        last_name: ['', [Validators.required, SpaceValidator.cannotContainSpace, RestrictedWordsValidator.cannotContainRestrictedWords]],
        job_type: [{}, [Validators.required]],
        job_title: ["", []],
        name: this.formBuilder.group({
          _id: [""],
          name: [
            "",
            [
              Validators.required,
              Validators.maxLength(60),
              SpaceValidator.cannotContainSpace,
            ],
          ],
        }),
        category: this.formBuilder.group({
          _id: [""],
          name: [""],
        }),
        tempCategory: this.formBuilder.group({
          _id: [""],
          name: ["", [Validators.required]],
        }),
        subcategory: this.formBuilder.group({
          _id: [""],
          name: [""],
        }),
        types: this.formBuilder.array([]),
        address: ["", [Validators.required, SpaceValidator.cannotContainSpace]],
        address2: ["", []],
        email_verify: [false, []],
        doNotDisplay: ["", []],
        city: ["", [Validators.required, SpaceValidator.cannotContainSpace]],
        state: ["", [Validators.required]],
        country: ["United States", []],
        zip: [
          "",
          [
            Validators.required,
            SpaceValidator.cannotContainSpace,
            Validators.pattern(zip),
          ],
        ],
        phone: ["", [Validators.required]],
        website: ["", [Validators.pattern(websitePattern)]],
        btnName: ["Save", []],
      },
      {
        validator: this.validateJob("job_type", "job_title"),
      }
    );
  }

  validateJob(job_type: string, job_title: string) {
    return (formGroup: UntypedFormGroup) => {
      const type = formGroup.controls[job_type];
      const title = formGroup.controls[job_title];
      if (this.isObject(type.value) || ["Owner", "Employee"].indexOf(type.value) < 0) {
        type.setErrors({ isInvalid: true });
      } else {
        type.setErrors(null);
      }

      if (type.value === "Employee" && !title.value) {
        title.setErrors({ isInvalid: true });
      } else {
        title.setErrors(null);
      }
    };
  }

  isObject(obj) {
    if (typeof obj === 'object') {
      return true;
    } else {
      return false;
    }
  }

  updateLoginCredentialsForm() {
    const email: any =
      this.proUser && this.proUser.email
        ? this.proUser.email.toLowerCase()
        : "";
    this.lcForm.patchValue({ email });
  }

  // updateBusinessRegistrationForm() {

  //   const first_name: any = op.get(this.proUser, "first_name");
  //   const last_name: any = op.get(this.proUser, "last_name");
  //   const job_type: any = op.get(this.proUser, "job_type");
  //   const job_title: any = op.get(this.proUser, "job_title");
  //   const email_verify: any = op.get(this.proUser, "email_verify", false);
  //   const name: any = op.get(this.business, "name", { _id: null, name: "" });
  //   const category: any = op.get(this.business, "category", {
  //     _id: null,
  //     name: "",
  //   });
  //   const subcategory: any = op.get(this.business, "subcategory", "");
  //   const location: any =
  //     !this.addLocation && op.get(this.selectedLoc, "location");
  //   const address: any = op.get(location, "address", "");
  //   const address2: any = op.get(location, "address2", "");
  //   const country: any = op.get(location, "country", "United States");
  //   const state: any = op.get(location, "state", "");
  //   const city: any = op.get(location, "city", "");
  //   const doNotDisplay: any = op.get(location, "hide_address", false);
  //   const phone: any = op.get(location, "phone.num", "");
  //   const zip: any = op.get(location, "zip", "");
  //   const website: any = op.get(this.business, "link", "");

  //   if (job_type === "Employee") {
  //     this.disableJobTitle = false;
  //   }

  //   if (category) {
  //     this.businessService
  //       .searchBusinessCategory(category.name)
  //       .subscribe((val: any) => {
  //         this.categories = val;
  //         this.categories.forEach((val, ind) => {
  //           if (val.name == category.name) {
  //             this.categories[ind].subcategories.forEach((item) => {
  //               this.subcategories.push(item);
  //               if (item._id == subcategory) {
  //                 this.selectedSubCat = item;
  //               }
  //             });
  //           }
  //         });
  //       });
  //   }
  //   if (typeof this.selectedSubCat != "object") {
  //     this.selectedSubCat = subcategory;
  //     this.subCategoryExist = true;
  //   }

  //   this.brForm.patchValue({
  //     first_name,
  //     last_name,
  //     job_type,
  //     job_title,
  //     email_verify,
  //     country,
  //     state,
  //     city,
  //     name,
  //     category,
  //     subcategory,
  //     address,
  //     address2,
  //     phone,
  //     zip,
  //     website,
  //     doNotDisplay,
  //   });
  //   if (country) {
  //     this.filterState(country);
  //   }
  //   if (website) {
  //     this.linkPreview();
  //   }
  //   this.brForm.markAsPristine();
  // }

  phoneNumberCntCode: string = ''
  user_id: any
  patchRegisterationForm(res) {
    const email_verify: any = op.get(this.proUser, "email_verify", false);
    if (res && res.proUser) {
      var regForm = res.proUser;
      if (regForm.business) {
        const first_name: any = regForm.first_name;
        const last_name: any = regForm.last_name;
        const job_type: any = regForm.job_type;
        const job_title: any = regForm.job_title;
        const name: any = regForm.business_name;
        // if (regForm.business.category)
        //   category = (regForm.business.category._id == undefined || regForm.business.category._id == null || regForm.business.category._id == "") ? regForm.business.category : regForm.business.category;

        // const subcategory: any = regForm.business.subcategory ? { "_id": regForm.business.subcategory._id, "name": regForm.business.subcategory.name } : { "_id": null, "name": null };
        this.user_id = regForm._id

        if (job_type === "Employee") {
          this.disableJobTitle = false;
        } else {
          this.disableJobTitle = true;
        }

        // if (typeof this.selectedSubCat != "object") {
        //   this.selectedSubCat = subcategory;
        //   this.subCategoryExist = true;
        // }

        if (job_type === "Employee") {
          this.disableJobTitle = false;
        }

        const addressDetails = regForm.business.locations[0]?.location

        const address: any = addressDetails?.address;
        const address2: any = addressDetails?.address2;
        const country: any = addressDetails?.country;
        const state: any = addressDetails?.state;
        const city: any = addressDetails?.city;
        const doNotDisplay: any = addressDetails?.hide_address == "" ? false : true;
        const phone: any = addressDetails?.phone;
        const zip: any = addressDetails?.zip;
        const types: any = addressDetails?.types;
        const website: any = regForm.business?.link;
        this.phoneNumberCntCode = phone?.cnt_code

        let businessName: any = {
          "_id": null,
          "name": null
        }
        let categoryUpdated: any

        if (regForm.business.name) {
          businessName._id = regForm.business.name._id
          businessName.name = regForm.business.name.name
        } else {
          businessName = null
        }

        if (regForm.business.name) {
          if (regForm.business.name.name) {
            businessName.name = regForm.business.name.name
          }
        }

        if (regForm.business_name) {
          businessName.name = regForm.business
        }

        console.log(this.brForm.value['types'], 'this.brForm.value[]');
        console.log(this.businessTypes, 'this.businessTypes')
        if (regForm.business && this.brForm.value['types'][0]) {
          this.selectedOfficeType = regForm.business.office_type;
        } else {
          this.selectedOfficeType = 'physical';
        }
        this.brForm.patchValue({
          first_name: first_name,
          last_name: last_name,
          job_type: job_type,
          job_title: job_title,
          // subcategory: (regForm.business.subcategory == null || regForm.business.subcategory == undefined || regForm.business.subcategory == "") ? '' : regForm.business.subcategory,
          // types: types,
          address: address,
          address2: address2,
          email_verify: email_verify,
          doNotDisplay: doNotDisplay,
          city: city,
          state: state,
          country: country,
          zip: zip,
          phone: phone?.num,
          website: website
        });

        let businessNameObj: any = regForm.business;
        let tempCategory = businessNameObj?.subcategory ? { _id: businessNameObj?.subcategory?._id, name: this.capitalizeFirstLetters(businessNameObj?.subcategory?.name) } : { _id: businessNameObj?.category?._id, name: this.capitalizeFirstLetters(businessNameObj?.category?.name) };
        let category = { _id: businessNameObj?.category?._id, name: this.capitalizeFirstLetters(businessNameObj?.category?.name) };
        this.brForm.patchValue({
          tempCategory,
          category,
          ...(businessNameObj?.subcategory && { subcategory: tempCategory })
        });
        if (tempCategory?._id) this.isExistCategory = true;

        this.brForm.patchValue({
          name: { _id: regForm?.business?.name?._id, name: (regForm?.business?.name?.name == null || regForm?.business?.name?.name == undefined || regForm?.business?.name?.name == "") ? regForm?.business_name : regForm?.business?.name?.name }
        });

        // this.brForm.patchValue({
        //   subcategory: (subcategory == undefined || subcategory == null) ? { "_id": null, "name": null } : subcategory
        // });

        if (country) {
          this.filterState(country);
        }
        if (website) {
          this.linkPreview();
        }
        this.brForm.markAsPristine();
      } else {
        this.brForm.patchValue({ email_verify });
        this.brForm.markAsPristine();
      }
    } else {
      this.brForm.patchValue({ email_verify });
      this.brForm.markAsPristine();
    }
    this.formSaved = true;
    this.defaultFormValue = this.brForm.value;
  }

  updateLocationData(res) {
    const bLocation: any = op.get(this.business, "locations", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.patchRegisterationForm(res);
    // if (this.editUser) {
    //   this.updateBusinessRegistrationForm();
    // }
  }

  setLinkPrefix() {
    const website: any = this.brForm.get("website").value;
    if (!website) {
      this.brForm.patchValue({ website: "https://www." });
    }
  }

  filterState(name) {
    this.statesArr = [];
    if (name) {
      const obj: any = countries.find((o: any) => o.name === name);
      if (obj) {
        this.statesArr = obj.states;
      }
    }
  }

  get lcF() {
    return this.lcForm.controls;
  }

  get brF() {
    return this.brForm.controls;
  }

  get bTypes(): UntypedFormArray {
    return this.brForm.get("types") as UntypedFormArray;
  }

  get bName(): any {
    return this.brForm.get("name") as any;
  }

  get bCatName(): any {
    return this.brForm.get("category") as any;
  }
  get tempbCatName(): any {
    return this.brForm.get("tempCategory") as any;
  }

  get bSubCatName(): any {
    return this.brForm.get("subcategory") as any;
  }

  updateBusinessTypesFA() {
    // Clear checkbox array
    for (let i = this.bTypes.length - 1; i >= 0; i--) {
      this.bTypes.removeAt(i);
    }
    this.businessTypes.forEach((bt) => {
      this.bTypes.push(
        new UntypedFormControl(op.get(this.business, "types", []).indexOf(bt._id) > -1)
      );
    });

    // by defalut service provider checked EWO-4363
    if (this.newUser) {
      this.bTypes.controls[0].patchValue(true);
    }
  }

  // async basicFormSave() {
  //   if (this.newUser) {
  //     const payload: any = this.getPayload();
  //     payload.name = payload.name.name;
  //     payload.category = payload.category._id;
  //     payload.subcategory = payload.subcategory._id;
  //     if (payload) {
  //       const location: any = op.get(this.selectedLoc, "location");
  //       const locID: any = op.get(location, "_id");
  //       localStorage.setItem(
  //         "basicForm",
  //         localStorage.getItem("basicRegistrationForm")
  //       );
  //       await this.proUserService.updateProUser(
  //         this.proUser._id,
  //         locID,
  //         payload
  //       );
  //       if (!locID) {
  //         await this.auth.getProUser();
  //       }
  //     }
  //   }
  // }

  getBusinessTypeIDs() {
    return this.brForm.value.types
      .map((v, i) => (v ? this.businessTypes[i]._id : null))
      .filter((v) => v !== null);
  }

  async checkUserEmailExist(email: string) {
    const resp: any = await this.userService.checkUserEmailExist(email);
    if (resp && resp.data && resp.data.email === email) {
      this.lcForm.patchValue({ email: "", password: "", confirm_password: "" });
      if (resp.data.email_verify) {
        this.alertDialog.openEmailVerificationModal(resp.data, '', '550px');
      } else {
        this.auth.openConfirmEmailModal(resp.data);
      }
    }
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        console.log('caaled store back')
        if (res && res.proUser) {
          if (this.brForm.get("btnName").value === "Saving") {
            this.brForm.patchValue({ btnName: "Saved" });
          }
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
          // if (
          //   this.business &&
          //   this.business.category &&
          //   this.business.category.subcategories
          // ) {
          //   this.business.subCategory =
          //     this.business.category.subcategories.reduce((a, o) => {
          //       return this.business.subcategory === o._id ? o : a;
          //     }, {});
          // }
          this.updateLoginCredentialsForm();
          this.updateLocationData(res);
        }
      });
  }

  resetBtnName() {
    this.checkBusinessAndCategory();
    this.formSaved = false;
    this.brForm.patchValue({ btnName: "Save" });
    this.isSaveClick = false;
    this.saveStatus = 'Saving...';
  }

  private checkBusinessAndCategory(){
    const validaCat: boolean = this.brForm.controls['category'].value['_id'] || this.isNewCategory;
    const payload: any = this.getPayload();
    if(!validaCat){
      this.categoryError = true;
    } else {
      this.categoryError = false;
    }
    if(!payload.name){
      this.businessError = true;
    } else {
      this.businessError = false;
    }
  }

  resetOfficeLocationType() {
    this.formSaved = false;
    this.brForm.markAsDirty();
    this.brForm.patchValue({ btnName: "Save" });
  }

  async resendEmail() {
    this.isEmailResend = false;
    const data: any = this.lcForm.getRawValue();
    const res: any = await this.verifyEmailService.sendEmailVerification(
      data.email.toLowerCase()
    );
    this.isEmailResend = res && res.status === "success";
  }

  async onLCSubmit() {
    if (!this.lcSubmitted) {
      Object.keys(this.lcForm.controls).forEach((control) => {
        this.lcForm.controls[control].markAsDirty();
      });
      this.lcSubmitted = true;
    }
    // stop here if form is invalid
    if (this.lcForm.invalid) {
      return;
    }
    let requestBody = this.lcForm.getRawValue();
    requestBody.email = requestBody.email.toLowerCase();
    const res: any = await this._auth.signUpPro(requestBody);
    this.emailResponse = res.status;
    if (res && res.status && res.message) {
      this.alertDialog.alert(
        res.message == "Account confirmation email has been sent successfully."
          ? "Check your Inbox and Spam folders for an email from us. Click on 'Confirm email' button to authenticate your email address."
          : res.message,
        '',
        "415px",
        "Email sent"
      );
    }
    if (res && res.status && res.messages && res.messages.length) {
      this.alertDialog.alert(
        res.messages[0]["message"] ==
          "Account confirmation email has been sent successfully."
          ? "Check your Inbox and Spam folders for an email from us. Click on 'Confirm email' button to authenticate your email address."
          : res.messages[0]["message"],
        '',
        "415px",
        "Email sent"
      );
    }
    if (res.status === "success" && res.user) {
      // Todo: enable check mark
    }
  }

  async verifyEmail() {
    try {
      if (this.tokenDetails.token && this.tokenDetails.email) {
        this.spinner.show();
        await this._auth.verifyEmailToken(
          this.tokenDetails.token,
          this.tokenDetails.email.toLowerCase()
        );
        this.router.navigate(['pro/resume-registration']);
        this.spinner.hide();
        // window.location.href = `${environment.SITE_URL}/pro/resume-registration`;
      }
    } catch (e) {
      console.error("ProVerifyEmailComponent -> verifyEmail ::: ", e);
      this.spinner.hide();
      this.auth.logout();
      await this.router.navigate(["/"]);
    }
  }

  getPayload() {
    const formData: any = this.brForm.getRawValue();
    const payload: any = { basic_form: true };
    const validaCat: boolean = this.brForm.controls['category'].value['_id'] || this.isNewCategory;
    payload.first_name = formData.first_name;
    payload.last_name = formData.last_name;
    payload.job_type = formData.job_type ? (Object.keys(formData.job_type).length === 0 ? "" : formData.job_type) : '';
    payload.job_title = formData.job_title;
    payload.name = formData.name.name;
    payload.category = validaCat ? formData.category._id || formData.category.name : '';
    payload.subcategory = validaCat ? formData.subcategory._id || formData.subcategory.name : '';
    payload.types = this.getBusinessTypeIDs();
    payload.address = formData.address;
    payload.address2 = formData.address2;
    payload.city = formData.city;
    payload.state =
      typeof formData.state == "object" ? formData && formData.state && formData.state.name : formData.state;
    payload.country = formData.country ? formData.country : "United States";
    payload.zip = formData.zip;
    payload.hide_address =
      formData.doNotDisplay == "" ? false : formData.doNotDisplay;
    payload.phone = formData.phone;
    // payload.state_code = (this.state_code == undefined || this.state_code == null || this.state_code == "") ? null : this.state_code == null;
    // Location filter is display state_code and zip by nishant on 13/09/2022.EWO-2690
    payload.state_code = this.state_code

    // payload.phone = { cnt_code: "+1", num: formData.phone };
    payload.link = formData.website;
    payload.office_type = payload.types.length > 0 ? this.selectedOfficeType : 'physical'
    return payload;
  }

  onBRSubmit() {
    //  if(this.brF.email_verify.value &&  (this.editUser || this.addLocation)){
    //   this.brForm.patchValue({ name: { _id: this.business.name._id, name: this.business.name.name } });
    //   this.brForm.patchValue({ category: { _id: this.business.name._id, name: this.business.category.name } });
    //  }
    if (!this.brSubmitted) {
      this.brSubmitted = true;
    }
    // stop here if form is invalid
    if (this.brForm.invalid) {
      return;
    }

    if (this.brForm.value['types'][0] && this.selectedOfficeType == null || (!this.brForm.controls['category'].value['_id'] && !this.isNewCategory)) {
      return;
    }
    return this.getPayload();
  }

  // findInvalidControls() {
  //   const invalid = [];
  //   const controls = this.brForm.controls;
  //   for (const name in controls) {
  //     if (controls[name].invalid) {
  //       invalid.push(name);
  //     }
  //   }
  //   return invalid;
  // }

  //   getFormErrors(form: AbstractControl) {
  //     if (form instanceof FormControl) {
  //         // Return FormControl errors or null
  //         return form.errors || null;
  //     }
  //     if (form instanceof FormGroup) {
  //         const groupErrors = form.errors;
  //         // Form group can contain errors itself, in that case add'em
  //         const formErrors = groupErrors ? {groupErrors} : {};
  //         Object.keys(form.controls).forEach(key => {
  //             // Recursive call of the FormGroup fields
  //             const error = this.getFormErrors(form.get(key));
  //             if (error !== null) {
  //                 // Only add error if not null
  //                 formErrors[key] = error;
  //             }
  //         });
  //         // Return FormGroup errors or null
  //         return Object.keys(formErrors).length > 0 ? formErrors : null;
  //     }
  // }

  async linkPreview() {
    try {
      const website: any = this.brForm.get("website").value;
      console.log(website, 'website')
      if (website) {
        const link: any = await this.proUserService.linkPreview({
          link: website,
        });
        if (link && link.data) {
          this.website = link.data;
          this.websiteError = "";
        }
        if (link && link.status == "error") {
          this.websiteError = link.message;
        }
      }
    } catch (e) {
      this.website = null;
    }
  }



  async autoSaveBasicRegistration() {
    // const payload: any = this.autoSubmit();
    console.log('autosave run :>> ');
    const validaCat: boolean = this.brForm.controls['category'].value['_id'] || this.isNewCategory;
    const payload: any = this.getPayload();
    if(!payload.name || !validaCat){
      return true;
    } else {
      if (payload) {
        payload.phone = { cnt_code: this.phoneNumberCntCode, num: payload.phone }
        payload.name = payload.name;
        // payload.category = payload.category;
        // if (payload.subcategory) {
        //   payload.subcategory =
        //     payload.subcategory && payload.subcategory._id
        //       ? payload.subcategory._id
        //       : payload.subcategory.name;
        // }
        const location: any = op.get(this.selectedLoc, "location");
        const locID: any = op.get(location, "_id");
        var regForm = JSON.parse(localStorage.getItem("basicRegistrationForm"));
        if (this.currentStep == 0) {
          payload.paused_step = 1;
        }
        // payload.is_paused = true;
        // payload.paused_step = 2;
  
        // await this.updateProUser(payload);
  
        if (this.newUser) {
          // const payload: any = this.getPayload();
          // if (payload) {
          //   const location: any = op.get(this.selectedLoc, "location");
          //   const locID: any = op.get(location, "_id");
          //   const regForm = {
          //     prouserId: this.proUser._id,
          //     locId: locID,
          //     payload: payload,
          //   };
  
          // austosave
          const location: any = op.get(op.get(this.business, 'locations', []).find((o: any) => o.is_default), 'location');
          // await this.proUserService.updateProUser(this.user_id, op.get(location, '_id'), payload);
  
  
          localStorage.setItem("basicRegistrationForm", JSON.stringify(regForm));
          await this.proUserService.updateProUser(
            this.proUser._id,
            locID,
            payload
          );
          if (!locID) {
            await this.auth.getProUser();
          }
        }
      }
    }
  }


  autoSubmit() {
    //  if(this.brF.email_verify.value &&  (this.editUser || this.addLocation)){
    //   this.brForm.patchValue({ name: { _id: this.business.name._id, name: this.business.name.name } });
    //   this.brForm.patchValue({ category: { _id: this.business.name._id, name: this.business.category.name } });
    //  }
    if (!this.brSubmitted) {
      this.brSubmitted = true;
    }
    return this.getPayload();
  }

  public AddressChange(place: any) {
    // this.mapsAddress = place;
    // var components_by_type = {};
    for (var i = 0; i < place.address_components.length; i++) {
      var c = place.address_components[i];
      if (c.types && c.types.length > 0) {
        this.mapsAddress[c.types[0]] = c;
      }
    }

    const name: any = place.name ? { _id: null, name: place.name } : "";
    const address: any = this.mapsAddress.street_number
      ? this.mapsAddress.street_number.long_name
      : "";
    const address2: any = this.mapsAddress.route
      ? this.mapsAddress.route.long_name +
      (this.mapsAddress.subpremise
        ? " " + this.mapsAddress.subpremise.short_name
        : "")
      : "";
    const country: any = this.mapsAddress.country
      ? this.mapsAddress.country.long_name
      : "United States";
    const state: any = this.mapsAddress.administrative_area_level_1
      ? this.mapsAddress.administrative_area_level_1.long_name
      : "";
    const city: any = this.mapsAddress.locality
      ? this.mapsAddress.locality.long_name
      : "";
    const zip: any = this.mapsAddress.postal_code
      ? this.mapsAddress.postal_code.long_name
      : "";

    const phone: any = place.formatted_phone_number
      ? place.formatted_phone_number
      : "";
    const website: any = place.website ? place.website : "";
    this.filterState("United States");

    this.brForm.patchValue({
      country,
      state,
      city,
      name,
      address,
      address2,
      phone,
      zip,
      website,
    });
    if (website) {
      this.linkPreview();
    }
    this.brForm.markAsPristine();
  }

  showTooltip() {
    this.showtooltip = !this.showtooltip;
    if (this.showtooltip == true) {
      setTimeout(() => {
        this.showtooltip = false;
      }, 10000);
    }
  }

  ngOnDestroy() {
    console.log('ngOnDestroy basic')
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
    // Kill autosave for Basic Registration
    clearInterval(this.autoSaveInterval);
    this.isSaveClick = false;
  }

  async getZipCode(zip: any, area?: any) {
    //let zip:string = event.target && event.target.value;
    let location: any;
    if (zip && zip.trim().length === 5) {
      this.zipCode = zip.trim();
      this.showZipCodeSpinner = true;
      const response: any = await this.configurationService.getUserCity(this.zipCode);
      this.showZipCodeSpinner = false;
      location = response.data[0];
      if (!location) {
        this.resetStateCity();
        this.isZipAvailable = false;
        return;
      }
      this.state_code = location.st;
      if (location.zip == zip) {
        this.isZipAvailable = true;
        this.brForm.patchValue({
          state: location.state,
          city: location.city,
          zip: location.zip,
        });
      } else {
        this.isZipAvailable = false;
      }
    } else {
      if (!zip?.trim()) {
        this.resetStateCity();
      }
      // this.isZipAvailable = false;
    }
  }

  private resetStateCity() {
    this.brForm.controls['state'].reset();
    this.brForm.controls['city'].reset();
  }

  onChangeJobType(jobType) {
    if (jobType === "Employee") {
      this.disableJobTitle = false;
    } else {
      this.brForm.patchValue({
        job_title: "",
      });
      this.disableJobTitle = true;
    }
  }

  onKeyUp(event) {
    this.city = event.target.value;
  }

  handleEditZipCode(event) {
    let zip = event.target.value;
    this.zipCode = zip;
    this.validateZip(zip);
  }

  validateZip(zip) {
    if (this.zipArr.includes(zip)) {
      this.isZipAvailable = true;
    } else {
      this.isZipAvailable = false;
    }
  }

  resetFormValue() {
    this.getProUser();
  }

  async logout() {
    console.log(1285, 'logout')
    try {
      this.spinner.show();
      await this.auth.logout();
      this.spinner.hide();
      this.router.navigate(['/signin']);
    } catch (e) {
      console.error('ProSignUpComponent -> Logout ::: ', e);
    }
  }

  public onAddNewCategory() {
    const categoryValue = this.brForm.controls['tempCategory'].value;
    this.catStatus = true;
    this.businessService.matchCategory(categoryValue.name).subscribe({
      next: (res) => {
        const category = res.results.categories;
        const subCategory = res.results.subcategories;
        const data = category.length ? category[0] : subCategory.length ? subCategory[0] : categoryValue.name;
        this.catStatus = false;
        const dialogRef = this.dialog.open(AddNewCategoryComponent, {
          maxWidth: "500px",
          minWidth: "300px",
          panelClass: "mat-dialog-container-wrapper",
          disableClose: true,
          data: { category: this.brForm.controls['tempCategory'].value, isNew: (!category.length && !subCategory.length) ? true : false }
        });
        dialogRef.afterClosed().subscribe((res: any) => {
          if (res.event == "Next") {
            let category = { "_id": null, "name": data };
            this.isNewCategory = true;
            this.categoryError = false;
            this.showCategoryError = false;
            this.tempCategoryValue = null;
            if (data._id) {
              category = data;
              this.patchCatValue(data);
            } else {
              this.brForm.patchValue({ category: category });
              this.brForm.controls['subcategory'].reset();
            };
            this.brForm.patchValue({ tempCategory: category });
            this.autoSaveBasicRegistration();
            this.isExistCategory = true;
          }
        });
      },
      error: (err) => {
        this.catStatus = false;
      },
    });
  }

  public typeaheadOnSelect(event: any) {
    this.tempCategoryValue = null;

    this.showCategoryError = false;
    const category = event.item;
    this.patchCatValue(category);
  }

  blurCategory() {
    this.showCategoryError = this.tempCategoryValue ? true : false;
  }

  private patchCatValue(category) {
    if (category.category_id) {
      this.brForm.patchValue({
        category: { _id: category.category_id, name: category.category },
        subcategory: { _id: category._id, name: category.name }
      });
    } else {
      this.brForm.patchValue({ category: { _id: category._id, name: category.name } });
      this.brForm.controls['subcategory'].reset();
    }
  }

  public onUndo() {
    const storeCategory = this.proUser._id + 'category';
    this.brForm.controls['category'].reset();
    localStorage.removeItem(storeCategory);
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
