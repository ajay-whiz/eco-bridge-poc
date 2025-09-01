import { SocketService } from './../../../ewo/user-profile/message/socket.service';
import { AuthAPIService } from "./../../../../_services/auth-api/auth-api.service";
import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  Input,
  OnChanges,
} from "@angular/core";
import { Store } from "@ngrx/store";
import { Subject, BehaviorSubject, takeUntil } from "rxjs";
import * as op from "object-path";
import { MainService } from "../../../../_services/main.service";

@Component({
  selector: "app-finalize-profile",
  templateUrl: "./finalize-profile.component.html",
  styleUrls: ["./finalize-profile.component.scss"],
  standalone:false
})
export class FinalizeProfileComponent implements OnInit, OnDestroy, OnChanges {
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Input() currentStep: number;
  public proUser: any;
  public business: any;
  public destroy$: any = new Subject<any>();
  public isEmailOptIn: boolean = true;
  public isNewsLatter = new BehaviorSubject(false);

  constructor(
    private store: Store<any>,
    private _auth: AuthAPIService,
    private _mainService:MainService,
    private socketService:SocketService
    ) {}

  ngOnInit() {
    this.getProUser();
    this.isNewsLatter.subscribe((res: any) => {
      if (res && this.currentStep === 3) {
        let formData: FormData = new FormData();
        formData.append("news_letter_opt_in", res);
        this._auth.newsLatterFlag(formData);
      }
    });
  }
  ngOnChanges(changes: any) {
    if (changes.currentStep.currentValue === 3) {
      this.isNewsLatter.next(true);
    }
  }
  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
          console.log('this.proUser :>> ', this.proUser);
          this.business = op.get(this.proUser, "business");
        }
      });
  }

  previousEvent() {
    const payload: any = {};
    payload.paused_step = 3;
    this.previous.emit(payload);
  }

  nextEvent() {
    const payload: any = {};
    payload.paused_step = 5;
    payload.is_complete = true;
    payload.email_opt_in = this.isEmailOptIn;
    this.next.emit(payload);
    this._mainService
      .getUsersNotificationList(this.proUser._id, 1, 10)
      .subscribe((data: any) => {
        this.socketService.unreadCount.next(data.totalCount);
      });
  }

  handleEmailOptIn(event: any) {
    this.isNewsLatter.next(event.target.checked);
  }
  // handleEmailOptIn(event: any) {
  //   this.isEmailOptIn = event.target.checked;
  //   let formData: FormData = new FormData();
  //   formData.append("news_letter_opt_in", event.target.checked);
  //   this._auth.newsLatterFlag(formData);
  // }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
