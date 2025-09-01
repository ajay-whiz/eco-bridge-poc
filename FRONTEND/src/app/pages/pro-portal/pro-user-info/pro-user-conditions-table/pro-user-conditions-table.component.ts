import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, Inject, OnChanges, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { UntypedFormGroup, UntypedFormControl, UntypedFormArray, ValidatorFn, AbstractControl, Validators } from '@angular/forms';
import { ProUserService } from '../../../../_services/pro-user/pro-user.service';
import { duplicateNameValidator } from '../../../../_helpers'

@Component({
  selector: "app-pro-user-conditions-table",
  templateUrl: "./pro-user-conditions-table.component.html",
  styleUrls: [
    "./pro-user-conditions-table.component.scss",
    "./../pro-user-services-table/pro-user-services-table.component.scss",
  ],
  standalone:false
})
export class ProUserConditionsTableComponent implements OnInit, AfterViewInit, AfterViewChecked, OnChanges {
  public isMaxLength: boolean = false;
  profileForm = new UntypedFormGroup({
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
  title = this.profileForm.get("titles") as UntypedFormArray;
  value = this.profileForm.get("values") as UntypedFormArray;
  displayedColumns: string[] = ["<title1>"];
  displayedRemoveColumns: string[] = ["<remove1>"];
  columnsToDisplay: string[] = this.displayedColumns.slice();
  columnsToRemoveDisplay: string[] = this.displayedRemoveColumns.slice();
  dataSource: MatTableDataSource<any>;
  showTitle: boolean = true;
  public isDuplicateFound: boolean = false;
  public isTitleMaxLength: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<ProUserConditionsTableComponent>,
    private proUserService: ProUserService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA) public data
  ) {
    this.dataSource = new MatTableDataSource([]);
  }
  ngAfterViewInit(): void {
    this.changeDetectorRef.detectChanges();
  }

  ngOnInit() {
    this.showTitle = Boolean(this.data.showTitle);
    this.createTableForm(this.data.conditions);
  }

