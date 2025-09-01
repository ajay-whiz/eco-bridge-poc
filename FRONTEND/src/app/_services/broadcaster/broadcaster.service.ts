import {Injectable} from '@angular/core';
import {BehaviorSubject, Subject} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BroadcasterService {

  public isShowMyInfo: BehaviorSubject<any> = new BehaviorSubject(true);
  public isShowpassword: BehaviorSubject<any> = new BehaviorSubject(true);
  public isShowProfile: BehaviorSubject<any> = new BehaviorSubject(true);
  public isShowConversation: BehaviorSubject<any> = new BehaviorSubject(true);
  public isShowMessagingSettings: BehaviorSubject<any> = new BehaviorSubject(true);
  public messagingSettings = new Subject<any>();
  public getuuid = new Subject<any>();
  public updatefollowFollowing = new Subject<any>();

  constructor() {
  }

  public showMyInfoView(value) {
    this.isShowMyInfo.next(value);
  }

  public showMyProfile(value) {
    this.isShowProfile.next(value);
  }

  public showPassword(value) {
    this.isShowpassword.next(value);
  }

  public showMessagingSettings(value) {
    this.isShowMessagingSettings.next(value);
  }

  public showMyConversation(value) {
    this.isShowConversation.next(value);
  }

  isMessagingSettings = this.messagingSettings.asObservable()
  public setMessagingSettings(value) {
    this.messagingSettings.next(value);
  }
  public uuid(value) {
    this.getuuid.next(value);
  }

}
