import { takeUntil } from 'rxjs/operators';
import { Component, OnDestroy, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import { NgxSpinnerService } from "ngx-spinner";
import { AuthService } from "../../../_services/auth/auth.service";
import { Router } from "@angular/router";
// import { DEFAULT_INTERRUPTSOURCES, Idle } from "@ng-idle/core";
import { Subject } from 'rxjs';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: "app-inactivity-alert",
  templateUrl: "./inactivity-alert.component.html",
  styleUrls: ["./inactivity-alert.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class InactivityAlertComponent implements OnInit, OnDestroy {
  public destroy$: any = new Subject<any>();
  public timer:string;
  private duration: number = 59;
  private interval: any;
  constructor(
    private spinner: NgxSpinnerService,
    private auth: AuthService,
    private dialogRef: MatDialogRef<InactivityAlertComponent>,
    private router: Router,
    // private idle: Idle
  ) {}

  ngOnInit() {
    this.startIdleTimer();
    // this.idle.watch();
  }

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    // this.idle.stop();
    this.dialogRef.close(false);
  }

  startIdleTimer(){
    // this.idle.setIdle(30);
    // this.idle.setTimeout(30);
    // this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);
    // this.startTimer(this.duration);
    // this.idle.onTimeout.subscribe(async () => {
    //   console.log('onTimeout pop');
    //   this.idle.stop();
    //   this.idle.onTimeout.observers.length = 0;
    //   this.idle.onIdleStart.observers.length = 0;
    //   this.idle.onIdleEnd.observers.length = 0;
    //   // this.dialogRef.close(true);
    //   // await this.logout();
    // })
  }

  private startTimer(duration: number): void {
    let timer = duration;

    this.interval = setInterval(() => {
      this.timer = timer.toString();

      if (--timer < 0) {
        this.dialogRef.close(true);
        this.logout();
        clearInterval(this.interval);
      }
    }, 1000);
  }

  async logout() {
    console.log('InactivityAlertComponent', "logout");
    try {
      this.spinner.show();
      await this.auth.logout();
      this.spinner.hide();
      this.router.navigate(["/signin"]);
    } catch (e) {
      console.error("InactivityAlertComponent -> Logout ::: ", e);
    }
  }

  ngOnDestroy(): void{
    // this.idle.stop();
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
