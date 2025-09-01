import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";

@Component({
  selector: "app-pro-user-conditions-comma-separeted",
  templateUrl: "./pro-user-conditions-comma-separeted.component.html",
  styleUrls: ["./pro-user-conditions-comma-separeted.component.scss"],
  standalone:false
})
export class ProUserConditionsCommaSeparetedComponent implements OnInit {

  public commaSeparatedValue = '';

  constructor(
    private dialogRef: MatDialogRef<ProUserConditionsCommaSeparetedComponent>,
    private proUserService: ProUserService,
    @Inject(MAT_DIALOG_DATA) public data
  ) {}

  ngOnInit() {
    this.commaSeparatedValue = this.data.conditions;
  }

  nextEvent() {
    const payload = {
      location_id: this.data.locID,
    };
    // this.proUserService.updateProUserConditions(payload);
    this.dialogRef.close({
      event: "Next",
      data: this.commaSeparatedValue
    });
  }

  closeEvent() {
    this.dialogRef.close({ event: "Cancel" });
  }
}
