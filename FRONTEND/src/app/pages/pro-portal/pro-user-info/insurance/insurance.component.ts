import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { UntypedFormBuilder, UntypedFormGroup } from "@angular/forms";
import { Store } from "@ngrx/store";
import { Subject, of } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { AppState } from "../../../../app.state";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import * as op from "object-path";
import { NgSelectComponent } from "@ng-select/ng-select";
import { debounceTime, tap, distinctUntilChanged } from "rxjs/operators";

@Component({
  selector: "app-insurance",
  templateUrl: "./insurance.component.html",
  styleUrls: ["./insurance.component.scss"],
  standalone:false
})
export class InsuranceComponent implements OnInit, OnDestroy {
  @ViewChild("clearSearchresult", { static: true }) clearSearchresult: NgSelectComponent;
  [x: string]: any;
  p: number = 1;
  term: string = "";
  @Input() editUser: any;
  public insuranceForm: UntypedFormGroup;
  @Output() next = new EventEmitter<any>();
  public destroy$: any = new Subject<any>();
  public insuranceList: any = [];
  public proUser: any;
  public insurance: any;
  public bLocation: any;
  public business: any;
  public selectedLoc: any;
  public removedObj: any = [];
  public locationId: any;
  public selectedInsurance: any = [];
  public selectedInsuranceList: any = [];
  public insuranceListData: any = [];
  public searchText$ = new Subject();
  public formSaved: boolean = false;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store<AppState>,
    private proUserService: ProUserService,
    private cdRef: ChangeDetectorRef
  ) {
    this.searchText$.pipe(
      debounceTime(100),
      distinctUntilChanged()
    ).subscribe((text) => {
      this.insuranceList = [];
      setTimeout(() => {
        this.searchInsurance(text);
      }, 10);
    });
  }

  get f() {
    return this.insuranceForm.controls;
  }

  ngOnInit() {
    this.getProUserData();
    this.insuranceForm = this.formBuilder.group({
      selectedinsuranceList: this.formBuilder.array([]),
      insurance: [""],
      btnName: ["Save", []]
    });
    this.searchInsurance("");
  }

  // reFilterGrid(){
  //   this.loadDisplay();
  //     this.p=1;
  // }
  searchInsurance(evt) {
    if (!!evt) {
      this.p = 1;
      this.insurance = evt;
      this.insuranceList = [...this.insuranceListData].filter((obj) =>
        obj.name.toLowerCase().indexOf(evt.toLowerCase()) > -1
      );
    } else {
      this.insuranceList = [...this.insuranceListData];
    }
    this.cdRef.detectChanges();
  }
  // else{
  //   this.LeadTypeData=result.filter(
  //    x=>x.id.toString().includes(this.term.toString()) ||
  //       x.Type.toLowerCase().includes(this.term.toLowerCase())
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
          this.getInsuranceList(
            this.proUser.business.locations[0].location.state_code
          );
          this.updateLocationData();
        }
      });
  }

  onSMSubmit() {
    let formData = [];
    this.selectedInsurance.forEach((val) => {
      formData.push(val._id);
    });
    return formData;
  }
  removeSearch(insurance) {
    var ind = this.selectedInsurance.find((val) => {
      val.name == insurance.name;
    });
    this.selectedInsurance.splice(ind, 1);
  }

  getInsuranceList(stateCode) {
    stateCode == "" ? (stateCode = "WA") : "";
    this.formSaved = true;
    this.proUserService.insuranceList(stateCode).then((res: any) => {
      this.insuranceListData = res;
      this.insuranceList = res;
      this.selectedInsurance = [];
      this.insuranceForm.markAsPristine();
      this.selectedLoc.location.insurance_accepted.forEach((val) => {
        this.insuranceListData.forEach((item) => {
          if (item._id == val) {
            this.selectedInsurance.push(item);
          }
        });
      });
    });
  }

  removeInsurance(val) {
    this.resetButton();
    var index;
    this.selectedInsurance.find((item, ind) => {
      if (item._id == val._id) {
        index = ind;
      }
    });
    this.selectedInsurance.splice(index, 1);
    this.removedObj.push(val);
  }

  selectInsurance(val) {
    if (val) {
      this.resetButton();
      let isExist = false;
      if (this.selectedInsurance.length > 0) {
        this.selectedInsurance.forEach((insurance) => {
          if (insurance.name == val.name) {
            isExist = true;
          }
        });
      }
      if (!isExist && val) {
        this.selectedInsurance.push(val);
        this.insurance = "";
      }
      this.handleBlur();
    }
  }
  saveInsurance() {
    this.formSaved = true;
    if (this.removedObj.length == 0) {
      const payload: any = {
        companies: this.onSMSubmit(),
      };
      if (payload) {
        this.insuranceForm.markAsPristine();
        this.insuranceForm.patchValue({ btnName: "Saving" });
        this.proUserService
          .addInsurance(
            this.proUser._id,
            op.get(this.selectedLoc, "location._id"),
            payload
          )
          .then((res: any) => {
            this.insuranceForm.patchValue({ btnName: "Saved" });
            this.selectedInsurance = [];
            res.data.insurance_accepted.forEach((val) => {
              this.insuranceListData.forEach((item) => {
                if (item._id == val) {
                  this.selectedInsurance.push(item);
                }
              });
            });
          });
      }
    }
    if (this.removedObj.length) {
      this.removedObj.forEach((obj: any, ind) => {
        const payload: any = {
          insuranceCompanyId: obj._id,
        };
        if (payload) {
        this.insuranceForm.patchValue({ btnName: "Saving" });
          this.proUserService
            .updateInsurance(
              this.proUser._id,
              op.get(this.selectedLoc, "location._id"),
              payload
            )
            .then((res: any) => {
            this.insuranceForm.patchValue({ btnName: "Saved" });
              if (this.removedObj.length == ind + 1) {
                this.selectedInsurance = [];
                res.data.insurance_accepted.forEach((val) => {
                  this.insuranceListData.forEach((item) => {
                    if (item._id == val) {
                      this.selectedInsurance.push(item);
                    }
                  });
                });
                this.removedObj = [];
              }
            });
        }
      });
    }
  }

  /**
   * Handle the search text after blur
   */
  handleBlur() {
    this.term = "";
    this.searchInsurance("");
    this.clearSearchresult.clearModel();
  }

  resetButton(){
    this.formSaved = false;
    this.insuranceForm.markAsDirty();
    this.insuranceForm.patchValue({ btnName: "Save" });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  //For preventing WhiteSpace in text field.
  preventWhiteSpace(event: any) {
    // if (event.target.selectionStart === 0 && event.code === "Space") {
    //   event.preventDefault();
    // }
  }
}
