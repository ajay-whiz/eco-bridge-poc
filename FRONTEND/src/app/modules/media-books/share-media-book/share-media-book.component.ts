import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { concat, Observable, of, Subject, Subscriber } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import * as _ from 'lodash';
import * as op from 'object-path';

import { UserService } from '../../../_services/user/user.service';
import { MediaBookService } from '../../../_services/media-book/media-book.service';
import { GoogleOAuthService } from '../../../_services/google-oauth/google-oauth.service';
import { NgSelectComponent } from '@ng-select/ng-select';
import { AlertDialogService } from '../../../modal/alert/alert-dialog.service';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';
import { Store } from "@ngrx/store";
import { takeUntil } from 'rxjs/operators';
import { SocketService } from "../../../pages/ewo/user-profile/message/socket.service";
import { MessageService } from "../../../pages/ewo/user-profile/message/message.service";

@Component({
  selector: 'app-share-media-book',
  templateUrl: './share-media-book.component.html',
  styleUrls: ['./share-media-book.component.scss'],
  standalone:false
})
export class ShareMediaBookComponent implements OnInit {
  public submitted: any = false;
  tempEmail: any;

  public isEdit: any = false;
  public whoHasAccessArr: any = [{ name: 'Can View', value: 0 }, { name: 'Can Edit', value: 1 }, { name: 'Remove', value: 2 }];
  public showAll: any = [{ name: 'All', value: 1 }, { name: 'Invited', value: 2 }, { name: 'Registered', value: 3 }, { name: 'Error', value: 4 }];
  public showAllOnEmail: any = [{ name: 'All', value: 1 }, { name: 'Not sent', value: 2 }, { name: 'Error', value: 5 }];
  public usersLoading: any = false;
  public selectedUser: any;
  public showError: any = false;
  public showEmailError: any = false;
  public isEmpty: boolean = true;
  public items: any;
  public isReadMore: boolean = false
  public searchTerm: any;
  public searchText: any;
  public items$: Observable<any[]>;
  public isBlur: boolean = true;
  public input$ = new Subject<string | null>();
  public sharingUserArr: any[] = [];
  public initialSharingUserArr: any[] = [];
  public checkedList: any[] = [];
  public isValidForm: boolean = true;
  public sharingEmail: any[] = [];
  public sharingEmailextra: any[] = [];
  public emailSharesArr: any[] = [];
  public shareMediabookButton: boolean = false;
  public url: any = '';
  public title: any;
  public EditSearch: boolean = false;
  public fulllist: boolean = false;
  public EditList: boolean = false;
  public EmailList: boolean = true;
  public EmailFullList: boolean = false;
  public errorList: boolean = false;
  public errorssList: boolean = false;
  public notsentList: boolean = false;
  public registerList: boolean = false;
  public inviteList: boolean = false;
  public userEmail: any
  public isMasterSel: boolean = false;
  public checkedCategoryList: any;
  public mediaBookObj: any;
  public user: any;
  @ViewChild(NgSelectComponent) ngSelectComponent: NgSelectComponent;
  currentActiveTab: string = 'Members';
  public activeTab: number = 0
  selectedVal: any

  constructor(private dialogRef: MatDialogRef<ShareMediaBookComponent>,
    private alertService: AlertDialogService,
    private router: Router,
    @Inject(MAT_DIALOG_DATA) public data,
    private googleOAuth: GoogleOAuthService,
    private userService: UserService,
    private store: Store<any>,
    private socketService: SocketService,
    private messageService: MessageService,
    private mediaBookService: MediaBookService) {

  }
  // share MB send message to recipient by nishant on 22/09/2022.EWO-1531-NK
  public currentUser: any
  loggedInUser: string;
  public destroy$: any = new Subject<any>();

  async getSelectedUserName(username) {
    this.selectedUser = await this.userService.getUserByUserName(username);
  }

