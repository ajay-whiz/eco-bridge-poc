import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Subject } from 'rxjs';
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";

@Component({
  selector: "app-pro-user-services-comma-separeted",
  templateUrl: "./pro-user-services-comma-separeted.component.html",
  styleUrls: ["./pro-user-services-comma-separeted.component.scss"],
  standalone:false
})
export class ProUserServicesCommaSeparetedComponent implements OnInit {
  public proUser: any;
  public business: any;
  public destroy$: any = new Subject<any>();
  public commaSeparatedValue = '';


  constructor(
    private dialogRef: MatDialogRef<ProUserServicesCommaSeparetedComponent>,
    private proUserService: ProUserService,
    @Inject(MAT_DIALOG_DATA) public data
  ) {}

  ngOnInit() {
    this.commaSeparatedValue = this.data.services;
  }

  nextEvent(){
    const payload = {
      location_id: this.data.locID,
    };

    // this.proUserService.updateProUserServices(payload);
    this.dialogRef.close({
      event: "Next",
      data: this.commaSeparatedValue
    })
  }

  closeEvent() {
    this.dialogRef.close({ event: "Cancel" });
  }
}
