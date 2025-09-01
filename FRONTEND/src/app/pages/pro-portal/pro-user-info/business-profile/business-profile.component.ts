import { AlertDialogService } from './../../../../modal/alert/alert-dialog.service';
import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import { UntypedFormBuilder, UntypedFormGroup, Validators } from "@angular/forms";
import  moment from "moment";
import * as op from "object-path";
import {
  DATE_FORMAT,
  DATE_FORMAT2,
  DATE_FORMAT5,
  DateValidator,
  LaunchDateValidator,
  SpaceValidator,
} from "../../../../constant";
import { countries } from "../../../../constant/country";
import { AuthService } from "../../../../_services/auth/auth.service";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { ActivatedRoute, Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { ProUserConditionsTableComponent } from "../pro-user-conditions-table/pro-user-conditions-table.component";
import { ProUserServicesTableComponent } from "../pro-user-services-table/pro-user-services-table.component";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { QuillEditorComponent } from "ngx-quill";
import { NgxSpinnerService } from "ngx-spinner";
import { ProUserServicesCommaSeparetedComponent } from "../pro-user-services-comma-separeted/pro-user-services-comma-separeted.component";
import { ProUserConditionsCommaSeparetedComponent } from "../pro-user-conditions-comma-separeted/pro-user-conditions-comma-separeted.component";
import { map, takeUntil } from "rxjs/operators";
import { state } from "../../../../constant/state";
import { DecimalPipe } from '@angular/common';

@Component({
  selector: "app-business-profile",
  templateUrl: "./business-profile.component.html",
  styleUrls: ["./business-profile.component.scss"],
  standalone:false
})
export class BusinessProfileComponent implements OnInit, AfterViewInit, OnDestroy {
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Output() pause = new EventEmitter<any>();
  @Output() save = new EventEmitter<any>();
  @Input() newUser: any;
  @Input() editUser: any;
  @Input() currentStep: any;
  public proUser: any;
  public bpSubmitted: any;
  public location: any;
  public state: any;
  public businessProfileForm: UntypedFormGroup;
  public destroy$: any = new Subject<any>();
  private business: any;
  public statesArr: any[];
  public locationId: any;
  public selectedLoc: any;
  public aboutMe:number;
  public hours:number = 0;
  public businessHistory:number = 0;
  public whatsDifferentAboutOurServices:number = 0;
  public service:number = 0;
  public problemsSolvedAndConditionsTreated:number = 0;
  public academicQualifications: number = 0;
  public disabledSerivceCommaSelected: boolean = false;
  public disabledSerivceTableSelected: boolean = false;
  public disabledConditionCommaSelected: boolean = false;
  public disabledConditionTableSelected: boolean = false;
  services: any[] = [];
  showServicesTitle: boolean = true;
  conditions_treated: any[] | any;
  showConditionsTitle: boolean = true;
  isServiceUpdated: boolean = false;
  isConditionTreatedUpdated: boolean = false;
  fragment: any;
  autoSaveBusinessFormInSeconds: number = 300;
  autoSaveBusinessFormInterval: any
  quillConfig={
    toolbar: {
      container: [
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ],
    }
  };
  public nextButtonClick: boolean = false;
  public isPriceValid: boolean = false;
  public selectedServiceType: any = '';
  public selectedConditionType: any = '';
  public formSaved: boolean = false;
  public commaSeparatedServices: string = '';
  public commaSeparatedCondition: string = '';
  public servicePayloadData: any;
  public conditionPayloadData: any;
  public isServiceCommaUpdated: boolean = false;
  public isConditionCommaUpdated: boolean = false;
  public serviceErrorShow: boolean =  false;
  public conditionErrorShow: boolean = false;
  public interval: any;
  public isAcademicCredentialsInvalid: boolean = false;
  public saveStatus: string = 'Saving...';
  public isSaveClick: boolean = false;
  public types= [
    { id: 1, name: 'Per treatment', value: 'treatment', disabled: false},
    { id: 2, name: 'Per visit', value: 'visit', disabled: true },    
    { id: 3, name: 'Per month', value: 'month', disabled: true },
    { id: 4, name: 'Per year', value: 'year', disabled: true }
  ];
  public selectedOfficeType: any = null;

  constructor(
    private store: Store<any>,
    private activatedRoute: ActivatedRoute,
    public auth: AuthService,
    public dialog: MatDialog,
    private proUserService: ProUserService,
    private formBuilder: UntypedFormBuilder,
    private spinner: NgxSpinnerService,
    private router: Router,
    private alertDialog: AlertDialogService,
    private decimal: DecimalPipe
  ) {
    this.isServiceUpdated = false;
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.locationId = op.get(params, "locId");
        if (this.businessProfileForm) {
          this.updateLocationData();
        }
      });

    this.autoSaveBusinessFormInterval = setInterval(() => { this.autoSaveBusinessForm() }, this.autoSaveBusinessFormInSeconds * 1000);
  }

  public stateList = [
    { state: 'Washington', state_code: "WA" }
  ];
  // public stateList = state; 

  async autoSaveBusinessForm() {
    const payload: any = this.onBPSubmit(true);
    payload.isServiceUpdated = this.isServiceUpdated;
    payload.isConditionTreatedUpdated = this.isConditionTreatedUpdated;
    if (payload) {
      payload.is_paused = true;
      await this.updateProUser(payload);
    }
  }

  async updateProUser(data) {
    const location: any = op.get(op.get(this.business, 'locations', []).find((o: any) => o.is_default), 'location');
    await this.proUserService.updateProUser(this.proUser._id, op.get(location, '_id'), data);
  }

  ngOnInit() {
    console.log('app-business-profile');
    this.createBusinessProfile();
    this.getProUser();
    this.activatedRoute.fragment.subscribe(fragment => { this.fragment = fragment; });
    this.auth.getformDataForAutoSave.subscribe(async (res) => {
      if(this.newUser){
        const payload: any = this.getPayload();
        if(this.currentStep == 1){
          payload.paused_step = 2;
        }
        if(payload.certificates?.length != 0){
          const certificateList = payload.certificates.split(",");
          for(let i=0; i < certificateList?.length; i++){
            if(certificateList[i].trimStart().length > 12){
              payload.certificates = '';
            }
          }
        }
        const locationData: any = op.get(op.get(this.business, 'locations', []).find((o: any) => o.is_default), 'location');
        await this.saveServiceValue(payload);
        await this.saveCondititonValue(payload);
        if(this.proUser.business_name){
          await this.proUserService.updateProUser(this.proUser._id, op.get(locationData, '_id'), payload);
        }
        // await this.logout();
      }
    })
    this.proUserService.save$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (this.isSaveClick) {
        setTimeout(() => {
          this.saveStatus = 'Saved';
        }, 5000);
        if (res) {
          this.saveStatus = 'Saved';
        } else {
          this.saveStatus = 'Save failed';
        }
      }
    });
    this.f['from'].valueChanges.subscribe((control)=>{
      this.addComma('from')
    });
    this.f['to'].valueChanges.subscribe((control)=>{
      this.addComma('to')
    });
  }

  ngAfterViewInit(): void {
    document.getElementById(this.fragment)?.scrollIntoView(false);
    // document.getElementById(this.fragment).scrollIntoView({behavior: 'smooth' , block: 'start'});
  }


  toggleDateView(isDateEdit: any) {
    this.businessProfileForm.patchValue({ isDateEdit: !isDateEdit });
    if(this.businessProfileForm.get("launch").invalid){
      const launch = moment(this.businessProfileForm.get("launch").value, DATE_FORMAT5).format(DATE_FORMAT);
      this.businessProfileForm.patchValue({
        launch: (launch !== 'Invalid date' && !this.businessProfileForm.get("launch").invalid)? launch : this.businessProfileForm.get("launch").value
      })
    }

    setTimeout(() => {
      const inputEle: any = document.getElementById(`launch`);
      if (inputEle) {
        inputEle.focus();
      }
    }, 100);
  }

  getConvertedDate(d: string) {
    const date = d ? moment(d, DATE_FORMAT).format(DATE_FORMAT2) : DATE_FORMAT;
    const finalDate = date !== 'Invalid date' ? date : d;
    return finalDate;
  }
  createBusinessProfile() {
    const numPattern = "^[0-9]*$";
    const zip = /^(?:\d{5},\s?)*\d{5}$/;
    this.businessProfileForm = this.formBuilder.group({
      email: ["", []],
      name: ["", ''],
      tagline: ["", [Validators.maxLength(80)]],
      launch: ["", [Validators.required, LaunchDateValidator.dateValidator]],
      license_state: [{value: 'WA', disabled: true}, []],
      license: ["", [Validators.maxLength(20)]],
      certificates: ["",[Validators.maxLength(60)]],
      description: [
        "",
        [
          Validators.required,
          // Validators.maxLength(2000),
          SpaceValidator.cannotContainSpace,
        ],
      ],
      history: ["", [
        // Validators.maxLength(1000)
      ]],
      diff_services: [
        "",
        [
          Validators.required,
          // Validators.maxLength(595),
          SpaceValidator.cannotContainSpace,
        ],
      ],
      services: [
        "",
        [
          Validators.required,
          // Validators.maxLength(1000),
          SpaceValidator.cannotContainSpace,
        ],
      ],
      solutions: ["", [
        Validators.required,
        SpaceValidator.cannotContainSpace,
      ]],
      hours: ["", [
        // Validators.maxLength(500)
      ]],
      from: ["", [Validators.required]],
      to: ["", [Validators.required]],
      priceBasis: [null, [Validators.required]],
      // zips: [
      //   "",
      //   [
      //     Validators.required,
      //     SpaceValidator.cannotContainSpace,
      //     Validators.pattern(zip),
      //   ],
      // ],
      isDateEdit: [false],
      btnName: ["Save", []],
    });

  }

  onPaste(event: ClipboardEvent) {
    if(event.clipboardData.types[0] !== 'Files'){
      event.preventDefault();
      const plainText = event.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, plainText);
    }
  }

  updateForm(res?) {

    const locationData = this.proUser.business.locations[0]?.location
    const email: any = op.get(this.proUser, "email", "123");
    const name: any = op.get(this.business, "name.name", "456");
    const tagline: any = op.get(this.business, "tagline", "");
    let launch: any = op.get(this.business, "launch", "");
    if (launch) {
      launch = moment(launch).format(DATE_FORMAT);
    }
    const license: any = op.get(this.location, "license", "");
    const license_state: any = op.get(this.location, "license_state", "") == "" ? null :  op.get(this.location, "license_state", "");
    const description: any = op.get(this.location, "description", "");
    const history: any = op.get(this.location, "history", "");
    const diff_services: any = op.get(this.location, "diff_services", "");
    const services: any = op.get(this.location, "about_services", "");
    const solutions: any = op.get(this.location, "about_solutions", "");
    const hours: any = locationData?.hours;
    // const zips: any = op.get(this.location, "zips", "").toString();
    const from: any = this.removeComma(locationData?.price_range.from);
    const to: any = this.removeComma(locationData?.price_range.to);
    const priceBasis: any = locationData?.price_range.priceBasis;

    this.businessProfileForm.patchValue({
      email,
      name,
      tagline,
      launch,
      license,
      description,
      history,
      diff_services,
      services,
      solutions,
      hours,
      // zips,
      from,
      to,
      priceBasis
      // license_state
    });
    this.businessProfileForm.markAsPristine();
    this.formSaved = true;
  }

  user_id: any
  patchRegisterationForm(res) {
    const email: any = op.get(this.proUser, "email", "");
    const name: any = op.get(this.business, "name.name", "");
    if (res && res.proUser) {
      var regFormData = res.proUser
      var regFormBusiness = regFormData.business
      if (regFormBusiness) {
        var regForm = regFormBusiness.locations[0]?.location
        // if (JSON.parse(localStorage.getItem("BusinessProfileForm"))) {
        //   var regForm = JSON.parse(
        //     localStorage.getItem("BusinessProfileForm")
        //   ).payload;
        // this.user_id = regForm._id

        const tagline: any = op.get(this.business, "tagline", "");
        let launch: any = op.get(this.business, "launch", "");
        if (launch) {
          launch = moment(launch).format(DATE_FORMAT);
        }
        const license: any =
          this.proUser.business.locations[0]?.location.license;
        const license_state: any = 
          this.proUser.business.locations[0]?.location?.license_state !== "" ? this.proUser.business.locations[0]?.location?.license_state : null;
        const description: any =
          this.proUser.business.locations[0]?.location?.description;
        const history: any =
          this.proUser.business.locations[0]?.location?.history;
        const diff_services: any =
          this.proUser.business.locations[0]?.location?.diff_services;
        const hours: any = this.proUser.business.locations[0]?.location.hours;
        // const zips: any = this.proUser.business.locations[0].location.zip;
        const from: any =
          this.proUser.business.locations[0]?.location?.price_range?.from;
        const to: any =
          this.proUser.business.locations[0]?.location?.price_range?.to;
        let priceBasis: any =
          this.proUser.business.locations[1]?.location?.price_range?.priceBasis;
          priceBasis = priceBasis ? priceBasis : 'treatment';
        const services: string =
          this.proUser.business.locations[0]?.location?.about_services;
        const solutions: string =
          this.proUser.business.locations[0]?.location?.about_solutions;
        const certificates: string = 
          this.proUser.business.locations[0]?.location?.certificates;
        this.businessProfileForm.patchValue({
          email,
          name,
          tagline,
          launch,
          license,
          description,
          history,
          diff_services,
          hours,
          // zips,
          from,
          to,
          services,
          solutions,
          certificates,
          priceBasis
          // license_state
        });
        const editors = [
          {
            type:'description',
            value:description
          },
          {
            type:'history',
            value:history
          },
          {
            type:'diff_services',
            value:diff_services
          },
          {
            type:'hours',
            value:hours
          },
          {
            type:'services',
            value:services
          },
          {
            type:'solutions',
            value:solutions
          }
        ];
        editors.forEach(element => {
          this.handelRemainigTextOnInit(element.type,element.value)
        });
        this.businessProfileForm.markAsPristine();
      } else {
        this.businessProfileForm.patchValue({ email, name });
        this.businessProfileForm.markAsPristine();
      }
    }
    this.formSaved = true;
  }

  private handelRemainigTextOnInit(type:string,event:any){
    switch (type) {
      case 'description':
        this.aboutMe = this.charLength(event);
        break;
      case 'history':
        this.businessHistory = this.charLength(event);
        break;
      case 'diff_services':
        this.whatsDifferentAboutOurServices = this.charLength(event);
        break;
      case 'hours':
        this.hours = this.charLength(event);
        break;
      case 'services':
        this.service = this.charLength(event);
        break;
      case 'solutions':
        this.problemsSolvedAndConditionsTreated = this.charLength(event);
        break;
    }
  }
  // const tagline: any = regForm.tagline;
  // let launch: any = regForm.launch;
  // if (launch) {
  //   launch = moment(launch).format(DATE_FORMAT);
  // }
  // const license: any = regForm.license;
  // const description: any = regForm.description;
  // const history: any = regForm.history;
  // const diff_services: any = regForm.diff_services;
  // const services: any = regForm.about_services;
  // const solutions: any = regForm.solutions;
  // const hours: any = regForm.hours;
  // // const zips: any = regForm.zips;
  // const from: any = regForm.price_range;
  // const to: any = regForm.price_range;
  // this.businessProfileForm.patchValue({
  //   email: email,
  //   name: name
  // });
  // this.businessProfileForm.patchValue({
  //   tagline: tagline,
  //   launch: launch
  // });
  // this.businessProfileForm.patchValue({
  //   license: license,
  //   description: description
  // });
  // this.businessProfileForm.patchValue({
  //   history: history,
  //   diff_services: diff_services
  // });
  // this.businessProfileForm.patchValue({
  //   services: services,
  //   solutions: solutions,
  //   hours: hours,
  //   // zips,
  //   from: from.from,
  //   to: to.to
  // });
  // this.businessProfileForm.markAsPristine();


  // email: ["", []],
  //   name: ["", ''],
  //   tagline: ["", [Validators.maxLength(80)]],
  //   launch: ["", [Validators.required, DateValidator.dateValidator]],
  //   license: ["", [Validators.maxLength(20)]],
  //   description: [
  //     "",
  //     [
  //       Validators.required,
  //       Validators.maxLength(2000),
  //       SpaceValidator.cannotContainSpace,
  //     ],
  //   ],
  //   history: ["", [Validators.maxLength(1000)]],
  //   diff_services: [
  //     "",
  //     [
  //       Validators.required,
  //       Validators.maxLength(595),
  //       SpaceValidator.cannotContainSpace,
  //     ],
  //   ],
  //   services: [
  //     "",
  //     [
  //       Validators.required,
  //       Validators.maxLength(1000),
  //       SpaceValidator.cannotContainSpace,
  //     ],
  //   ],
  //   solutions: ["", [Validators.maxLength(500)]],
  //   hours: ["", [Validators.maxLength(500)]],
  //   from: ["", [Validators.required]],
  //   to: ["", [Validators.required]],


  // else {
  //   if (this.editUser) {
  //     const tagline: any = op.get(this.business, "tagline", "");
  //     let launch: any = op.get(this.business, "launch", "");
  //     if (launch) {
  //       launch = moment(launch).format(DATE_FORMAT);
  //     }
  //     const license: any =
  //       this.proUser.business.locations[0].location.license;
  //     const description: any =
  //       this.proUser.business.locations[0].location.description;
  //     const history: any =
  //       this.proUser.business.locations[0].location.history;
  //     const diff_services: any =
  //       this.proUser.business.locations[0].location.diff_services;
  //     const hours: any = this.proUser.business.locations[0].location.hours;
  //     // const zips: any = this.proUser.business.locations[0].location.zip;
  //     const from: any =
  //       this.proUser.business.locations[0].location.price_range.from;
  //     const to: any =
  //       this.proUser.business.locations[0].location.price_range.to;
  //     const services: string =
  //       this.proUser.business.locations[0].location.about_services;
  //     const solutions: string =
  //       this.proUser.business.locations[0].location.about_solutions;
  //     this.businessProfileForm.patchValue({
  //       email,
  //       name,
  //       tagline,
  //       launch,
  //       license,
  //       description,
  //       history,
  //       diff_services,
  //       hours,
  //       // zips,
  //       from,
  //       to,
  //       services,
  //       solutions
  //     });
  //     this.businessProfileForm.markAsPristine();
  //   }

  updateLocationData(res = null) {
    const bLocation: any = op.get(this.business, "locations", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.location = op.get(this.selectedLoc, "location");
    this.patchRegisterationForm(res);
    // this.businessProfileForm.markAsPristine();

    this.servicePayloadData = {
      location_id:  this.location?._id,
      show_title:  this.showServicesTitle,
      services: this.services
    }

    this.conditionPayloadData = {
      location_id: this.location?._id,
      show_title: this.showConditionsTitle,
      solutions: this.conditions_treated
    }
  }

  get f() {
    return this.businessProfileForm.controls;
  }

  getLocationId() {
    const bLocation: any = op.get(this.business, "locations", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.location = op.get(this.selectedLoc, "location");
    this.locationId = op.get(this.location, "_id");
  }

  
  serviceTable() {
    if(this.selectedServiceType != 'table') return
    this.getLocationId();
    // const services = this.services.filter((res: any) => {
    //   return res?.service?.commaValue == false
    // });

    const dataObj = {
      locID: this.locationId,
      services: this.services,
      showTitle: this.showServicesTitle
    };

    const dialogRef = this.dialog.open(ProUserServicesTableComponent, {
      maxWidth: "830px",
      minWidth: "830px",
      panelClass: "mat-dialog-container-wrapper",
      data: dataObj,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result.event === "Next") {
        console.log(result, 'result')
        this.isServiceUpdated = true;
        this.services = [];
        this.services = result.data.services;
        this.servicePayloadData = result.data;
        this.showServicesTitle = Boolean(result.showTitle);
        if((this.services?.length == 0 && this.selectedServiceType == 'table') || (this.commaSeparatedServices?.length == 0 && this.selectedServiceType == 'csv')){
          this.serviceErrorShow = true;
        } else {
          this.serviceErrorShow = false;
        }
        this.resetBtnName();
        // if(result.data.length > 0){
        //   this.disabledSerivceCommaSelected = true;
        //   this.disabledSerivceTableSelected = false;
        // } else {
        //   this.disabledSerivceCommaSelected = false;
        //   this.disabledSerivceTableSelected = false;
        // }
      } else if (result.event === "Cancel" || result.event === "Pause") {
        this.isServiceUpdated = false;
        // if(this.services.length > 0){
        //   this.disabledSerivceCommaSelected = true;
        //   this.disabledSerivceTableSelected = false;
        // } else {
        //   this.disabledSerivceCommaSelected = false;
        //   this.disabledSerivceTableSelected = false;
        // }
      } else {
        this.isServiceUpdated = false;
      }
    });
  }

  serviceCommaSeparated(){
    if(this.selectedServiceType != 'csv') return
    this.getLocationId();
    const dataObj = {
      locID: this.locationId,
      services: this.commaSeparatedServices,
    };

    const dialogRef = this.dialog.open(ProUserServicesCommaSeparetedComponent, {
      width: "700px",
      panelClass: "mat-dialog-container-wrapper",
      disableClose: true,
      data: dataObj
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if(res.event == "Next"){
        // this.updateProUser({csv_services: res.data});
        this.commaSeparatedServices = res.data;
        this.isServiceCommaUpdated = true;
        console.log(res.data, 'res.data called')
        if((this.services?.length == 0 && this.selectedServiceType == 'table') || (this.commaSeparatedServices?.length == 0 && this.selectedServiceType == 'csv')){
          this.serviceErrorShow = true;
        } else {
          this.serviceErrorShow = false;
        }
        this.resetBtnName();
        // if(res.data.length > 0) {
        //   this.disabledSerivceCommaSelected = false;
        //   this.disabledSerivceTableSelected = true;
        // } else {
        //   this.disabledSerivceCommaSelected = false;
        //   this.disabledSerivceTableSelected = false;
        // }
      } else if(res.event == "Cancel"){
        this.isServiceCommaUpdated = false;
        // if(this.services.length > 0){
        //   this.disabledSerivceCommaSelected = false;
        //   this.disabledSerivceTableSelected = true;
        // } else {
        //   this.disabledSerivceCommaSelected = false;
        //   this.disabledSerivceTableSelected = false;
        // }
      } else {
        this.isServiceCommaUpdated = false;
      }
    })
  }

  charLength(control: any): number {
		const value = control && control.replace(/<\/?[^>]+(>|$)/g, "");
		return value && value.length ? value.length : 0;
	}

  textChanged($event: any, limit:number,type:string) {
    if ($event.editor.getLength() > limit) {
      $event.editor.deleteText(limit, $event.editor.getLength());
    }
    this.handelRemainigText(type,$event)
  }

  private handelRemainigText(type:string,$event:any){
    switch (type) {
      case 'aboutMe':
        this.aboutMe = $event.editor.getLength() - 1;
        break;
      case 'businessHistory':
        this.businessHistory = $event.editor.getLength() - 1;
        break;
      case 'whatsDifferentAboutOurServices':
        this.whatsDifferentAboutOurServices = $event.editor.getLength() - 1;
        break;
      case 'hours':
        this.hours = $event.editor.getLength() - 1;
        break;
      case 'services':
        this.service = $event.editor.getLength() - 1;
        break;
      case 'problemsSolvedAndConditionsTreated':
        this.problemsSolvedAndConditionsTreated = $event.editor.getLength() - 1;
        break;
    }
  }

  conditionTable() {
    console.log(this.selectedConditionType ,' selectedConditionType');
    if(this.selectedConditionType != 'table') return;
    this.getLocationId();
    // const conditions_treated = this.conditions_treated.filter((res: any) => {
    //   return res?.solution?.commaValue == false
    // })
    const dataObj = {
      locID: this.locationId,
      conditions: this.conditions_treated,
      showTitle: this.showConditionsTitle
    };
    const dialogRef = this.dialog.open(ProUserConditionsTableComponent, {
      maxWidth: "830px",
      minWidth: "830px",
      panelClass: "mat-dialog-container-wrapper",
      data: dataObj,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result && result.event == "Next") {
        // const conditions = result.data && result.data.map((c) => ({ ...c, solution: { name: c.solution } }))
        this.isConditionTreatedUpdated = true;
        // this.conditions_treated = conditions ? conditions : [];
        this.conditions_treated = [];
        this.conditions_treated = result.data.solutions;
        this.showConditionsTitle = Boolean(result.showTitle);
        this.conditionPayloadData = result.data;
        if((this.conditions_treated?.length == 0 && this.selectedConditionType == 'table') || (this.commaSeparatedCondition?.length == 0 && this.selectedConditionType == 'csv')){
          this.conditionErrorShow = true;
        } else {
          this.conditionErrorShow = false;
        }
        this.resetBtnName();
        // if(result.data.length > 0){
        //   this.disabledConditionCommaSelected = true;
        //   this.disabledConditionTableSelected = false;
        // } else {
        //   this.disabledConditionCommaSelected = false;
        //   this.disabledConditionTableSelected = false;
        // }
      } else if (result && (result.event == "Cancel" || result.event == "Pause")) {
        this.isConditionTreatedUpdated = false;
        // if(this.conditions_treated.length > 0){
        //   this.disabledConditionCommaSelected = true;
        //   this.disabledConditionTableSelected = false;
        // } else {
        //   this.disabledConditionCommaSelected = false;
        //   this.disabledConditionTableSelected = false;
        // }
      } else {
        this.isConditionTreatedUpdated = false;
      }
    });
  }

  conditionCommaSeparated(){
    if(this.selectedConditionType != 'csv') return;
    this.getLocationId();
    const dataObj = {
      locID: this.locationId,
      conditions: this.commaSeparatedCondition,
    };
      const dialogRef = this.dialog.open(ProUserConditionsCommaSeparetedComponent, {
      width: "700px",
      panelClass: "mat-dialog-container-wrapper",
      disableClose: true,
      data: dataObj
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if(res.event == "Next"){
        // this.updateProUser({csv_conditions: res.data});
        this.commaSeparatedCondition = res.data;
        this.isConditionCommaUpdated = true;
        if((this.conditions_treated?.length == 0 && this.selectedConditionType == 'table') || (this.commaSeparatedCondition?.length == 0 && this.selectedConditionType == 'csv')){
          this.conditionErrorShow = true;
        } else {
          this.conditionErrorShow = false;
        }
        this.resetBtnName();
        // if(res.data.length > 0 ){
        //   this.disabledConditionCommaSelected = false;
        //   this.disabledConditionTableSelected = true;
        // } else {
        //   this.disabledConditionCommaSelected = false;
        //   this.disabledConditionTableSelected = false;
        // }
      } else if(res.event == "Cancel"){
        this.isConditionCommaUpdated = false;
        // if(this.conditions_treated.length){
        //   this.disabledConditionCommaSelected = false;
        //   this.disabledConditionTableSelected = true;
        // } else {
        //   this.disabledConditionCommaSelected = false;
        //   this.disabledConditionTableSelected = false;
        // }
      } else {
        this.isConditionCommaUpdated = false;
      }
    })
  }

  resetBtnName(isPrice?:boolean) {
    this.formSaved = false;
    this.businessProfileForm.patchValue({ btnName: "Save" });
    this.saveStatus = 'Saving...';
    this.isSaveClick = false;
    if(isPrice){
      this.handelPrice();
    }
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res: any) => {
        console.log(res.proUser, 'store called')
        if (res && res.proUser) {
          if (this.businessProfileForm.get("btnName").value === "Saving") {
            this.businessProfileForm.patchValue({ btnName: "Saved" });
          }
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
          this.services =
            this.business &&
            this.business.locations &&
            this.business.locations[0]?.location?.services;
          this.conditions_treated =
            this.business &&
            this.business.locations &&
            this.business.locations[0]?.location.conditions_treated;
          this.showConditionsTitle = this.business &&
            this.business.locations &&
            this.business.locations[0]?.location.show_conditions_treated_title;
          this.showServicesTitle = this.business &&
            this.business.locations &&
            this.business.locations[0]?.location.show_services_title
          this.filterState("United States");

          this.selectedServiceType = this.business?.locations?.[0]?.location?.csv_services_option ? this.business?.locations?.[0]?.location?.csv_services_option : 'table';
          this.selectedConditionType = this.business?.locations?.[0]?.location?.csv_conditions_option ? this.business?.locations?.[0]?.location?.csv_conditions_option : 'table';

          this.checkSeriveIsCommaOrTable(this.business);
          this.checkConditionIsCommaOrTable(this.business);
          this.nextButtonClick = false;
          this.updateLocationData(res);
        }
      });
  }

  checkSeriveIsCommaOrTable(business: any){
    if ( !business ) { return; }
    this.services = business?.locations?.[0]?.location?.services;
    if(this.services && this.services?.length){
      this.services = this.services.filter((res: any) => {
        return res?.service?.commaValue == false
      });
    }
    this.commaSeparatedServices = business?.locations?.[0]?.location?.csv_services ? business?.locations?.[0]?.location?.csv_services : this.commaSeparatedServices;
    // if ( business.locations && business.locations[0] && business.locations[0].location){
    //   if ( business.locations[0].location.csv_services && business.locations[0].location.csv_services.length > 0) {
    //     this.services = business.locations[0].location.csv_services;
    //     this.disabledSerivceCommaSelected = false;
    //     this.disabledSerivceTableSelected = true;
    //   } else if ( business.locations[0].location.csv_services == "" && business.locations[0].location.csv_services.length === 0) {
    //     if ( business && business.locations && business.locations[0].location.services ) {
    //       if ( business.locations[0].location.services &&
    //          business.locations[0].location.services.length > 0 && 
    //          business.locations[0].location.services[0].service ) {
    //         this.services = this.business && this.business.locations && this.business.locations[0].location.services;
    //         this.disabledSerivceCommaSelected = true;
    //         this.disabledSerivceTableSelected = false;
    //       } else {
    //         this.services = [];
    //         this.disabledSerivceCommaSelected = false;
    //         this.disabledSerivceTableSelected = false;
    //       }
    //     }
    //   } else {
    //     if ( business.locations[0].location.services &&
    //       business.locations[0].location.services.length > 0 && 
    //       business.locations[0].location.services[0].service ) {
    //      this.services = this.business && this.business.locations && this.business.locations[0].location.services;
    //      this.disabledSerivceCommaSelected = true;
    //      this.disabledSerivceTableSelected = false;
    //    } else {
    //       this.services = [];
    //      this.disabledSerivceCommaSelected = false;
    //      this.disabledSerivceTableSelected = false;
    //    }
    //   }
    // }
  }

  checkConditionIsCommaOrTable(business: any){
    if ( !business ) { return; }
    
    this.commaSeparatedCondition = business?.locations?.[0]?.location?.csv_conditions ? business?.locations?.[0]?.location?.csv_conditions : this.commaSeparatedCondition;
    this.conditions_treated = business?.locations?.[0]?.location?.conditions_treated;
    if(this.conditions_treated && this.conditions_treated?.length){
      this.conditions_treated = this.conditions_treated.filter((res: any) => {
        return res?.solution?.commaValue == false
      });
    }
    // if ( business.locations && business.locations[0] && business.locations[0].location){
    //   if ( business.locations[0].location.csv_conditions && business.locations[0].location.csv_conditions.length > 0) {
    //     this.commaSeparatedCondition = business.locations[0].location.csv_conditions;
    //     this.disabledConditionCommaSelected = false;
    //     this.disabledConditionTableSelected = true;
    //   } else if ( business.locations[0].location.csv_conditions == "" && business.locations[0].location.csv_conditions.length === 0) {
    //     if ( business && business.locations && business.locations[0].location.conditions_treated ) {
    //       if ( business.locations[0].location.conditions_treated.length > 0 && 
    //         business.locations[0].location.conditions_treated[0].solution) {
    //           this.conditions_treated =
    //           this.business &&
    //           this.business.locations &&
    //           this.business.locations[0].location.conditions_treated;
    //         this.disabledConditionCommaSelected = true;
    //         this.disabledConditionTableSelected = false;
    //       } else {
    //         this.conditions_treated = [];
    //         this.disabledConditionCommaSelected = false;
    //         this.disabledConditionTableSelected = false;
    //       }
    //     }
    //   } else {
    //     if ( business.locations[0].location.conditions_treated.length > 0 && 
    //       business.locations[0].location.conditions_treated[0].solution) {
    //         this.conditions_treated =
    //         this.business &&
    //         this.business.locations &&
    //         this.business.locations[0].location.conditions_treated;
    //       this.disabledConditionCommaSelected = true;
    //       this.disabledConditionTableSelected = false;
    //     } else {
    //       this.conditions_treated = [];
    //       this.disabledConditionCommaSelected = false;
    //       this.disabledConditionTableSelected = false;
    //     }
    //   }
    // }
  }

  filterState(name) {
    this.statesArr = [];
    if (name) {
      const obj: any = countries.find((o: any) => o.name === name);
      if (obj) {
        this.statesArr = obj.states;
      }
      this.state = this.statesArr.find(
        (o: any) => o.name === op.get(this.location, "state")
      );
    }
  }

  async previousEvent() {
    this.bpSubmitted = false;
    const payload: any = this.getPayload();
    if (payload) {
      payload.paused_step = 1;
      this.nextButtonClick = false;
      if(!this.checkCertificatesModel()){
        this.bpSubmitted = true;
        return;
      }

      await this.saveServiceValue(payload);
      await this.saveCondititonValue(payload);
      this.previous.emit(payload);
    }
  }

  async pauseEvent() {
    const payload: any = this.getPayload();
    if (payload) {
      
      payload.paused_step = 2;

      if(payload && payload?.certificates?.length != 0){
        const certificateList = payload?.certificates?.split(",");
        for(let i=0; i < certificateList?.length; i++){
          if(certificateList[i].trimStart().length > 12){
            payload.certificates = '';
          }
        }
      }

      await this.saveServiceValue(payload);
      await this.saveCondititonValue(payload);
      this.pause.emit(payload);
    }
  }

  async saveEvent() {
    const payload: any = this.getPayload();
    if (payload) {
      this.isSaveClick = true;
      payload.paused_step = 2;

      if(payload && payload?.certificates?.length != 0){
        const certificateList = payload?.certificates?.split(",");
        for(let i=0; i < certificateList?.length; i++){
          if(certificateList[i].trimStart().length > 12){
            payload.certificates = '';
          }
        }
      }

      await this.saveServiceValue(payload);
      await this.saveCondititonValue(payload);
      this.save.emit(payload);
    }
  }

  private handelPrice(){
    if(+this.removeComma(this.f['from'].value) < +this.removeComma(this.f['to'].value) && +this.removeComma(this.f['from'].value) != 0 && +this.removeComma(this.f['from'].value) >= 0 && +this.removeComma(this.f['from'].value) != +this.removeComma(this.f['to'].value)){
      this.isPriceValid = true;
      return true;
    } else {
      this.isPriceValid = false;
      return false;
    }
  }

  async nextEvent() {
    const payload: any = this.onBPSubmit();
    console.log(this.nextButtonClick, 'nextButtonClick bussiness')
    if (payload && !this.nextButtonClick && this.handelPrice()) {
      payload.isServiceUpdated = this.isServiceUpdated;
      payload.isConditionTreatedUpdated = this.isConditionTreatedUpdated;
      payload.paused_step = 3;
      this.nextButtonClick = true;
      await this.saveServiceValue(payload);
      await this.saveCondititonValue(payload);
      this.next.emit(payload);
    }
    else {
      return
    }
  }

  async saveBP() {
    const payload: any = this.onBPSubmit();
    payload.isServiceUpdated = this.isServiceUpdated;
    payload.isConditionTreatedUpdated = this.isConditionTreatedUpdated;
    if (payload && +this.removeComma(this.f['from'].value) < +this.removeComma(this.f['to'].value) && +this.removeComma(this.f['from'].value) != 0 && +this.removeComma(this.f['from'].value) >= 0 && +this.removeComma(this.f['from'].value) != +this.removeComma(this.f['to'].value)) {
      this.businessProfileForm.markAsPristine();
      this.businessProfileForm.patchValue({ btnName: "Saving" });
      this.formSaved = true;
      await this.saveServiceValue(payload);
      await this.saveCondititonValue(payload);
      this.next.emit(payload);
    }
    else {
      return
    }
  }

  async autoSave() {
    if (this.newUser) {
      const payload: any = this.getPayload();
      if (payload) {
        const location: any = op.get(this.selectedLoc, "location");
        const locID: any = op.get(location, "_id");
        const regForm = {
          prouserId: this.proUser._id,
          locId: locID,
          payload: payload,
        };
        localStorage.setItem("BusinessProfileForm", JSON.stringify(regForm));
        // await this.proUserService.updateProUser(this.proUser._id, locID, payload);
      }
    }
  }

  formatString(field, str) {
    let strArray = str.split("\n");
    strArray = strArray.filter((item) => {
      return item !== "";
    });
    const format = strArray.join("\n").split(",, ").join(",");
    switch (field) {
      case "services":
        this.businessProfileForm.patchValue({ services: format });
        break;
      case "solutions":
        this.businessProfileForm.patchValue({ solutions: format });
        break;
      case "hours":
        this.businessProfileForm.patchValue({ hours: format });
        break;
      default:
      // code block
    }
  }

  getPayload() {
    const formData: any = this.businessProfileForm.getRawValue();
    console.log(formData.launch, 'formData.launch');
    const formValue = this.businessProfileForm.value
    formData.price_range = { from: this.removeComma(formData.from), to: this.removeComma(formData.to), priceBasis: formData.priceBasis};
    formData.profile_form = true;
    formData.launch = moment(formData.launch, DATE_FORMAT).valueOf();
    formData.services = this.services;
    formData.about_services = formValue.services;
    formData.about_solutions = formValue.solutions;
    formData.solutions = this.conditions_treated;
    formData.csv_services_option = this.selectedServiceType == '' ? undefined : this.selectedServiceType;
    formData.csv_conditions_option = this.selectedConditionType == '' ? undefined : this.selectedConditionType;
    return formData;
  }

  onBPSubmit(autosave: boolean = false) {
    if (!autosave) {
      if (!this.bpSubmitted) {
        this.bpSubmitted = true;
      }
      // stop here if form is invalid
      if ((this.services?.length == 0 && this.selectedServiceType == 'table') || (this.commaSeparatedServices?.length == 0 && this.selectedServiceType == 'csv')) {
        this.serviceErrorShow = true;
      } else {
        this.serviceErrorShow = false;
      }
      if (this.selectedConditionType == 'none') {
        this.conditionErrorShow = false
      } else {
        if ((this.conditions_treated?.length == 0 && this.selectedConditionType == 'table') || (this.commaSeparatedCondition?.length == 0 && this.selectedConditionType == 'csv')) {
          this.conditionErrorShow = true;
        } else {
          this.conditionErrorShow = false;
        }
      }
      this.checkCertificatesModel();
      if (this.businessProfileForm.invalid || this.serviceErrorShow || this.conditionErrorShow || (!autosave ? !this.checkCertificatesModel() : false)) {
        return;
      }
    }
    return this.getPayload();
  }

  async logout() {
    console.log(760, 'logout')
    try {
      this.spinner.show();
      await this.auth.logout();
      this.spinner.hide();
      this.router.navigate(['/signin']);
    } catch (e) {
      console.error('business-profile -> Logout ::: ', e);
    }
  }

  checkCommaorTable(data: any, isComma: boolean){
    if(isComma){
     if(data.length > 0){
      this.disabledSerivceCommaSelected = false;
      this.disabledSerivceTableSelected = true;
     } else {
      this.disabledSerivceCommaSelected = false;
      this.disabledSerivceTableSelected = false;
     }
    } else {
      if(data.length > 0){
        this.disabledSerivceCommaSelected = true;
        this.disabledSerivceTableSelected = false;
      } else {
        this.disabledSerivceCommaSelected = false;
        this.disabledSerivceTableSelected = false;
      }
    }
  }

  selectServiceConditionOption(event: any, type: any){
    this.resetBtnName();
    if(type ===  'service'){
      if(!event.target.checked) {
        setTimeout(() => {
          this.selectedServiceType = event.target.value;
        }, 100)
      }
      console.log(event, type, 'event, type');
      this.selectedServiceType = event.target.checked ? event.target.value : '';
      if(this.selectedServiceType == 'table'){
        this.serviceErrorShow = this.services?.length == 0 ? true : false;
      } else if(this.selectedServiceType == 'csv') {
        this.serviceErrorShow = this.commaSeparatedServices.length == 0 ? true : false;
      }
    }
    if(type === 'condition'){
      if(!event.target.checked){
        setTimeout(() => {
          this.selectedConditionType = event.target.value;
        }, 100)
      }
      this.selectedConditionType = event.target.checked ? event.target.value : '';
      if(this.selectedConditionType == 'none'){
        this.conditionErrorShow = false;
      }
      else if(this.selectedConditionType == 'table'){
        this.conditionErrorShow = this.conditions_treated?.length == 0 ? true : false;
      } else if(this.selectedConditionType == 'csv'){
        this.conditionErrorShow = this.commaSeparatedCondition?.length == 0 ? true : false;
      }

    }
  }

  async saveServiceValue(payload: any){
    if(payload.csv_services_option == 'table' && this.isServiceUpdated){
      await this.proUserService.updateProUserServices(this.servicePayloadData);
      this.isServiceUpdated = false;
    } else if(payload.csv_services_option == 'csv' && this.isServiceCommaUpdated){
      await this.updateProUser({csv_services: this.commaSeparatedServices}); 
      this.isServiceCommaUpdated = false;
    }
  }

  async saveCondititonValue(payload: any){
    if(payload.csv_conditions_option == 'table' && this.isConditionTreatedUpdated){
      await this.proUserService.updateProUserConditions(this.conditionPayloadData);
      this.isConditionTreatedUpdated = false;
    } else if(payload.csv_conditions_option == 'csv' && this.isConditionCommaUpdated){
      await this.updateProUser({csv_conditions: this.commaSeparatedCondition}); 
      this.isConditionCommaUpdated = false;
    }
  }

  checkCertificatesName(){
    if(this.interval){
      clearTimeout(this.interval);
    } 
    this.interval = setTimeout(() => {
      this.checkCertificatesModel(false);
    }, 1200)
  }

  checkCertificatesModel(showAlert: boolean = true){
    const str = this.businessProfileForm.value.certificates;
    if(str?.length != 0){
      const certificateList = str?.split(",");
      for(let i=0; i < certificateList?.length; i++){
        if(certificateList[i]?.trimStart()?.length > 12){
          this.isAcademicCredentialsInvalid = true;
          if(showAlert){
            this.showCertificateInvalidAlert();
          }
          return false;
        } else {
          this.isAcademicCredentialsInvalid = false;
        }
      }
    }
    return true;
  }

  showCertificateInvalidAlert(){
    this.alertDialog.alert('This field only accepts comma separated credentials. Example: MS, LMHC, LPC, SUDP, ICGC If you need room for sentences, please use the Business Description field.', '','460px', 'Enter credentials only' );
  }

  private addComma(control){
    this.f[control].valueChanges.pipe(
      map(value => {
        const parts = value?.toString().split(".");
        if (parts && parts.length) {
          parts[0] = this.decimal?.transform(parts[0]?.replace(/,/g, ''));
          return parts?.join('.');
        }
      })
    ).subscribe(v => this.f[control].setValue(v, { emitEvent: false }));
  }

  private removeComma(value){
    let rangeVal = value?.replace(/,/g, '');
    return rangeVal;
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
    clearInterval(this.autoSaveBusinessFormInterval);
    clearTimeout(this.interval);
    this.isSaveClick = false;
  }
}