  getLoginUser() {
    this.store.select('loginUser')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        if (this.currentUser) {
          this.loggedInUser = this.currentUser._id
        }
      });
  }


  ngOnInit() {
    this.mediaBookObj = this.data;
    if (_.isObject(this.data) && _.isArray(this.data['sharing'])) {
      this.sharingUserArr = this.data['sharing'].map((o: any) => {
        o.user.access = o.access;
        o.user.name = `${o.user.first_name} ${o.user.last_name.charAt(0)}.`;
        return o.user;
      });
      this.initialSharingUserArr = _.cloneDeep(this.sharingUserArr)
    }
    if (_.isObject(this.data) && _.isArray(this.data['shares'])) {
      this.emailSharesArr = this.data['shares'].map((o: any) => {
        o.isExternalUser = true;
        return o;
      });
    }
    if (_.isObject(this.data)) {
      this.title = this.data['name'];
    }
    this.searchUser();
    this.updateDDAction();
    this.getLoginUser();
    this.selectedVal = 1
    this.inviteList = true;
    this.registerList = false;
    this.fulllist = false;
    this.errorList = false;
    this.getUserToShow()
  }

  sharedUsers: any = []
  getUserToShow() {
    let result = {
      "showAll": false,
      "showFiltered": false
    }
    if (this.mediaBookObj.created_by._id == this.currentUser._id) {
      result.showAll = true
      result.showFiltered = false
      this.sharedUsers = result
    } else {
      const obj = this.mediaBookObj.sharing.find((o: any) => o.user._id === this.currentUser._id )
        if (obj) {
          result.showAll = false
          result.showFiltered = true
          this.sharedUsers = result
        }
    }
  }

  updateDDAction() {
    // user able to unshare mediabook by nishant on 7/09/2022.EWO-2619
    if (this.data.sharingAccess && !this.data.private) {
      this.whoHasAccessArr = [
        { name: 'Can View', value: 0 },
        { name: 'Can Edit', value: 1 },
        { name: 'Remove', value: 2 }
      ];
    }
  }
  closeDialog(data?: any) {
    this.dialogRef.close(data);
    this.shareMediabookButton = false;
  }

  moreEmail() {
    this.EmailList = !this.EmailList;
    this.EmailFullList = !this.EmailList;
  }
  allmoreEmail() {
    this.EmailList = !this.EmailList;
    this.EmailFullList = !this.EmailList;
  }


  getClass() {
    var classes = this.isEmpty &&
      (this.showError || this.showEmailError) &&
      this.selectedUser == ""
      ? "isEmpty red-border isSearchTerm"
      : this.isEmpty && (this.showError || this.showEmailError)
        ? "isEmpty red-border"
        : this.showError || (this.showEmailError && this.selectedUser == "")
          ? "red-border isSearchTerm"
          : this.isEmpty && this.selectedUser == ""
            ? "isEmpty isSearchTerm"
            : this.isEmpty
              ? "isEmpty"
              : this.selectedUser == ""
                ? "isSearchTerm"
                : this.showError || this.showEmailError
                  ? "red-border"
                  : "";
    var isBlur = this.isBlur ? 'isBlur' : 'isFocus';
    return classes + ' ' + isBlur;
  }

  async getMails() {
    const emails: any = await this.googleOAuth.fetchMails();
    this.selectedUser = { name: emails, email: emails, picture_url: 'assets/img/user.svg', isExternalUser: true };
    this.items$ = Observable.create((observer: Subscriber<any>) => {
      observer.next([this.selectedUser]);
      observer.complete();
    });
  }

  private searchUser() {
    if (this.searchTerm == '') {
      this.isEmpty = true;
    }
    this.input$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => this.usersLoading = true),
      switchMap(term => this.userService.searchUser(this.mediaBookObj.created_by._id, { limit: 10, searchString: term }).pipe(
        catchError(() => of([])), // empty list on error
        tap(() => this.usersLoading = false)
      ))
    ).subscribe((res: any) => {

      if (res.length > 0 && res[0].isExternalUser && this.currentActiveTab == 'Members') {
        this.items = [];
        this.isEmpty = true
      }
      else {
        this.items = res;
        if (this.items.length == 0) {
          this.items.push({
            name: 'No matching users found',
            disabled: true
          })
        }
        this.items = res
        if (this.items) {
          if (this.items.length > 0) {
            this.searchTerm.length > 0 ? this.isEmpty = false : this.isEmpty = true;
          }
          else {
            this.isEmpty = true
          }
        }
        else {
          this.isEmpty = true
        }
        this.sharingUserArr.forEach((data) => {
          this.items.forEach((val) => {
            if (data.name == val.name) {
              val.disabled = true
            }
            else {
              if (val.disabled != true) {
                val.disabled = false
              }
            }
          })
        })
        this.emailSharesArr.forEach((data) => {
          this.items.forEach((val) => {
            if (data.name == val.name) {
              val.disabled = true
            }
            else {
              if (val.disabled != true) {
                val.disabled = false
              }
            }
          })
        })
      }
    })
  }

  onSearch(evt) {
    if (this.searchTerm == '') {
      this.isEmpty = true;
    }
  }

  isBlurEvt(evt) {
    this.searchTerm = ''
    if (this.items.length == 1) {
      if (this.items[0].name == 'No matching users found') {
        this.items = []
      }
    }
    if (this.selectedUser == '') {
      this.isBlur = true;
    }
  }
  validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  }
  changeUser(evt) {
    var isEmail;
    var user = this.selectedUser
    if (typeof user == "string") {
      isEmail = this.validateEmail(this.selectedUser)
      if (isEmail) {
        const emails: any = this.googleOAuth.fetchMails();
        this.selectedUser = { name: emails, email: emails, picture_url: 'assets/img/user.svg', isExternalUser: true };
        this.items$ = Observable.create((observer: Subscriber<any>) => {
          observer.next([this.selectedUser]);
          observer.complete();
        });

        if (this.selectedUser) {
          this.showError = this.sharingUserArr.find((o: any) => o._id === this.selectedUser._id);
          this.showEmailError = this.emailSharesArr.find((o: any) => o.email === this.selectedUser.email);
          this.selectedUser.access = 0;
          if (!this.showEmailError && this.selectedUser.isExternalUser) {
            const emails: any = op.get(this.selectedUser, 'email').split('|$|@|');
            emails.forEach((o) => {
              const index: any = this.emailSharesArr.findIndex((e) => e === o);
              if (index === -1) {
                this.emailSharesArr.push({ name: o, email: o, picture_url: 'assets/img/user.svg', isExternalUser: true });
              }
            });
            this.selectedUser = {};
            this.ngSelectComponent.handleClearClick();
          } else if (!this.showError && !this.showEmailError) {
            this.sharingUserArr.push(this.selectedUser);
            this.selectedUser = {};
            this.ngSelectComponent.handleClearClick();
          }
        }
      }
    }
    else if (this.selectedUser) {
      if (typeof this.selectedUser == "object") {
        if (Object.keys(this.selectedUser).length > 1) {
          this.showError = this.sharingEmail.find((o: any) => o._id === this.selectedUser._id);
          // this.showEmailError = this.emailSharesArr.find((o: any) => o.email === this.selectedUser.email);
          this.selectedUser.access = 0;
          if (!this.showEmailError && this.selectedUser.isExternalUser) {
            const emails: any = op.get(this.selectedUser, 'email').split('|$|@|');
            emails.forEach((o) => {
              const index: any = this.emailSharesArr.findIndex((e) => e == o);
              if (index === -1) {
                this.emailSharesArr.push({ name: o, email: o, picture_url: 'assets/img/user.svg', isExternalUser: true });
              }
            });
            this.selectedUser = {};
            this.ngSelectComponent.handleClearClick();
          } else if (!this.showError && !this.showEmailError) {
            this.sharingEmail.push(this.selectedUser);
            this.selectedUser = {};
            this.ngSelectComponent.handleClearClick();
          }
        }
      }
    }
    else if (evt == undefined) {
      this.showError = false;
      this.showEmailError = false;
    }
  }


  shareWithMember(evt) {
    this.isValidForm = false;
    var isEmail;
    var user = (this.selectedUser && this.selectedUser.data) ? undefined : this.selectedUser
    if (typeof user == "string") {
      isEmail = this.validateEmail(this.selectedUser)
      if (isEmail) {
        this.selectedUser = {};
      }
    }
    else if (this.selectedUser && typeof this.selectedUser == "object") {
      if (Object.keys(this.selectedUser).length > 1) {
        this.showError = this.sharingUserArr.find((o: any) => o._id === this.selectedUser._id);
        this.showEmailError = this.emailSharesArr.find((o: any) => o.email === this.selectedUser.email);
        this.selectedUser.access = 0;
        if (!this.showError && !this.showEmailError) {
          this.sharingUserArr.push(this.selectedUser);

          // this.emailSharesArr.push(this.selectedUser);
          this.selectedUser = {};
          this.ngSelectComponent.handleClearClick();
        }
      }
    }
    // this.getSelectedUserName(evt.username);
    this.currentUser['receiverUser'] = this.sharingUserArr;
    this.searchTerm = '';

    if(this.sharingUserArr.length > this.initialSharingUserArr.length){
      this.whoHasAccessArr = [
        { name: 'Can View', value: 0 }
      ];
    }
  }

  updateAccessOptions(selectedEntity) {
    try {
      if (!this.mediaBookObj.private && this.mediaBookObj.sharingAccess.access == 1) {
        if (this.loggedInUser == this.mediaBookObj.created_by._id) {
          this.whoHasAccessArr = [
            { name: 'Can View', value: 0 },
            { name: 'Can Edit', value: 1 },
            { name: 'Remove', value: 2 }
          ];
        } else {
          if (this.sharingUserArr.length == 1 && this.initialSharingUserArr.length == 0) {
            this.whoHasAccessArr = [
              { name: 'Can View', value: 0 },
              { name: 'Can Edit', value: 1 },
              { name: 'Remove', value: 2 }
            ];
          } else {
            if (this.initialSharingUserArr.find(o => selectedEntity._id == o._id)) {
              this.whoHasAccessArr = [
                { name: 'Can View', value: 0 },
                { name: 'Can Edit', value: 1 },
                { name: 'Remove', value: 2 }
              ];
            } else {
              this.whoHasAccessArr = [
                { name: 'Can View', value: 0 }
              ];
            }
          }
        }
      } else {
        this.whoHasAccessArr = [
          { name: 'Can View', value: 0 },
          { name: 'Can Edit', value: 1 },
          { name: 'Remove', value: 2 }
        ];
      }
    } catch (e) {
      this.whoHasAccessArr = [
        { name: 'Can View', value: 0 },
        { name: 'Can Edit', value: 1 },
        { name: 'Remove', value: 2 }
      ];
    }
  }

  onFocus() {
    this.selectedUser = '';
    this.searchTerm = '';
    this.isEmpty = true;
    this.isBlur = false;
  }
  removeUser(index: any) {
    this.sharingUserArr.splice(index, 1);
  }

  async removeUserEmail(index: any) {
    const UserEmailRemove = this.sharingEmail.splice(index, 1);
    const mediaBookId = this.data._id;
    let user = UserEmailRemove[0].email;

    await this.mediaBookService.updateEmailShares(mediaBookId, { email: user }).then((response) => console.log(response)).catch((error) => {
    });
  }

  getSelectedUser(name) {
    let isSelected = false;
    this.sharingUserArr.forEach((val, ind) => {
      if (val.name == name) {
        isSelected = true;
      }
    })
    this.sharingEmail.forEach((val, ind) => {
      if (val.name == name) {
        isSelected = true;
      }
    })
    if (isSelected) {
      return true;
    }
    else {
      return false;
    }
  }


  async save() {
    this.isValidForm = true;
    try {
      this.shareMediabookButton = true;
      // User/Pro must be able to unshare a previously shared mediabook by nishant on 1/09/2022
      if (this.sharingUserArr.length || !this.sharingUserArr.length) {
        await this.mediaBookService.accessMediaBook(this.data._id, this.sharingUserArr.map((o: any) => {
          return { user: o._id, access: o.access };
        }));
        // share mediabook generate message for recipient by nishant on 10/10/2022.EWO-1531-NK
        if (this.sharingUserArr.length) {
          this.sharingUserArr.map((x: any, i) => {
            this.messageService.getChatUserList(this.loggedInUser)
              .subscribe(data => {
                var user = this.currentUser

                var first_name = user['receiverUser'][i].first_name
                var _id = user['receiverUser'][i]._id

                const username = this.currentUser.business_name ? this.currentUser.business_name : `${this.currentUser.first_name} ${this.currentUser.last_name.charAt(0).toUpperCase()}.`
                const mediabookImg = this.data.image_url;
                const mediabookName = this.data.name
                let obj = {
                  roomName: user['receiverUser']['business_name'] ? user['receiverUser']['business_name'] : first_name,
                  userIds: this.loggedInUser + "," + _id,
                  message: this.currentUser.role == "pro-basic" ? `${username} has shared the following content with you<br> <a href="/pro/user/${this.currentUser.username}/mediabooks/${this.data._id}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"> <br> <p>${mediabookName}</p></a>` : `${username} has shared the following content with you<br> <a href="/user/${this.currentUser.username}/mediabooks/${this.data._id}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"> <br> <p>${mediabookName}</p></a>`,
                  mediabookId: this.data._id,
                  senderId: this.loggedInUser,
                  receiverId: _id,
                  picture_url: this.currentUser.picture_url,
                  sentTime: new Date()
                }
                if (data && data['data'].length > 0) {
                  let receiver = data['data'].find(e => e['user']['_id'] == _id);
                  if (!receiver) {
                    this.socketService.emit("send-first-message", obj)
                  } else {
                    let reqObjSocket = {
                      roomName: user['receiverUser']['business_name'] ? user['receiverUser']['business_name'] : first_name,
                      roomId: receiver.roomId,
                      message: this.currentUser.role == "pro-basic" ? `${username} has shared the following content with you<br> <a href="/pro/user/${this.currentUser.username}/mediabooks/${this.data._id}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"> <br> <p>${mediabookName}</p></a>` : `${username} has shared the following content with you<br> <a href="/user/${this.currentUser.username}/mediabooks/${this.data._id}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"> <br> <p>${mediabookName}</p></a>`,
                      mediabookId: this.data._id,
                      senderId: this.loggedInUser,
                      messageId: receiver.messageId,
                      receiverId: _id,
                      sentTime: new Date()

                    }
                    this.socketService.emit("sendNewMessage", reqObjSocket);
                  }
                } else {
                  this.socketService.emit("send-first-message", obj)
                }
              })
          })

        }
      }
      if (this.sharingEmail.length) {
        // const filterEmail: any = this.sharingEmail.filter((o: any) => !o._id).map((o) => o.email);
        var emailList = [];
        this.sharingEmail.forEach(element => {
          emailList.push(element.email);
        });
        const payloadObj: any = {
          emails: emailList.join(),
          subject: `Mediabook: ${this.data.name}`,
          message: `Sending you some cool content I found on EWO. Let me know what you think.`
        };
        await this.mediaBookService.shareMediaBook(this.data._id, payloadObj);
        // if (filterEmail.length) {
        // }
      }
      this.closeDialog();
    } catch (e) {
      console.error('ShareMediaBookComponent -> save');
    }
  }

  active($event: MatTabChangeEvent) {
    // sharemediabook cancle button by nishant on 6/09/2022
    if (this.sharingEmailextra.length > 0 && this.isValidForm) {
      this.alertService.alert('Please select Cancel or Done first', '', '320px')
      return this.activeTab = 1
    }
    if (this.sharingUserArr.length >= 0 && !this.isValidForm) {
      this.alertService.alert('Please select Cancel or Done first', '', '320px')
      return this.activeTab = 0
    }
    if (this.isValidForm && !this.mediaBookObj.private) {
      this.currentActiveTab = $event.tab.textLabel;
      this.items = [];
      this.selectedUser = ''
    }
  }

  readMore() {
    this.isReadMore = !this.isReadMore;
  }
  onCheckboxChange(event, value) {
    if (event.checked) {
      this.checkedList.push(value);
    }
    if (!event.checked) {

      let index = this.checkedList.indexOf(value);

      if (index > -1) {

        this.checkedList.splice(index, 1);
      }
    }
  }
  facebook() {
    this.url = `https://www.facebook.com/sharer/sharer.php?u=${environment.SITE_URL}${this.router.url}&t=${this.title}`;
    window.open(this.url, 'FACEBOOK', 'height=500,width=500');
    // this.closeDialog();
  }

  tweet() {
    this.url = `https://twitter.com/intent/tweet?u=${environment.SITE_URL}${this.router.url}&t=${this.title}`;
    window.open(this.url, 'TWEET', 'height=500,width=500');
    // this.closeDialog();
  }

  linkedIn() {
    this.url = `https://www.linkedin.com/shareArticle?u=${environment.SITE_URL}${this.router.url}&t=${this.title}`;
    window.open(this.url, 'LINKEDIN', 'height=500,width=500');
    // this.closeDialog();
  }

  // sharemediabook by nishant on 5/09/2022
  instagram() {
    this.url = `https://www.instagram.com/sharer/sharer.php?u=${environment.SITE_URL}${this.router.url}&t=${this.title}`;
    window.open(this.url, 'INSTAGRAM', 'height=500,width=500');
    // this.closeDialog();
  }

  // changes for share via email filters by nishant on 17/10/2022.EWO-2816
  actionChange($event: any) {
    if ((this.sharingEmailextra.length && this.emailSharesArr.length) || (this.sharingEmailextra.length && !this.emailSharesArr.length)) {
      if ($event.name === 'All') {
        this.EditList = false;
        this.errorssList = false;
        this.notsentList = false;
      }
      switch ($event.name) {
        case "Error":
          this.errorssList = true;
          this.EditList = false;
          this.notsentList = false
          break;
        case "Not sent":
          this.notsentList = true;
          this.EditList = false;
          this.errorssList = false;
          break;
      }
    } else {
      if ($event.name === 'All') {
        this.EditList = true;
        this.inviteList = false;
        this.registerList = false;
        this.errorList = false;
      }
      switch ($event.name) {
        case "All":
          this.EditList = false;
          this.fulllist = true;
          this.registerList = false;
          this.inviteList = false;
          this.errorList = false;
          break;
        case "Registered":
          this.registerList = true;
          this.fulllist = false;
          this.inviteList = false;
          this.errorList = false;
          break;
        case "Invited":
          this.inviteList = true;
          this.registerList = false;
          this.fulllist = false;
          this.errorList = false;
          break;
        case "Error":
          this.errorList = true;
          this.fulllist = false;
          this.inviteList = false;
          this.registerList = false;
          break;
      }
    }
    this.userAddEmail()
    // this.showAll = { ...this.showAll, name: "Actions" };
  }
  actionChangeUser($event: any, index: any) {
    if ($event.name === 'Remove') {
      this.sharingUserArr.splice(index, 1);
      this.isValidForm = false;
    }
    if ($event.name === 'Can View' || $event.name == 'Can Edit') {
      this.isValidForm = false;
    }
  }
  checkPin($event: KeyboardEvent) {
    let value = (<HTMLInputElement>event.target).value;
    if (value) {
      this.EditSearch = true;
    } else {
      this.EditSearch = false;
    }
  }
  doneEditOnSearch() {
    this.EditSearch = false;
  }
  async sendEdit() {
    this.isValidForm = true;
    try {
      this.shareMediabookButton = true;
      // if (this.sharingUserArr.length) {
      //   await this.mediaBookService.accessMediaBook(this.data._id, this.sharingUserArr.map((o: any) => {
      //     return { user: o._id, access: o.access };
      //   }));
      // }
      if (this.sharingEmailextra.length) {
        const filterEmail: any = this.sharingEmail.filter((o: any) => !o._id).map((o) => o.email);
        var emailList = [];
        // send only valid email by nishant on 7/10/2022.EWO-1720-NK
        this.sharingEmailextra.forEach(element => {
          if (element.isvalid == false) {
            emailList.push(element.email);
          }
          if (element.isvalid == true) {
            emailList.push(element.email);
          }
        });

        const payloadObj: any = {
          emails: emailList.join(),
          subject: `Mediabook: ${this.data.name}`,
          message: `Sending you some cool content I found on EWO. Let me know what you think.`
        };
        this.closeDialog();
        await this.mediaBookService.shareMediaBook(this.data._id, payloadObj);
        this.closeDialog();
      }
    }
    catch (e) {
      console.error('ShareMediaBookComponent -> save');
      this.closeDialog();
    }
  }

  async userAddEmail() {
    let userEmail = this.userEmail;
    this.userEmail = '';
    const emails = userEmail.split(',');
    let emailDupli = [];
    emails.forEach((item) => {
      item = item.trim("");
      var a = emailDupli.lastIndexOf(item);

      if (a == -1) {
        if (this.sharingEmail.length > 1 && this.sharingEmail.length < 6) {

          this.sharingEmail.push({ name: item, email: item, picture_url: 'assets/img/user.svg', isExternalUser: true });
        }
        else {
          const EMAIL_REGEXP: any = /^(\s?[^\s,]+@[^\s,]+\.[^\s,]+\s?,)*(\s?[^\s,]+@[^\s,]+\.[^\s,]+)$/;
          if (item) {
            this.shareMediabookButton = false
            // sharing MB issue by nishant on 15/09/2022.EWO-1720-NK & send only valid email by nishant on 7/10/2022.EWO-1720-NK 
            const email_length = this.sharingEmailextra.length + this.emailSharesArr.length
            if (EMAIL_REGEXP.test(item) && this.sharingEmailextra.length < 100 && this.emailSharesArr.length < 100 && email_length < 100) {
              this.sharingEmailextra.push({ name: item, email: item, picture_url: 'assets/img/user.svg', isExternalUser: true, isSelected: false, isvalid: false });
            }
            else {
              this.sharingEmailextra.unshift({ name: item, email: item, picture_url: 'assets/img/user.svg', isExternalUser: true, isSelected: false, isvalid: true });
            }
          }
        }
      }

    });
    if (this.sharingEmail.length > 1 && this.sharingEmail.length < 6) {

      var emailList = [];
      this.sharingEmail.forEach(element => {
        emailList.push(element.email);

      });

      const payloadObj: any = {
        emails: emailList.join(),
        subject: `Mediabook: ${this.data.name}`,
        message: `Sending you some cool content I found on EWO. Let me know what you think.`
      };

      await this.mediaBookService.shareMediaBook(this.data._id, payloadObj);

    }
    else {
      if (this.sharingEmailextra.length && this.emailSharesArr.length) {
        this.EditList = true;
      } else if (this.sharingEmailextra.length && !this.emailSharesArr.length) {
        this.EditList = true;
      }
      else {
        this.EditList = false;
      }
    }
  }
  closeEdit() {
    this.EditList = false;
    this.sharingEmailextra = [];
  }
  checkUncheckAll() {
    for (var i = 0; i < this.sharingEmailextra.length; i++) {
      this.sharingEmailextra[i].isSelected = this.isMasterSel;
    }
    // this.getCheckedItemList();
  }

  isAllSelected() {
    this.isMasterSel = this.sharingEmailextra.every(function (item: any) {
      return item.isSelected == true;
    })
    // this.getCheckedItemList();
  }
  deleteAll() {
    for (var i = 0; i < this.sharingEmailextra.length; i++) {
      if (this.sharingEmailextra[i].isSelected) {
        this.sharingEmailextra.splice(i, 1)
        //delete this.sharingEmailextra[i];
      }
    }


  }
  deleteOne(email) {
    this.sharingEmailextra.splice(this.sharingEmailextra.findIndex(item => item.email === email), 1)
  }

  putEmail(email) {
    this.isEdit = true;
    this.tempEmail = email;
  }

  changeEmail(event) {
    let index = this.sharingEmailextra.findIndex(ele => ele.email == this.tempEmail);
    this.sharingEmailextra[index].email = event.target.value;
    this.tempEmail = event.target.value;
    const EMAIL_REGEXP: any = /^(\s?[^\s,]+@[^\s,]+\.[^\s,]+\s?,)*(\s?[^\s,]+@[^\s,]+\.[^\s,]+)$/;
    if (EMAIL_REGEXP.test(this.tempEmail)) {
      this.sharingEmailextra[index].isvalid = false;
    }
    else {
      this.sharingEmailextra[index].isvalid = true;
    }
  }
  saveEmail() {
    this.isEdit = false;
    this.tempEmail = "";

  }

  // export class TooltipOverviewExample {}
}