  createTableForm(conditions: any[]) {
    console.log(conditions, 'conditions')
    if (conditions.length > 0) {
      let colLength = 0;
      let rowLength = 0;

      for (let i = 0; i < conditions.length; i++) {
        if (conditions[i].col > colLength) {
          colLength++;
        }
        if (conditions[i].row > rowLength) {
          rowLength++;
        }
      }
      let colData = [];
      // const headerRow = conditions?.filter((c) => c.header);

      for (let cval = 0; cval < conditions.length; cval++) {
        console.log(conditions[cval])
        if(conditions[cval].header){
        if (cval == 0) {
          if (
            conditions[cval].solution &&
            (conditions[cval].solution.name ||
              conditions[cval].solution.name === "") 
          ) {
            colData.push({ value: conditions[cval].solution.name });
          } else {
            colData.push({ value: conditions[cval].solution });
          }
        } else {
          this.columnsToDisplay.push(
            "<title" + (this.columnsToDisplay.length + 1 + ">")
          );
          this.columnsToRemoveDisplay.push(
            "<remove" + (this.columnsToDisplay.length + 1 + ">")
          );
          let control = new UntypedFormGroup({
            value: new UntypedFormControl("", duplicateNameValidator.bind(this)()),
          });
          this.title.push(control);
          if (conditions[cval].solution && 
            (conditions[cval].solution.name ||
              conditions[cval].solution.name === "") ) {
            colData.push({ value: conditions[cval].solution.name });
          } else {
            colData.push({ value: conditions[cval].solution });
          }
        }
        }

      }
      console.log(colData, 'colData')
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
          conditions.map((rowData, index) => {
            if (rowData.row == rval) {
              if (rowData.col == 0) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value = rowData.solution.name;
                } else {
                  rData.value = rowData.solution;
                }
              }
              if (rowData.col == 1) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value1 = rowData.solution.name;
                } else {
                  rData.value1 = rowData.solution;
                }
              }
              if (rowData.col == 2) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value2 = rowData.solution.name;
                } else {
                  rData.value2 = rowData.solution;
                }
              }
              if (rowData.col == 3) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value3 = rowData.solution.name;
                } else {
                  rData.value3 = rowData.solution;
                }
              }
              if (rowData.col == 4) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value4 = rowData.solution.name;
                } else {
                  rData.value4 = rowData.solution;
                }
              }
              if (rowData.col == 5) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value5 = rowData.solution.name;
                } else {
                  rData.value5 = rowData.solution;
                }
              }
              if (rowData.col == 6) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value6 = rowData.solution.name;
                } else {
                  rData.value6 = rowData.solution;
                }
              }
              if (rowData.col == 7) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value7 = rowData.solution.name;
                } else {
                  rData.value7 = rowData.solution;
                }
              }
              if (rowData.col == 8) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value8 = rowData.solution.name;
                } else {
                  rData.value8 = rowData.solution;
                }
              }
              if (rowData.col == 9) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value9 = rowData.solution.name;
                } else {
                  rData.value9 = rowData.solution;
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
          conditions.map((rowData, index) => {
            if (rowData.row == rval) {
              if (rowData.col == 0) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value = rowData.solution.name;
                } else {
                  rData.value = rowData.solution;
                }
              }
              if (rowData.col == 1) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value1 = rowData.solution.name;
                } else {
                  rData.value1 = rowData.solution;
                }
              }
              if (rowData.col == 2) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value2 = rowData.solution.name;
                } else {
                  rData.value2 = rowData.solution;
                }
              }
              if (rowData.col == 3) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value3 = rowData.solution.name;
                } else {
                  rData.value3 = rowData.solution;
                }
              }
              if (rowData.col == 4) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value4 = rowData.solution.name;
                } else {
                  rData.value4 = rowData.solution;
                }
              }
              if (rowData.col == 5) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value5 = rowData.solution.name;
                } else {
                  rData.value5 = rowData.solution;
                }
              }
              if (rowData.col == 6) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value6 = rowData.solution.name;
                } else {
                  rData.value6 = rowData.solution;
                }
              }
              if (rowData.col == 7) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value7 = rowData.solution.name;
                } else {
                  rData.value7 = rowData.solution;
                }
              }
              if (rowData.col == 8) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value8 = rowData.solution.name;
                } else {
                  rData.value8 = rowData.solution;
                }
              }
              if (rowData.col == 9) {
                if (rowData.solution && rowData.solution.name) {
                  rData.value9 = rowData.solution.name;
                } else {
                  rData.value9 = rowData.solution;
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

  // checkDuplicateValidation(index: number): boolean {
  //   return this.title.at(index) &&
  //     this.title.at(index).get("value") &&
  //     this.title.at(index).get("value").errors &&
  //     this.title.at(index).get("value").errors.duplicateNameError
  //     ? true
  //     : false;
  // }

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

  pauseEvent() {
    this.dialogRef.close();
    // const payload: any = this.getPayload();
    // if (payload) {
    //   payload.paused_step = 1;
    //   this.pause.emit(payload);
    // }
  }

  addColumn() {
    // const randomColumn = Math.floor(Math.random() * this.displayedColumns.length);
    if (this.columnsToDisplay.length < 10) {
      this.columnsToDisplay.push(
        "<title" + (this.columnsToDisplay.length + 1 + ">")
      );
      this.columnsToRemoveDisplay.push(
        "<remove" + (this.columnsToDisplay.length + 1 + ">")
      );
      let control = new UntypedFormGroup({
        value: new UntypedFormControl("", duplicateNameValidator.bind(this)()),
      });
      this.title.controls[0]['controls'].value.setValidators(duplicateNameValidator.bind(this)());
      this.profileForm.controls['titles'].updateValueAndValidity();
      this.title.push(control);
      this.dataSource.filter = "";
      this.profileForm.updateValueAndValidity();
      this.changeDetectorRef.detectChanges();
    }
  }

  get checkDuplicateValidationGetter() {
    return this.title.controls.some(res => res.status == "INVALID");
  }

  checkValidation($event) {
    if (this.title.controls.length > 1) { 
      setTimeout(() => {
        this.isDuplicateFound = this.title.controls.some(res => res.status == "INVALID")
      }, 500)
    } else{
      this.isDuplicateFound = false;
    }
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

  closeEvent() {
    this.dialogRef.close();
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

  async nextEvent() {
    // this.dialogRef.close({ event: 'Next', data: this.profileForm.value });
    const tableData: Array<TableColData> = this.createTableDataArr(
      this.profileForm.value
    );
    let solutionArr: Array<solutionData> = [];
    tableData.forEach((ele, i) => {
      if (ele.title || ele.colData.length > 0) {
        solutionArr.push({
          header: true,
          solution: ele.title,
          row: 0,
          col: i,
        });
        ele.colData.forEach((col, j) => {
          solutionArr.push({
            header: false,
            solution: col,
            row: j + 1,
            col: i,
          });
        });
      }
    });
    const payload = {
      location_id: this.data.locID,
      show_title: this.showTitle,
      solutions: solutionArr,
    };
    // const response: any = await this.proUserService.updateProUserConditions(payload);
    // this.dialogRef.close({
    //   event: "Next",
    //   data: response?.data?.locations?.[0]?.location?.conditions_treated,
    //   showTitle: this.showTitle,
    // });

    this.dialogRef.close({
      event: "Next",
      data: payload,
      showTitle: this.showTitle,
    });
  }
  //  onKeypress(event) {
  //   //  console.warn(this.profileForm.value);
  //  // this.mainsevice.postdata(this.userdata)
  //  }
  onKeypress(event) {
    // this.mainsevice.postdata(this.userdata)
  }
}

export interface TableColData {
  title: string;
  colData: Array<any>;
}

export interface solutionData {
  header: boolean;
  solution: any;
  row: number;
  col: number;
}