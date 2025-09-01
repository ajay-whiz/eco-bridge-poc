import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from "@angular/core";
import { FormArray, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from "@angular/forms";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import * as op from "object-path";

import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { ActivatedRoute, Router } from "@angular/router";
import { CustomvalidationService } from "../../../../_helpers/customvalidation.service";
import { NgxSpinnerService } from "ngx-spinner";
import { AuthService } from "../../../../_services/auth/auth.service";
import { takeUntil } from "rxjs/operators";

@Component({
  selector: "app-social-media",
  templateUrl: "./social-media.component.html",
  styleUrls: ["./social-media.component.scss"],
  standalone:false
})
export class SocialMediaComponent implements OnInit, OnDestroy {
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Output() pause = new EventEmitter<any>();
  @Output() save = new EventEmitter<any>();

  @Input() newUser: any;
  @Input() editUser: any;
  @Input() currentStep: any;
  public socialMediaForm: UntypedFormGroup;
  public smSubmitted: any;
  public proUser: any;
  private business: any;
  public destroy$: any = new Subject<any>();
  public locationId: any;
  public selectedLoc: any;
  public submitted: boolean;
  public socialLinkLength: number;
  public socialLinkArr: any[] = [
    { name: "Facebook", src: "assets/img/social-icons/facebook.svg" },
    { name: "X", src: "assets/img/social-icons/twiiter.svg" },
    { name: "LinkedIn", src: "assets/img/social-icons/linkdin.svg" },
    { name: "Instagram", src: "assets/img/social-icons/instagram.svg" },
    { name: "YouTube", src: "assets/img/social-icons/youtube.svg" },
    { name: "Pinterest", src: "assets/img/social-icons/pinterest.svg" },
    { name: "WhatsApp", src: "assets/img/social-icons/whatsapp.svg" },
    { name: "Telegram", src: "assets/img/social-icons/telegram.svg" },
    { name: "Reddit", src: "assets/img/social-icons/reddit.svg" },
    { name: "Threads", src: "assets/img/social-icons/threads.svg" },
  ];
  firstAccountConfirm: any = "";
  secondAccountConfirm: any = "";
  thirdAccountConfirm: any = "";
  fourthAccountConfirm: any = "";
  fifthAccountConfirm: any = "";
  sixthAccountConfirm: any = "";
  firstAccount: boolean = false;
  secondAccount: boolean = false;
  thirdAccount: boolean = false;
  fourthAccount: boolean = false;
  fifthAccount: boolean = false;
  sixthAccount: boolean = false;
  firstAccountDuplicate: boolean = false;
  secondAccountDuplicate:boolean = false;
  thirdAccounntDuplicate: boolean = false;
  fourthAccountDuplicate: boolean = false;
  fifthAccountDuplicate:boolean = false;
  sixthAccounntDuplicate: boolean = false;
  autoSaveSocialMediaFormInSeconds: number = 300
  autoSaveSocialMediaFormInterval: any
  formIsInvalid: boolean = false;
  formSaved: boolean = false;
  public saveStatus: string = 'Saving...';
  public isSaveClick: boolean = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    private formBuilder: UntypedFormBuilder,
    private store: Store<any>,
    private proUserService: ProUserService,
    private customValidator: CustomvalidationService,
    private spinner: NgxSpinnerService,
    public auth: AuthService,
    public router: Router
  ) {
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.locationId = op.get(params, "locId");
        if (this.socialMediaForm) {
          this.updateLocationData();
        }
      });
    this.autoSaveSocialMediaFormInterval = setInterval(() => { this.autoSaveSocialMediaForm() }, this.autoSaveSocialMediaFormInSeconds * 1000);
    this.submitted = false;
  }

  async autoSaveSocialMediaForm() {
    const payload: any = this.onAutoSaveSMSubmit();
    if (payload) {
      this.submitted = false;
      if(this.currentStep == 2){
        payload.paused_step = 3;
      }
      // this.socialMediaForm.markAsPristine();
      this.socialMediaForm.patchValue({ btnName: "Saving" });
      if (this.editUser) {
        setTimeout(() => {
          this.socialMediaForm.patchValue({ btnName: "Saving" });
        }, 500);
      }
      payload.is_paused = true;
      if(this.proUser.business_name){
        await this.updateProUser(payload);
      }
    }
  }

  onAutoSaveSMSubmit(){
    this.createPayloadForAutoSave();
    const formData: any = this.socialMediaForm.getRawValue();
    if (formData.social_links.length > 0 || this.socialLinkLength > 0) {
      return { social_links: formData.social_links, social_form: true };
    }
    else {
      return { social_links: formData.social_links, social_form: true };
    }
  }

  async updateProUser(data) {
    const location: any = op.get(op.get(this.business, 'locations', []).find((o: any) => o.is_default), 'location');
    await this.proUserService.updateProUser(this.proUser._id, op.get(location, '_id'), data);
  }

  ngOnInit() {
    console.log('app-social-media');
    this.createSocialMediaForm();
    this.getProUser();
    // this.createSocialMediaFormData();

    this.auth.getformDataForAutoSave.subscribe(async (res) => {
      await this.autoSaveSocialMediaForm();
      // await this.logout();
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

  }

  // slChangeEvent() {
  //   const selectedSL: any = this.socialMediaForm.get('selectedSL');
  //   let social_links = op.get(this.selectedLoc, 'location.social_links', selectedSL.value);
  //   if (op.get(this.selectedLoc, 'location.social_links')) {
  //     social_links = social_links.filter((o) => selectedSL.value.indexOf(o.name) > -1);
  //     this.updateSocialLinks(social_links);
  //   }
  // }
  slChangeEvent(val, i, isValid) {
    if (!this.submitted) {
      if (isValid) {
        const selectedSL: any = this.socialMediaForm.get(val);
        const social_links: any = op.get(
          this.selectedLoc,
          "location.social_links",
          this.socialLinkArr
        );
        let filterSL: any = [];
        if (social_links.length) {
          filterSL = social_links.filter(
            (o) => selectedSL.value.indexOf(o.name.toLowerCase()) > -1
          );
          if (filterSL.length > 0) {
            let isadded: boolean = false;
            social_links.forEach((val) => {
              if (val.seq == i) {
                val.link = selectedSL.value;
                isadded = true;
              }
            });
            if (!isadded) {
              social_links.push({
                name: filterSL[0].name,
                link: selectedSL.value,
                seq: i,
              });
            }
          } else {
            filterSL = this.socialLinkArr.filter(
              (o) => selectedSL.value.indexOf(o.name.toLowerCase()) > -1
            );
            let isadded: boolean = false;

            social_links.forEach((val) => {
              if (val.seq == i) {
                isadded = true;

                val.link = selectedSL.value;
                val.name = filterSL[0].name;
              }
            });
            if (!isadded) {
              if (social_links.length == i) {
                social_links.push({
                  name: filterSL[0].name,
                  link: selectedSL.value,
                  seq: i,
                });
              }
              else {
                social_links.push({
                  name: filterSL[0].name,
                  link: selectedSL.value,
                  seq: social_links.length,
                });
              }
            }
          }
          for (let i = this.smF.length - 1; i >= 0; i--) {
            this.smF.removeAt(i);
          }
          social_links.forEach((o: any, i: any) => {
            this.smF.push(this.createSocialMediaFormData(o, i));
          });
        } else {
          filterSL = this.socialLinkArr.filter(
            (o) => selectedSL.value.indexOf(o.name.toLowerCase()) > -1
          );
          if (filterSL.length > 0) {
            filterSL[0].link = selectedSL.value;
            if (this.smF.value.length == i) {
              filterSL[0].seq = i;
            } else {
              filterSL[0].seq = this.smF.value.length;
            }
          }
          this.updateSocialLinks(filterSL);
        }
      } else {
      //   var invalid;
      //   const social_links: any = op.get(
      //     this.selectedLoc,
      //     "location.social_links",
      //     this.socialLinkArr
      //   );
      //   console.log(social_links, 'social_links')
      //   console.log(this.smF, 'this.smF')
      //   for (let i = this.smF.length - 1; i >= 0; i--) {
      //     this.smF.removeAt(i);
      //   }
      //   social_links.forEach((val, j) => {
      //     if (val.seq == i) {
      //       invalid = j;
      //     }
      //   });
      //   social_links.splice(invalid, 1);
      //   social_links.forEach((val, j) => {
      //     if (j >= invalid) {
      //       val.seq = j;
      //     }
      //   });
      //   this.updateSelectedSL()
      //   social_links.forEach((o: any, i: any) => {
      //     this.smF.push(this.createSocialMediaFormData(o, i));
      //   });
      //   this.smF.value.forEach((val, i) => {
      //     this.matchAccountUrl(val.link, i + 1);
      //   });
      //   for (var j = 0; j < 3; j++) {
      //     if (this.smF.value.length < j + 1) {
      //       this.matchAccountUrl("", j + 1);
      //     }
      //   }
      }
    }
  }

  updateForm() {
    this.updateSocialLinks();
    this.updateSelectedSL();
    this.socialMediaForm.markAsPristine();
  }

  get smF() {
    return this.socialMediaForm.get("social_links") as UntypedFormArray;
  }

  createSocialMediaForm() {
    this.socialMediaForm = this.formBuilder.group({
      social_links: this.formBuilder.array([]),
      selectedSL: [],
      btnName: ["Save", []],
      link1: [""],
      link2: [""],
      link3: [""],
      link4: [""],
      link5: [""],
      link6: [""],
    });
  }

  createSocialMediaFormData(social_link?: any, seq?: any): UntypedFormGroup {
    return this.formBuilder.group({
      _id: op.get(social_link, "_id", null),
      name: [<any>op.get(social_link, "name", "")],
      link: [
        <any>op.get(social_link, "link", ""),
        Validators.compose([
          this.customValidator.patternValidator(social_link.name),
        ]),
      ],
      seq: <any>op.get(social_link, "seq", seq),
    });
  }
  // addIconToFormArray(name: string, i: number, event) {
  //   if (event.target.checked) {
  //     let o = {
  //       _id: null,
  //       name: name,
  //       link: "",
  //       seq: i + 1,
  //     };
  //     let socialValues = this.socialMediaForm.value.social_links;
  //     if (socialValues.filter((link) => link.name == name).length == 0) {
  //       this.smF.push(this.createSocialMediaFormData(o, i + 1));
  //       this.socialMediaForm.value.social_links.sort((a, b) =>
  //         a.seq > b.seq ? 1 : -1
  //       );
  //       let prevoiusValues = JSON.stringify(
  //         this.socialMediaForm.value.social_links
  //       );
  //       for (let i = this.smF.length - 1; i >= 0; i--) {
  //         this.smF.removeAt(i);
  //       }
  //       let jsonValues = JSON.parse(prevoiusValues);
  //       jsonValues.forEach((obj, index) => {
  //         this.smF.push(this.createSocialMediaFormData(obj, index + 1));
  //       });
  //     }
  //   } else {
  //     let socialValues = this.socialMediaForm.value.social_links;
  //     let findedIndex = socialValues.findIndex((link) => link.name == name);
  //     if (findedIndex != -1) this.smF.removeAt(findedIndex);
  //   }
  // }
  updateSocialLinks(sl?: any) {
    // Clear form array
    const social_links: any = sl
      ? sl
      : op.get(this.selectedLoc, "location.social_links", []);
    if (sl != undefined) {
      this.smF.value.forEach((val, i) => {
        if (val.seq == sl[0].seq) {
          this.smF.removeAt(i);
        }
      });
      if (social_links.length) {
        social_links.forEach((o: any, i: any) => {
          this.smF.push(this.createSocialMediaFormData(o));
        });
      }
    } else {
      for (let i = this.smF.length - 1; i >= 0; i--) {
        this.smF.removeAt(i);
      }
      social_links.forEach((o: any, i: any) => {
        this.smF.push(this.createSocialMediaFormData(o));
      });
      localStorage.setItem("socialLink", JSON.stringify(social_links))
    }
    this.smF.markAsPristine();
    this.smF.value.forEach((val, i) => {
      this.matchAccountUrl(val.link, i + 1)
    })
    for (var i = 0; i < 3; i++) {
      if (this.smF.value.length < i + 1) {
        this.matchAccountUrl('', i + 1)
      }
    }
  }

  clearForm() {
    this.createSocialMediaForm()
    this.selectedLoc.location.social_links = [];
    for (var i = 0; i < 3; i++) {
      this.matchAccountUrl('', i + 1)
    }
    this.updateSelectedSL()
  }

  updateSelectedSL() {
    const selectedSL: any[] = [];
    let link1, link2, link3, link4, link5, link6;
    const social_links: any = op.get(
      this.selectedLoc,
      "location.social_links",
      []
    );
    if (social_links.length) {
      social_links.forEach((o: any, i) => {
        i == 0 ? (link1 = o.link) : i == 1 ? (link2 = o.link) : i == 2 ? (link3 = o.link) : i == 3 ? (link4 = o.link) : i == 4 ? (link5 = o.link) : (link6 = o.link);
        selectedSL.push(o.name);
      });
    }
    this.formSaved = true;
    this.socialMediaForm.patchValue({ selectedSL, link1, link2, link3, link4, link5, link6 });
    this.socialMediaForm.markAsPristine();
  }

  isSocialSelected(socialName: string) {
    const social_links: any = op.get(
      this.selectedLoc,
      "location.social_links",
      []
    );
    let filterArray = social_links.filter((key) => key.name == socialName);
    return filterArray && filterArray.length > 0 ? true : false;
  }

  updateLocationData() {
    const bLocation: any = op.get(this.business, "locations", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.socialLinkLength = op.get(this.selectedLoc, "location.social_links") ? op.get(this.selectedLoc, "location.social_links").length : 0;
    this.updateForm();
  }

  resetBtnName() {
    this.formSaved = false;
    this.socialMediaForm.patchValue({ btnName: "Save" });
    this.saveStatus = 'Saving...';
    this.isSaveClick = false;
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          if (this.socialMediaForm.get("btnName").value === "Saving") {
            this.socialMediaForm.patchValue({ btnName: "Saved" });
          }
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
          this.updateLocationData();
        }
      });
  }

  pauseEvent() {
    // clearInterval(this.autoSaveSocialMediaFormInterval);
    const payload: any = this.onSMSubmit();
    if (payload) {
      payload.paused_step = 3;
      this.pause.emit(payload);
    }
  }
  saveEvent() {
    const payload: any = this.onSMSubmit();
    if (payload) {
      this.isSaveClick = true;
      payload.paused_step = 3;
      this.save.emit(payload);
    }
  }

  previousEvent() {
    // clearInterval(this.autoSaveSocialMediaFormInterval);
    const payload: any = this.onSMSubmit();
    if (payload) {
      payload.paused_step = 2;
      this.previous.emit(payload);
    }
  }

  get f() {
    return this.socialMediaForm.controls;
  }

  nextEvent() {
   
    const payload: any = this.onSMSubmit();
    if (payload) {
      payload.paused_step = 4;
      this.socialMediaForm.markAsPristine();
      this.socialMediaForm.patchValue({ btnName: "Saving" });
      this.next.emit(payload);
      if (this.editUser) {
        setTimeout(() => {
          this.socialMediaForm.patchValue({ btnName: "Saving" });
        }, 500);
      }
    }
  }

  saveSMS() {
    this.submitted = true;
    if (this.socialMediaForm.valid) {
      const payload: any = this.onSMSubmit();
      if (payload) {
        this.socialMediaForm.markAsPristine();
        this.socialMediaForm.patchValue({ btnName: "Saving" });
        this.next.emit(payload);
      }
    }
  }

  onSMSubmit() {

    if (!this.smSubmitted) {
      this.smSubmitted = true;
    }

    const arr = this.socialMediaForm.controls['social_links'] as FormArray;
    while (0 !== arr.length) {
      arr.removeAt(0);
    }

    // stop here if form is invalid;
    if (this.socialMediaForm.invalid
      || (this.firstAccountConfirm != '' && (!this.firstAccount || this.firstAccountDuplicate))
      || (this.secondAccountConfirm != '' && (!this.secondAccount || this.secondAccountDuplicate))
      || (this.thirdAccountConfirm != '' && (!this.thirdAccount || this.thirdAccounntDuplicate))
      || (this.fourthAccountConfirm != '' && (!this.fourthAccount || this.fourthAccountDuplicate))
      || (this.fifthAccountConfirm != '' && (!this.fifthAccount || this.fifthAccountDuplicate))
      || (this.sixthAccountConfirm != '' && (!this.sixthAccount || this.sixthAccounntDuplicate))

    ) {
      this.formIsInvalid = true;
      return false;
    } else {
      this.formIsInvalid = false;
    }

    this.createPayload();
    const formData: any = this.socialMediaForm.getRawValue();
    if (formData.social_links.length > 0 || this.socialLinkLength > 0) {
      this.submitted = true;
      return { social_links: formData.social_links, social_form: true };
    }
    else {
      return { social_links: formData.social_links, social_form: true };
    }
  }

  createPayloadForAutoSave(){
    const arr = this.socialMediaForm.controls['social_links'] as FormArray;
    while(0 !== arr.length){
      arr.removeAt(0);
    }
    let i = 1;
    console.log(this.smF.length, 'smF')
    const formData = this.socialMediaForm.value;
    if(this.firstAccountConfirm != '' && this.firstAccountConfirm != 'error' && formData.link1 != '' && !this.firstAccountDuplicate){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link1.indexOf(o.name?.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link1;
        filterSL[0].seq = i
      }
      // this.updateSocialLinks(filterSL);
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    } 
    if(this.secondAccountConfirm != '' && this.secondAccountConfirm != 'error' && formData.link2 != '' && !this.secondAccountDuplicate){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link2.indexOf(o.name?.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link2;
        filterSL[0].seq = i
      }
      // this.updateSocialLinks(filterSL);
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.thirdAccountConfirm != '' && this.thirdAccountConfirm != 'error' && formData.link3 != '' && !this.thirdAccounntDuplicate){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link3.indexOf(o.name?.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link3;
        filterSL[0].seq = i
      }
      // this.updateSocialLinks(filterSL);
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.fourthAccountConfirm != '' && this.fourthAccountConfirm != 'error' && formData.link4 != '' && !this.fourthAccountDuplicate){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link4.indexOf(o.name?.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link4;
        filterSL[0].seq = i
      }
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.fifthAccountConfirm != '' && this.fifthAccountConfirm != 'error' && formData.link5 != '' && !this.fifthAccountDuplicate){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link5.indexOf(o.name?.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link5;
        filterSL[0].seq = i
      }
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.sixthAccountConfirm != '' && this.sixthAccountConfirm != 'error' && formData.link6 != '' && !this.sixthAccounntDuplicate){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link6.indexOf(o.name?.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link6;
        filterSL[0].seq = i
      }
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
  }

  createPayload(){
    const arr = this.socialMediaForm.controls['social_links'] as FormArray;
    while(0 !== arr.length){
      arr.removeAt(0);
    }
    let i = 1;
    console.log(this.smF.length, 'smF')
    const formData = this.socialMediaForm.value;
    if(this.firstAccountConfirm != '' && this.firstAccountConfirm != 'error' && formData.link1 != ''){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link1.indexOf(o.name.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link1;
        filterSL[0].seq = i
      }
      // this.updateSocialLinks(filterSL);
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    } 
    if(this.secondAccountConfirm != '' && this.secondAccountConfirm != 'error' && formData.link2 != ''){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link2.indexOf(o.name.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link2;
        filterSL[0].seq = i
      }
      // this.updateSocialLinks(filterSL);
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.thirdAccountConfirm != '' && this.thirdAccountConfirm != 'error' && formData.link3 != ''){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link3.indexOf(o.name.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link3;
        filterSL[0].seq = i
      }
      // this.updateSocialLinks(filterSL);
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.fourthAccountConfirm != '' && this.fourthAccountConfirm != 'error' && formData.link4 != ''){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link4.indexOf(o.name.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link4;
        filterSL[0].seq = i
      }
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.fifthAccountConfirm != '' && this.fifthAccountConfirm != 'error' && formData.link5 != ''){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link5.indexOf(o.name.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link5;
        filterSL[0].seq = i
      }
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    if(this.sixthAccountConfirm != '' && this.sixthAccountConfirm != 'error' && formData.link6 != ''){
      let filterSL: any[] = this.socialLinkArr.filter(
        (o) => formData.link6.indexOf(o.name.toLowerCase()) > -1
      );
      if(filterSL.length > 0){
        filterSL[0].link = formData.link6;
        filterSL[0].seq = i
      }
      this.smF.push(this.createSocialMediaFormData( filterSL[0] , i));
      i = i+1;
    }
    
  }

  async autoSave() {
    if (this.newUser) {
      const payload: any = this.onSMSubmit();
      if (payload) {
        const location: any = op.get(this.selectedLoc, "location");
        const locID: any = op.get(location, "_id");
        await this.proUserService.updateProUser(
          this.proUser._id,
          locID,
          payload
        );
      }
    }
  }

  matchAccountUrl(value, fieldNum) {
    value = value?.toLowerCase();
    console.log(value, fieldNum)
    console.log(this.socialMediaForm.value, 'value');

    let confirmedAccount = "";
    const regexMap = {
      fbRegex: /https?:\/\/?www\.(facebook|fb)\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      twRegex: /https?:\/\/?x\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      lnRegex: /https?:\/\/?www\.linkedin\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      insRegex: /https?:\/\/?www\.instagram\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      ytRegex: /https?:\/\/?www\.youtube\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      pintRestRegex: /https?:\/\/?www\.pinterest\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      waRegex: /https?:\/\/?web\.whatsapp\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      tgRegex: /https?:\/\/?web\.telegram\.org\/a\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      rdRegex: /https?:\/\/?www\.reddit\.com\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/,
      thrRegex: /https?:\/\/?www\.threads\.net\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w\-]*\/)*([\w\-\.]*)/
    };
  
    if (value) {
      for (let key in regexMap) {
        if (regexMap[key].test(value)) {
          switch (key) {
            case 'fbRegex':
              // confirmedAccount = "Facebook Confirmed";
              confirmedAccount = "fa-brands fa-square-facebook ms-1";
              break;
            case 'twRegex':
              confirmedAccount = "fa-brands fa-x-twitter ms-1";
              break;
            case 'lnRegex':
              confirmedAccount = "fa-brands fa-linkedin ms-1";
              break;
            case 'insRegex':
              confirmedAccount = "fa-brands fa-square-instagram ms-1";
              break;
            case 'ytRegex':
              confirmedAccount = "fa-brands fa-youtube ms-1";
              break;
            case 'pintRestRegex':
              confirmedAccount = "fa-brands fa-square-pinterest ms-1";
              break;
            case 'waRegex':
              confirmedAccount = "fa-brands fa-square-whatsapp ms-1";
              break;
            case 'tgRegex':
              confirmedAccount = "fa-brands fa-telegram ms-1";
              break;
            case 'rdRegex':
              confirmedAccount = "fa-brands fa-square-reddit ms-1";
              break;
            case 'thrRegex':
              confirmedAccount = "fa-brands fa-square-threads ms-1";
              break;
          }
          break;
        }
      }
    }
    const linkVal = this.socialMediaForm.value;
    switch (fieldNum) {
      case 1:

        this.firstAccountConfirm = (confirmedAccount != '') ? confirmedAccount : (value != '' ? 'error' : "");
        this.firstAccount = (confirmedAccount != '') ? true : false;
        this.firstAccountDuplicate = linkVal.link2?.toLowerCase() == value?.toLowerCase() 
                                    || linkVal.link3?.toLowerCase() == value?.toLowerCase()
                                    || linkVal.link4?.toLowerCase() == value?.toLowerCase()
                                    || linkVal.link5?.toLowerCase() == value?.toLowerCase()
                                    || linkVal.link6?.toLowerCase() == value?.toLowerCase();
        break;

      case 2:
        this.secondAccountConfirm = (confirmedAccount != '') ? confirmedAccount : (value != '' ? 'error' : "");
        this.secondAccount = (confirmedAccount != '') ? true : false;
        this.secondAccountDuplicate = linkVal.link1?.toLowerCase() == value?.toLowerCase() 
                                  || linkVal.link3?.toLowerCase() == value?.toLowerCase()
                                  || linkVal.link4?.toLowerCase() == value?.toLowerCase()
                                  || linkVal.link5?.toLowerCase() == value?.toLowerCase()
                                  || linkVal.link6?.toLowerCase() == value?.toLowerCase();
        break;

      case 3:
        this.thirdAccountConfirm = (confirmedAccount != '') ? confirmedAccount : (value != '' ? 'error' : "");
        this.thirdAccount = (confirmedAccount != '') ? true : false;
        this.thirdAccounntDuplicate = linkVal.link1?.toLowerCase() == value?.toLowerCase() 
        || linkVal.link2?.toLowerCase() == value?.toLowerCase()
        || linkVal.link4?.toLowerCase() == value?.toLowerCase()
        || linkVal.link5?.toLowerCase() == value?.toLowerCase()
        || linkVal.link6?.toLowerCase() == value?.toLowerCase();
        break;
      case 4:
        this.fourthAccountConfirm = (confirmedAccount != '') ? confirmedAccount : (value != '' ? 'error' : "");
        this.fourthAccount = (confirmedAccount != '') ? true : false;
        this.fourthAccountDuplicate = linkVal.link1?.toLowerCase() == value?.toLowerCase() 
        || linkVal.link2?.toLowerCase() == value?.toLowerCase()
        || linkVal.link3?.toLowerCase() == value?.toLowerCase()
        || linkVal.link5?.toLowerCase() == value?.toLowerCase()
        || linkVal.link6?.toLowerCase() == value?.toLowerCase();
        break;
      case 5:
        this.fifthAccountConfirm = (confirmedAccount != '') ? confirmedAccount : (value != '' ? 'error' : "");
        this.fifthAccount = (confirmedAccount != '') ? true : false;
        this.fifthAccountDuplicate = linkVal.link1?.toLowerCase() == value?.toLowerCase() 
        || linkVal.link2?.toLowerCase() == value?.toLowerCase()
        || linkVal.link3?.toLowerCase() == value?.toLowerCase()
        || linkVal.link4?.toLowerCase() == value?.toLowerCase()
        || linkVal.link6?.toLowerCase() == value?.toLowerCase();
        break;
      case 6:
        this.sixthAccountConfirm = (confirmedAccount != '') ? confirmedAccount : (value != '' ? 'error' : "");
        this.sixthAccount = (confirmedAccount != '') ? true : false;
        this.sixthAccounntDuplicate = linkVal.link1?.toLowerCase() == value?.toLowerCase() 
        || linkVal.link2?.toLowerCase() == value?.toLowerCase()
        || linkVal.link3?.toLowerCase() == value?.toLowerCase()
        || linkVal.link4?.toLowerCase() == value?.toLowerCase()
        || linkVal.link5?.toLowerCase() == value?.toLowerCase();
        break;

      default:
        // code...
        break;
    }
    if (this.socialMediaForm.invalid 
      || (this.firstAccountConfirm != '' && (!this.firstAccount || this.firstAccountDuplicate)) 
      || (this.secondAccountConfirm != '' && (!this.secondAccount || this.secondAccountDuplicate))
      || (this.thirdAccountConfirm != '' && (!this.thirdAccount || this.thirdAccounntDuplicate))
      || (this.fourthAccountConfirm != '' && (!this.fourthAccount || this.fourthAccountDuplicate))
      || (this.fifthAccountConfirm != '' && (!this.fifthAccount || this.fifthAccountDuplicate))
      || (this.sixthAccountConfirm != '' && (!this.sixthAccount || this.sixthAccounntDuplicate))
    ) {
      this.formIsInvalid = true;
    } else {
      this.formIsInvalid = false;
    }
  }

  async logout() {
    try {
      this.spinner.show();
      await this.auth.logout();
      this.spinner.hide();
      this.router.navigate(['/signin']);
    } catch (e) {
      console.error('SocialMediaComponent -> Logout ::: ', e);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
    clearInterval(this.autoSaveSocialMediaFormInterval);
    this.isSaveClick = false;
  }
}
