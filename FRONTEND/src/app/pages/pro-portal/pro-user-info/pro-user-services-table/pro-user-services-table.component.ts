import {
  Component,
  OnInit,
  Input,
  OnDestroy,
  Inject,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  OnChanges,
  AfterViewInit
} from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { MatTableDataSource } from "@angular/material/table";
import { MainService } from "../../../../_services/main.service";
import { UntypedFormGroup, UntypedFormControl, UntypedFormArray, Validators } from "@angular/forms";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import * as op from "object-path";
import { duplicateNameValidator } from "../../../../_helpers";

@Component({
  selector: "app-pro-user-services-table",
  templateUrl: "./pro-user-services-table.component.html",
  styleUrls: ["./pro-user-services-table.component.scss"],
  standalone:false
})
export class ProUserServicesTableComponent implements OnInit, AfterViewChecked, OnChanges, OnDestroy {
  @ViewChild("serviceFormTable", { read: ElementRef })
  public serviceTable: ElementRef<any>;
  public isMaxLength:boolean = false;

  public leadtype;
  @Input() editUser: any;
  public proUser: any;
  serviceForm = new UntypedFormGroup({
    titles: new UntypedFormArray([
      new UntypedFormGroup({
        value: new UntypedFormControl("", Validators.maxLength(40)),
      }),
    ]),
    values: new UntypedFormArray([
      new UntypedFormGroup({
        value: new UntypedFormControl("", Validators.maxLength(40)),
        value1: new UntypedFormControl("", Validators.maxLength(40)),
        value2: new UntypedFormControl("", Validators.maxLength(40)),
        value3: new UntypedFormControl("", Validators.maxLength(40)),
        value4: new UntypedFormControl("", Validators.maxLength(40)),
        value5: new UntypedFormControl("", Validators.maxLength(40)),
        value6: new UntypedFormControl("", Validators.maxLength(40)),
        value7: new UntypedFormControl("", Validators.maxLength(40)),
        value8: new UntypedFormControl("", Validators.maxLength(40)),
        value9: new UntypedFormControl("", Validators.maxLength(40)),
      }),
    ]),
  });
  title = this.serviceForm.get("titles") as UntypedFormArray;
  value = this.serviceForm.get("values") as UntypedFormArray;
  displayedColumns: string[] = ["<title1>"];
  displayedRemoveColumns: string[] = ["<remove1>"];
  columnsToDisplay: string[] = this.displayedColumns.slice();
  columnsToRemoveDisplay: string[] = this.displayedRemoveColumns.slice();
  dataSource: MatTableDataSource<any>;
  showTitle: boolean = true;
  store: any;
  business: any;
  public destroy$: any = new Subject<any>();
  duplicateNameError = null;
  public isDuplicateFound: boolean = false;
  public isTitleMaxLength: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<ProUserServicesTableComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
    private proUserService: ProUserService,
    public mainsevice: MainService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {
    this.dataSource = new MatTableDataSource([]);
  }

  f(index: any){
    return ((((this.serviceForm as UntypedFormGroup).controls)['values'] as UntypedFormArray)[index] as UntypedFormGroup).controls
  }

  ngOnInit() {
    this.showTitle = Boolean(this.data.showTitle);
    console.log(this.data.services, 'services')
    console.log(this.data, 'data')
    this.createTableForm(this.data.services);
    this.getProUserData();
  }

