import { UntypedFormBuilder } from "@angular/forms";
import { Validators } from "@angular/forms";
import { UntypedFormGroup } from "@angular/forms";
import { Component, Input, OnInit } from "@angular/core";
import { Store } from "@ngrx/store";
import { Observable, of, Subject } from "rxjs";
import { switchMap, takeUntil } from "rxjs/operators";
import { AppState } from "../../../../app.state";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import * as op from "object-path";
import { BehaviorSubject } from "rxjs";
const defaultLang = [
  "English",
  "Spanish",
  "Chinese",
  "French",
  "Creole",
  "Tagalog",
  "Vietnamese",
  "Korean",
  "German",
  "Arabic",
  "Russian",
  "Italian",
  "Portuguese",
  "Hindi",
  "Polish",
  "Japanese",
  "Urdu",
  "Persian",
  "Gujarati",
  "Greek",
  "Bengali",
  "Panjabi",
  "Telugu",
  "Armenian",
  "Hmong",
  "Hebrew",
];
@Component({
  selector: "app-user-preferences-option",
  templateUrl: "./user-preferences-option.component.html",
  styleUrls: ["./user-preferences-option.component.scss"],
  standalone:false
})
export class UserPreferencesOptionComponent implements OnInit {
  private orignalVal: any = [];
  public customerGenderArr: any = [];
  public languagesArr: any = [];
  public providerGenderArr: any = [];
  public providerGenderArr3: Array<string> = [];
  public orignalVal1: any = [];

  @Input() editUser: any;
  public customerGender: any;
  public providerGender: any;
  public selectedData: any = {
    ageType: [],
    customerGender: [],
    providerGender: [],
    languagesList: [],
    language: ["English"],
  };
  public bLocation: any;
  public locationId: any;
  public isCancel: boolean = true;
  public ageType: any;
  public business: any;
  public proUser: any;
  public btnName: any = "Save";
  public selectedLoc: any;
  public langList: BehaviorSubject<any> = new BehaviorSubject([]);
  public languagesList: any[] = defaultLang;
  public ageTypes: any = [
    { name: "Infants (0 - 2)", value: "INFANTS" },
    { name: "Children (2 - 9)", value: "CHILDREN" },
    { name: "Teens (10 - 19)", value: "TEENS" },
    { name: "Young Adults (20 - 29)", value: "YOUNG_ADULTS" },
    { name: "Adults (30 - 39)", value: "ADULTS" },
    { name: "Middle age (40 - 59)", value: "MIDDLE_AGE" },
    { name: "Early elder (60 - 80)", value: "EARLY_ELDER" },
    { name: "Late elder (over 80)", value: "LATE_ELDER" },
  ];
  public selectedLanguage: any;
  public languages: string[] = [];
  public isShowFilterAlertMessage: boolean = false;
  public destroy$: any = new Subject<any>();
  public selectedDataCustomerGender: any;
  public selectedDataProviderGender: any;
  public selectedDataLanguage: any;
  public languageSelectFrom!: UntypedFormGroup;
  public changeBusiness: boolean;
  public brSubmitted: any = false;
  public langInputVal: string = "";
  public formSaved: boolean = true;

  constructor(
    private proUserService: ProUserService,
    private store: Store<AppState>,
    private formBuilder: UntypedFormBuilder
  ) {}

  ngOnInit() {
    this.getProUserData();
    this.createSelectlanForm();
    this.searchLang();
  }

  searchLang() {
    this.langList.next(this.languagesList);
  }

  get brF() {
    return this.languageSelectFrom.controls;
  }
  get bCatName(): any {
    return this.languageSelectFrom.get("selectLang") as any;
  }
  createSelectlanForm() {
    this.languageSelectFrom = this.formBuilder.group({
      selectLang: this.formBuilder.group({
        languageName: ["", [Validators.required]],
      }),
    });
  }
  onLanguagesSelect(event: any): any {
    this.btnName = "Save";
    this.isCancel = true;
    this.formSaved = false;
    this.selectedLanguage = event.value;
    let language = event.value;
    let index = this.languages.indexOf(language);

    if (index == -1 && this.languages.length < 5) {
      this.languages.push(event.value);
      this.selectedData.language = this.languages;
      this.languagesArr.push(event.value);
    }
    this.selectedLanguage = "";
    this.languageSelectFrom.reset();
    this.languagesList = defaultLang;
  }

  updateLanguagesName(value) {
    this.langInputVal = value;
    if (this.languagesList.length === 0) this.languagesList = defaultLang;
    if (value) {
      this.getFilteredList((value).toLowerCase());
      this.languageSelectFrom.patchValue({
        selectLang: {
          languageName: this.bCatName.get("languageName").value || value,
        },
      });
    } else {
      this.languagesList = defaultLang;
    }
  }

  getFilteredList(val: string) {
    this.languagesList = this.languagesList.filter((item) =>
      item.toLowerCase().startsWith(val)
    );
    this.searchLang();
  }