  createTableForm(services: any[]) {
    if (services.length > 0) {
      let colLength = 0;
      let rowLength = 0;
      for (let i = 0; i < services.length; i++) {
        if (services[i].col > colLength) {
          colLength++;
        }
        if (services[i].row > rowLength) {
          rowLength++;
        }
      }
      let colData = [];
      for (let cval = 0; cval < services.length; cval++) {
        if (services[cval].header) {
          if (cval == 0) {
            if (
              services[cval].service &&
              (services[cval].service.name ||
                services[cval].service.name === "") 
            ) {
              colData.push({ value: services[cval].service.name });
            } else {
              colData.push({ value: services[cval].service });
            }
          } else {
            this.columnsToDisplay.push(
              "<title" + (this.columnsToDisplay.length + 1 + ">")
            );
            this.columnsToRemoveDisplay.push(
              "<remove" + (this.columnsToDisplay.length + ">")
            );
            let control = new UntypedFormGroup({
              value: new UntypedFormControl("", duplicateNameValidator.bind(this)()),
            });
            this.title.push(control);
            if (
              services[cval].service &&
              (services[cval].service.name ||
                services[cval].service.name === "") 
            ) {
              colData.push({ value: services[cval].service.name });
            } else {
              colData.push({ value: services[cval].service });
            }
          }
        }
      }
      // if(colData.length == 0){
      //   for (let i = 0; i <= 4; i++) {
      //     if (i < 3) {
      //       this.addColumn();
      //     }
      //     this.addRow();
      //   }
      //   return;
      // }
      this.title.setValue(colData);
      let rowData = [];
      let rData = {
        value: "",
        value1: "",
        value2: "",
        value3: "",
        value4: "",
        value5: "",
        value6: "",
        value7: "",
        value8: "",
        value9: "",
      };
      for (let rval = 1; rval <= rowLength; rval++) {
        rData = {
          value: "",
          value1: "",
          value2: "",
          value3: "",
          value4: "",
          value5: "",
          value6: "",
          value7: "",
          value8: "",
          value9: "",
        };
        if (rval == 1) {
          this.dataSource.data.push({});
          this.dataSource.filter = "";
          services.map((rowData, index) => {
            if (rowData.row == rval) {
              if (rowData.col == 0) {
                console.log(!!!rowData.services?.commaValue, '!!!rowData.services?.commaValue')
                if (rowData.service && rowData.service.name  ) {
                  rData.value = rowData.service.name;
                } else {
                  rData.value = rowData.service;
                }
              }
              if (rowData.col == 1) {
                if (rowData.service && rowData.service.name ) {
                  rData.value1 = rowData.service.name;
                } else {
                  rData.value1 = rowData.service;
                }
              }
              if (rowData.col == 2) {
                if (rowData.service && rowData.service.name ) {
                  rData.value2 = rowData.service.name;
                } else {
                  rData.value2 = rowData.service;
                }
              }
              if (rowData.col == 3) {
                if (rowData.service && rowData.service.name ) {
                  rData.value3 = rowData.service.name;
                } else {
                  rData.value3 = rowData.service;
                }
              }
              if (rowData.col == 4) {
                if (rowData.service && rowData.service.name ) {
                  rData.value4 = rowData.service.name;
                } else {
                  rData.value4 = rowData.service;
                }
              }
              if (rowData.col == 5) {
                if (rowData.service && rowData.service.name ) {
                  rData.value5 = rowData.service.name;
                } else {
                  rData.value5 = rowData.service;
                }
              }
              if (rowData.col == 6) {
                if (rowData.service && rowData.service.name ) {
                  rData.value6 = rowData.service.name;
                } else {
                  rData.value6 = rowData.service;
                }
              }
              if (rowData.col == 7) {
                if (rowData.service && rowData.service.name ) {
                  rData.value7 = rowData.service.name;
                } else {
                  rData.value7 = rowData.service;
                }
              }
              if (rowData.col == 8) {
                if (rowData.service && rowData.service.name ) {
                  rData.value8 = rowData.service.name;
                } else {
                  rData.value8 = rowData.service;
                }
              }
              if (rowData.col == 9) {
                if (rowData.service && rowData.service.name ) {
                  rData.value9 = rowData.service.name;
                } else {
                  rData.value9 = rowData.service;
                }
              }
            }
          });
          rowData.push(rData);
        } else {
          let control = new UntypedFormGroup({
            value: new UntypedFormControl("", Validators.maxLength(40)),
            value1: new UntypedFormControl("", Validators.maxLength(40)),
            value2: new UntypedFormControl("", Validators.maxLength(40)),
            value3: new UntypedFormControl("", Validators.maxLength(40)),
            value4: new UntypedFormControl("", Validators.maxLength(40)),
            value5: new UntypedFormControl("", Validators.maxLength(40)),
            value6: new UntypedFormControl("", Validators.maxLength(40)),
            value7: new UntypedFormControl("", Validators.maxLength(40)),
            value8: new UntypedFormControl("", Validators.maxLength(40)),
            value9: new UntypedFormControl("", Validators.maxLength(40)),
          });
          this.value.push(control);
          this.dataSource.data.push({});
          this.dataSource.filter = "";
          services.map((rowData, index) => {
            if (rowData.row == rval) {
              if (rowData.col == 0) {
                if (rowData.service && rowData.service.name ) {
                  rData.value = rowData.service.name;
                } else {
                  rData.value = rowData.service;
                }
              }
              if (rowData.col == 1) {
                if (rowData.service && rowData.service.name ) {
                  rData.value1 = rowData.service.name;
                } else {
                  rData.value1 = rowData.service;
                }
              }
              if (rowData.col == 2) {
                if (rowData.service && rowData.service.name ) {
                  rData.value2 = rowData.service.name;
                } else {
                  rData.value2 = rowData.service;
                }
              }
              if (rowData.col == 3) {
                if (rowData.service && rowData.service.name ) {
                  rData.value3 = rowData.service.name;
                } else {
                  rData.value3 = rowData.service;
                }
              }
              if (rowData.col == 4) {
                if (rowData.service && rowData.service.name ) {
                  rData.value4 = rowData.service.name;
                } else {
                  rData.value4 = rowData.service;
                }
              }
              if (rowData.col == 5) {
                if (rowData.service && rowData.service.name ) {
                  rData.value5 = rowData.service.name;
                } else {
                  rData.value5 = rowData.service;
                }
              }
              if (rowData.col == 6) {
                if (rowData.service && rowData.service.name ) {
                  rData.value6 = rowData.service.name;
                } else {
                  rData.value6 = rowData.service;
                }
              }
              if (rowData.col == 7) {
                if (rowData.service && rowData.service.name ) {
                  rData.value7 = rowData.service.name;
                } else {
                  rData.value7 = rowData.service;
                }
              }
              if (rowData.col == 8) {
                if (rowData.service && rowData.service.name ) {
                  rData.value8 = rowData.service.name;
                } else {
                  rData.value8 = rowData.service;
                }
              }
              if (rowData.col == 9) {
                if (rowData.service && rowData.service.name ) {
                  rData.value9 = rowData.service.name;
                } else {
                  rData.value9 = rowData.service;
                }
              }
            }
          });
          rowData.push(rData);
        }
      }
      if (rowData.length > 0) {
        this.value.setValue(rowData);
      } else {
        this.addRow();
      }
    } else {
      for (let i = 0; i <= 3; i++) {
        if (i < 3) {
          this.addColumn();
        }
        this.addRow();
      }
    }
  }

  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();
  }

  ngOnChanges(): void{
    this.changeDetectorRef.detectChanges();
  }

  get formControlTitle() {
    return this.title.controls;
  }

  addColumn() {
    if (this.columnsToDisplay.length < 10) {
      this.columnsToDisplay.push(
        "<title" + (this.columnsToDisplay.length + 1 + ">")
      );
      this.columnsToRemoveDisplay.push(
        "<remove" + (this.columnsToDisplay.length + ">")
      );
      let control = new UntypedFormGroup({
        value: new UntypedFormControl("", 
          duplicateNameValidator.bind(this)(),
        ),
      });
      this.title.controls[0]['controls'].value.setValidators(duplicateNameValidator.bind(this)());
      this.serviceForm.controls['titles'].updateValueAndValidity();
      this.title.push(control);
      this.changeDetectorRef.detectChanges();
      this.dataSource.filter = "";
    }
  }

  get checkDuplicateValidationGetter() {
    return this.title.controls.some(res => res.status == "INVALID");
  }

  checkValidation($event) {
    setTimeout(() => {
    if (this.title.controls.length > 1) {
        this.isDuplicateFound = this.title.controls.some(res => res.status == "INVALID")
      } else{
        this.isDuplicateFound = false;
      };
    }, 500) 
    this.isTitleMaxLength = this.title.value.some((e) => e.value.length > 40);
  }

  addRow() {
    let control = new UntypedFormGroup({
      value: new UntypedFormControl("", Validators.maxLength(40)),
      value1: new UntypedFormControl("", Validators.maxLength(40)),
      value2: new UntypedFormControl("", Validators.maxLength(40)),
      value3: new UntypedFormControl("", Validators.maxLength(40)),
      value4: new UntypedFormControl("", Validators.maxLength(40)),
      value5: new UntypedFormControl("", Validators.maxLength(40)),
      value6: new UntypedFormControl("", Validators.maxLength(40)),
      value7: new UntypedFormControl("", Validators.maxLength(40)),
      value8: new UntypedFormControl("", Validators.maxLength(40)),
      value9: new UntypedFormControl("", Validators.maxLength(40)),
    });
    this.value.push(control);
    this.dataSource.data.push({});
    this.dataSource.filter = "";
  }

  getProUserData() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
        }
      });
  }

  pauseEvent() {
    this.dialogRef.close({ event: "Pause" });
    // const payload: any = this.getPayload();
    // if (payload) {
    //   payload.paused_step = 1;
    //   this.pause.emit(payload);
    // }
  }

  removeColumn(i: number) {
    if (this.columnsToDisplay.length > 2) {
      this.columnsToDisplay.splice(this.columnsToDisplay.length - 1, 1);
      this.columnsToRemoveDisplay.splice(
        this.columnsToRemoveDisplay.length - 1,
        1
      );
      this.title.removeAt(i);

      // shift value for each row by 1 column
      for (let k = i; k <= this.columnsToDisplay.length; k++) {
        this.value.controls.map((control: UntypedFormGroup) => {
          const nextValue = control.contains("value" + (k + 1))
            ? control.get("value" + (k + 1)).value
            : "";
          control.get("value" + k).setValue(nextValue);
        });
      }
    }
  }

  closeEvent() {
    this.dialogRef.close({ event: "Cancel" });
  }

  async nextEvent() {
    this.isMaxLength = this.title.value.some((e) => e.value.length > 40);
    if (this.serviceForm.invalid || this.isMaxLength) {
      return;
    }
    const tableData: Array<TableColData> = this.createTableDataArr(
      this.serviceForm.value
    );
    let servicesArr: Array<serviceData> = [];
    tableData.forEach((ele, i) => {
      if (ele.title || ele.colData.length > 0) {
        servicesArr.push({
          header: true,
          service: ele.title,
          row: 0,
          col: i,
        });
        ele.colData.forEach((col, j) => {
          servicesArr.push({
            header: false,
            service: col,
            row: j + 1,
            col: i,
          });
        });
      }
    });
    const payload = {
      location_id: this.data.locID,
      show_title: this.showTitle,
      services: servicesArr,
    };
    // const response: any = await this.proUserService.updateProUserServices(payload);
    // this.dialogRef.close({
    //   event: "Next",
    //   data: response?.data?.locations?.[0]?.location?.services,
    //   showTitle: this.showTitle,
    // });

    this.dialogRef.close({
      event: "Next",
      data: payload,
      showTitle: this.showTitle
    })
  }

  createTableDataArr(data: any) {
    let dataArr: Array<TableColData> = [];
    data.titles.forEach((element) => {
      dataArr.push({ title: element.value, colData: [] });
    });
    data.values.forEach((element) => {
      for (const [key, value] of Object.entries(element)) {
        const dataIndex = key.replace("value", "")
          ? parseInt(key.replace("value", ""))
          : 0;
        if (value && dataArr[dataIndex]) dataArr[dataIndex].colData.push(value);
      }
    });
    return dataArr;
  }

  checkDuplicateValidation(index: number): boolean {
    return this.title.at(index).get("value").errors &&
      this.title.at(index).get("value").errors['duplicateNameError']
      ? true
      : false;
  }

  checkMaxLengthVal(index: number): boolean {
    return this.title.at(index).get("value").value &&
      this.title.at(index).get("value").value.length > 40
      ? true
      : false;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

export interface TableColData {
  title: string;
  colData: Array<any>;
}

export interface serviceData {
  header: boolean;
  service: any;
  row: number;
  col: number;
}