  genderRadio(val, type) {
    this.btnName = "Save";
    this.isCancel = true;
    this.formSaved = false;
    if (type == "customer") {
      let index = this.selectedData.customerGender.indexOf(val);
      if (index == -1) {
        this.selectedData.customerGender.push(val);
        this.customerGenderArr.push(val);
      } else {
        this.selectedData.customerGender.splice(index, 1);
        this.customerGenderArr.splice(index, 1);
      }
    } 
    else {
      let index = this.selectedData.providerGender.indexOf(val);
      if (index == -1) {
        this.selectedData.providerGender.push(val);
        this.providerGenderArr.includes(val)
        ? null
        : this.providerGenderArr.push(val);
      } else {
        this.selectedData.providerGender.splice(index, 1);
        this.providerGenderArr.splice(index, 1);
      }
    }
  }
  getSelectedCustomerGender(type) {
    var isSelected = false;
    this.selectedData.customerGender.forEach((val) => {
      if (val == type) {
        isSelected = true;
      }
    });
    return isSelected;
  }
  getSelectedProviderGender(type) {
    var isSelected = false;
    this.selectedData.providerGender.forEach((val) => {
      if (val == type) {
        isSelected = true;
      }
    });
    return isSelected;
  }
  ageRadio(val) {
    this.btnName = "Save";
    this.isCancel = true;
    this.formSaved = false;
    if (this.getAgeType(val)) {
      this.orignalVal1.push(val.value);
    }
    if (this.selectedData.ageType.includes(val.value)) {
      this.selectedData.ageType.splice(
        this.selectedData.ageType.indexOf(val.value),
        1
      );
      if (this.orignalVal.includes(val.value)) {
        this.orignalVal.splice(this.orignalVal.findIndex(val.value), 1);
      }
    } else {
      this.selectedData.ageType.push(val.value);
      // if (!this.getAgeType(val)) {
      this.orignalVal.push(val.value);
      // this.providerGenderArr4.push(val.value)
      // }
    }
  }
  getAgeType(type) {
    var ageType = false;
    this.selectedData.ageType.forEach((val) => {
      if (val == type.value) {
        ageType = true;
      }
    });
    return ageType;
  }

  removeGender(type, gender = "") {
    this.btnName = "Save";
    this.isCancel = true;
    this.formSaved = false;
    if (type == "customer") {
      let index = this.selectedData.customerGender.indexOf(gender);
      this.selectedData.customerGender.splice(index, 1);
    } else {
      this.providerGender = undefined;
      this.selectedData.providerGender = "";
    }
  }
  removeSelectedLanguage(language: string) {
    this.btnName = "Save";
    this.isCancel = true;
    this.formSaved = false;
    this.languages = this.selectedData.language;
    let index = this.languages.indexOf(language);
    this.languages.splice(index, 1);
    this.selectedData.language = this.languages;
  }
  removeAgeType(type) {
    this.btnName = "Save";
    this.isCancel = true;
    this.formSaved = false;
    this.ageType = undefined;
    let index = this.selectedData.ageType.indexOf(type);
    this.selectedData.ageType.splice(index, 1);
  }
  updateLocationData() {
    this.bLocation = op.get(this.business, "locations", []);
    this.selectedLoc = this.bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
  }
  getProUserData() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
          this.updateLocationData();
          this.selectedLoc.location.age_groups
            ? (this.selectedData.ageType = this.selectedLoc.location.age_groups)
            : "";
          this.selectedLoc.location.cust_gender
            ? (this.selectedData.customerGender =
                this.selectedLoc.location.cust_gender)
            : "";
          this.selectedLoc.location.languages.length
            ? (this.selectedData.language = this.selectedLoc.location.languages)
            : ["English"];
          this.selectedLoc.location.provider_gender
            ? (this.selectedData.providerGender =
                this.selectedLoc.location.provider_gender)
            : "";
        }
      });
    this.selectedDataCustomerGender =
      this.selectedLoc.location.cust_gender.toString();
    this.selectedDataProviderGender =
      this.selectedLoc.location.provider_gender.toString();
    this.selectedDataLanguage = this.selectedData.language.toString();
    this.languages = this.selectedData.language;
  }
  cancel() {
    this.orignalVal.forEach((element) => {
      let index = this.selectedData.ageType.indexOf(element);
      if (index !== -1) {
        this.selectedData.ageType.splice(index, 1);
      }
    });

    if (this.customerGenderArr.length > 0) {
      this.customerGenderArr.forEach((element) => {
        let index = this.selectedData.customerGender.indexOf(element);
        if (index !== -1) {
          this.selectedData.customerGender.splice(index, 1);
        }
      });
    }
    if (this.providerGenderArr.length > 0) {
      this.providerGenderArr.forEach((element) => {
        let index = this.selectedData.providerGender.indexOf(element);
        if (index !== -1) {
          this.selectedData.providerGender.splice(index, 1);
        }
      });
    }

    if (this.languagesArr.length > 0) {
      this.languagesArr.forEach((element) => {
        let index = this.selectedData.language.indexOf(element);
        if (index !== -1) {
          this.selectedData.language.splice(index, 1);
        }
      });
    }
    this.orignalVal1.forEach((element) => {
      this.selectedData.ageType.push(element);
    });

    this.selectedData.providerGender = this.providerGenderArr;

    this.selectedData.language = this.languagesArr;
    this.isCancel = false;
    if (this.selectedDataCustomerGender) {
      this.selectedData.customerGender =
        this.selectedDataCustomerGender.split(",");
    }

    if (this.selectedDataProviderGender) {
      this.selectedData.providerGender =
        this.selectedDataProviderGender.split(",");
    }

    if (this.selectedDataLanguage.length) {
      this.selectedData.language = this.selectedDataLanguage.split(",");
      this.languages = this.selectedDataLanguage.split(",");
    }
  }

  async submit() {
    this.btnName = "Saving";
    this.formSaved = true;
    var data = {
      age_groups: this.selectedData.ageType,
      cust_gender: this.selectedData.customerGender,
      languages: this.selectedData.language,
      provider_gender: this.selectedData.providerGender,
    };

    await this.updateProUser(data);
    // need to check
    await this.proUserService.getProUser(this.proUser._id);
    this.btnName = "Saved";
    this.formSaved = true;
  }
  async updateProUser(data) {
    await this.proUserService.updateProUser(
      this.proUser._id,
      op.get(this.selectedLoc, "location._id"),
      data
    );
  }
}
