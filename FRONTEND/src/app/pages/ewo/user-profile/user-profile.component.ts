import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  Inject,
  PLATFORM_ID
} from "@angular/core";
import { isPlatformBrowser } from '@angular/common';
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { Store } from "@ngrx/store";
import { takeUntil } from "rxjs/operators";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { Subject } from "rxjs";
import * as _ from "lodash";
import * as op from "object-path";

import { environment } from "../../../../environments/environment";
import { ContactUsService } from "../../../modal/pro-modal/contact-us/contact-us.service";
import { ProfileImageCropComponent } from "../../../modal/profile-image-crop/profile-image-crop.component";
import { ChangeCoverPhotoComponent } from "../../../modal/change-cover-photo/change-cover-photo.component";
import { AlertDialogService } from "../../../modal/alert/alert-dialog.service";
import { BroadcasterService } from "../../../_services/broadcaster/broadcaster.service";
import { UploadImageService } from "../../../_services/upload-image/upload-image.service";
import { SignUpDialogService } from '../../../modal/sign-up-popup/sign-up-dialog.service';
import { UserService } from "../../../_services/user/user.service";
import { MainService } from "../../../_services/main.service";
import { PRO_USER_ROLES, USER_ROLES } from "../../../constant";
// import { ChatService } from "../../../_services/chat/chat.service";
export interface User {
  name: string;
  roomName: string;
  usersDetail: string[any];
  _id: string;
}
@Component({
  selector: "app-user-profile",
  templateUrl: "./user-profile.component.html",
  styleUrls: ["./user-profile.component.scss"],
  standalone:false
})

export class UserProfileComponent implements OnInit, OnDestroy {
  @ViewChild("avatar") avatar: ElementRef;
  public currentUser: any;
  public user: any;
  public userName: any = "";
  public progress: any = 0;
  public username: string;
  public ffData: any;
  public profileUrl: any;
  public locationId: any;
  public dialogProfilePictureCropRef: MatDialogRef<ProfileImageCropComponent>;
  public dialogChangeCoverPhotoRef: MatDialogRef<ChangeCoverPhotoComponent>;
  public destroy$: any = new Subject<any>();
  public isLoading: boolean = false;
  public openMsgWindowOnPageLoad: boolean = false;
  public user_id: string;
  showMenu: boolean;
  selectedUser: any;
  proReviewsService: any;
  bLocation: any;
  selectedLoc: any;
  location: any;
  avgRatings: any;
  totRatings: any;
  nodeBBLoginUserSlug: any;
  userList: any;
  options: User[] = [];
  showMessagBtn: boolean = false
  public isPreviousChatHistory: boolean = false;
  public hideEditProfile: boolean = true;
  public showLoader: boolean = false;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private store: Store<any>,
    public dialog: MatDialog,
    // private chatService: ChatService,
    private contactUsDialogService: ContactUsService,
    private SignUpDialogService: SignUpDialogService,
    public broadcaster: BroadcasterService,
    private _userService: UserService,
    private alertDialog: AlertDialogService,
    private uploadImageService: UploadImageService,
    private _mainService: MainService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.activatedRoute.params
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.username = op.get(params, "username");

        this.getSelectedUserName(this.username);
        this.profileUrl = `${environment.DISSCUSSION_LINK}notifications`;
      });
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.openMsgWindowOnPageLoad = Boolean(op.get(params, "openMsgWin") === 'true');
        this.locationId = op.get(params, "locId");
        this.updateLocationData();
      });

  }
  async getSelectedUserName(username) {
    this.selectedUser = await this._userService.getUserByUserName(username);


  }

  ngOnInit() {
    this.editProfileBtn(this.router.url);
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationStart) {
        this.editProfileBtn(event.url);
      }
    });
       this.getLoginUser();
    this.getChatHistory()
    this.getNodeBBLoginUserSlug();
    this.broadcaster.isMessagingSettings.subscribe(value => {
      this.showMessagBtn = value
    })
    this.activatedRoute.params.subscribe((params: any) => {
      this.username = params.username;
     // this.profileUrl = `${environment.DISSCUSSION_LINK}notifications`;
       if(this.currentUser.username!=this.username){
        this.profileUrl = `${environment.DISSCUSSION_LINK}user/${this.username}/activity`;
        // this.username = this.currentUser.username
      }
      else
      {
        this.profileUrl = `${environment.DISSCUSSION_LINK}notifications`;
      }
      
      this.getUserByUserName();

      this.uploadImageService.uploadImageDone.subscribe((res: any) => {
        this.showLoader = res
      })
    });
 
    // this.getChatList();

    // This logic is added for converation (nodebb) app.
    // When users click the "Message" buttom from conversation application.
    // This will open the message popup form on loading the user profile page.
    // ------------------------------- START  --------------------------------
    setTimeout(() => {
      if (this.openMsgWindowOnPageLoad) {
        this.contactUs();
      }
    }, 1000);
    // -------------------------------- END  ----------------------------------

    // Update message button disable/enable
    this.broadcaster.updatefollowFollowing.subscribe((res: any) => {
      if(res){
        this.getFollowerFollowingCount(this.user.username);
      }
    })

  }

  editProfileBtn(url) {
    if (url.includes("message-chat")) {
      this.hideEditProfile = false
    } else if (url.includes("mediabooks")) {
      this.hideEditProfile = false
    }else if (url.includes("edit-profile")) {
      this.hideEditProfile = false
    }
    else if (url.includes("profile-info")) {
      this.hideEditProfile = false
    }
    else if (url.includes("security")) {
      this.hideEditProfile = false
    }
    else if (url.includes("messaging")) {
      this.hideEditProfile = false
    }
     else {
      this.hideEditProfile = true
    }
  }

  getChatHistory() {
    let currentUserId: any = null;
    if (isPlatformBrowser(this.platformId)) {
      currentUserId = JSON.parse(localStorage.getItem("currentUser") || 'null');
    }
    if (currentUserId) {  
      this._mainService.getUserChatList(currentUserId.data._id).subscribe((response: any) => {
        // console.log('results------------' + JSON.stringify(response, null, 4))
        this.isPreviousChatHistory = false
        for (const element of response.data) {
          const chat = element.user
          // console.log('sdsdsd--------3443------------' + JSON.stringify(chat, null, 4))
          if (chat.username == this.user.username) {
            this.isPreviousChatHistory = true
          }
        }
      })
    }
  }

  async getUserByUserName() {
    try {
      this.store
        .select("user")
        .pipe(takeUntil(this.destroy$))
        .subscribe((res) => {
          if (res && res.user && res.user.data) {
            this.user = res.user.data;
            if(res.user.data.role=='author'){
              this.userName =  this.user.first_name + " " + this.user.last_name;
            }else{
              this.userName =this.user.first_name +" " +this.user.last_name.charAt(0).toUpperCase() +".";
            } 
            this.getFollowerFollowingCount(this.user.username);
          }
        });
    } catch (e) {
    }
  }

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
  }

  getFileSize(files: any): any {
    let size = files[0].size;
    const fSExt: any = new Array("Bytes", "KB", "MB", "GB");
    let i = 0;
    while (size > 900) {
      size /= 1024;
      i++;
    }
    return { size: Math.round(Math.round(size * 100) / 100), fSExt: fSExt[i] };
  }


  updateLocationData() {
    this.bLocation = op.get(this.business, "locations", []);
    this.selectedLoc = this.bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.location = op.get(this.selectedLoc, "location");
    if (this.location) {
      const address: string = op.get(this.location, "address", "");
      const address2: string = op.get(this.location, "address2", "");
      const city: string = op.get(this.location, "city", "");
      const state: string = op.get(this.location, "state", "");
      const country: string = op.get(this.location, "country", "");
      const stateCode: string = op.get(this.location, "st", "");
      const zip: string = op.get(this.location, "zip", "");
      this.location.locFormat1 = [city, stateCode || state]
        .filter((o) => o)
        .join(", ")
        .trim();
      this.location.locFormat2 = [address, address2]
        .filter((o) => o)
        .join(" ")
        .trim();
      this.location.locFormat3 = [city, [stateCode || state, zip].join(" ")]
        .filter((o) => o)
        .join(", ")
        .trim();
      this.reviewOverview();
    }
  }
  business(business: any, arg1: string, arg2: undefined[]): any {
    throw new Error("Method not implemented.");
  }

  // getChatList() {
  //   // this.chatService.getChatList(this.user_id).subscribe((data: any) => {
  //     let data =this.chatService.loggedInUserChat;

  //     if(data.length > 0){
  //     data.data.forEach((element, i) => {
  //       if (this.currentUser['_id'] == element.usersDetail[0]._id) {
  //         data.data[i].userInfo = element.usersDetail[1]
  //       } else {
  //         data.data[i].userInfo = element.usersDetail[0]
  //       }
  //     });
  //     data.data = this.sortArrayByDate(data.data);
  //     this.userList = data;
  //     console.log("!!!!!!!!userpage list!!!!!!!!!",this.userList);

  //     this.options = data['data'].map(item => {
  //       if (this.currentUser._id == item.usersDetail[0]._id) {
  //         return { _id: item.usersDetail[1]._id, name: item.usersDetail[1].name, picture_url: item.usersDetail[1].picture_url, roomId:item.roomId,chats:item.chats }
  //       } else {
  //         return { _id: item.usersDetail[0]._id, name: item.usersDetail[0].name, picture_url: item.usersDetail[0].picture_url,roomId:item.roomId,chats:item.chats }

  //       }
  //     }

  //     );
  //   }
  //   //});

  // }
  async reviewOverview() {
    const res: any = await this.proReviewsService.reviewOverview(
      op.get(this.business, "_id"),
      op.get(this.location, "_id")
    );
    if (res && res.data) {
      this.avgRatings = op.get(res, "data.0.avgRatings", 0);
      this.totRatings = op.get(res, "data.0.total", 0);
    }
  }

  contactUs() {
    if (!this.currentUser) {
      // event.preventDefault();
      this.showMenu = true;
      this.SignUpDialogService.openModal(true);
    }
    else {
      // console.log("checking");
      console.log(
        "########################", this.selectedUser
      );
      this.currentUser['receiverUser'] = this.selectedUser;
      console.log("&&&&&&&&&&&&&&&&&&&&&&&&&&", this.currentUser);

      this.contactUsDialogService.openContactUsModal(this.currentUser);
    }
  }

  async changeProfile(event) {
    const files: any = event.target.files;
    const fileType: any =
      files.length && new RegExp(/\.(jpe?g|png|gif|webp|)$/i).test(files[0].name);
    const fSize: any = this.getFileSize(files);
    if (
      fileType &&
      ((fSize.fSExt === "KB" && fSize.size >= 20) ||
        (fSize.fSExt === "MB" && fSize.size <= 10))
    ) {
      this.dialogProfilePictureCropRef = this.dialog.open(
        ProfileImageCropComponent,
        {
          width: "754px",
          height: "600px",
          panelClass: "profile-img-crop-dialog",
          data: event,
        }
      );
      this.dialogProfilePictureCropRef.afterClosed().subscribe((result) => {
        if (result) {
          this.isLoading = true;
          this.uploadProfile(result);
          this.avatar.nativeElement.value = "";
        }
      });
    } else {
      await this.alertDialog.alert('Images must be between 20KB and 10MB in size.<br/> Format: JPEG, PNG, GIF and WEBP.', "", "425px", 'Check file format & size');
    }
  }

  getNodeBBLoginUserSlug() {
    this.store
      .select("nodeBB")
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res) => {
        if (res && res.loginUserSlug && res.loginUserSlug.data) {
          this.nodeBBLoginUserSlug = res.loginUserSlug.data;
          this.broadcaster.uuid(this.nodeBBLoginUserSlug.uuid);
        }
      });
  }

  async getFollowerFollowingCount(slug) {
    try {
      const resp: any = await this._userService.getFollowerFollowingCount(slug);
      if (resp.status === "success") {
        this.ffData = {};
        this.ffData.follower =
          resp.data && resp.data.follower ? resp.data.follower : 0;
        this.ffData.following =
          resp.data && resp.data.following ? resp.data.following : 0;
        this.ffData.isFollowing = resp.data && resp.data.isFollowing;
        this.ffData.isFollowingEachOther = resp.data && resp.data.isFollowingEachOther;
        // message btn enable by nishant on 10/10/2022.EWO-2017-NK 
        this.ffData.allow_message = resp.data && resp.data.allow_message;
        this.ffData.isFollower = resp.data && resp.data.isFollower;
        // this.ffData.disableButton = this.ffData.allow_message ? this.ffData.isFollower : true;
        this.ffData.disableButton = (!resp.data.isFollowingEachOther && resp.data.allow_message);
        this.ffData.blocked = resp.data.blocked;
        if(!resp.data.allow_message) this.ffData.disableButton = false;
        const isCurrUserPro = PRO_USER_ROLES.includes(this.currentUser.role);
        const isSimpleUser = USER_ROLES.includes(this.selectedUser.role);

        if(isCurrUserPro && isSimpleUser && resp.data.isFollowingEachOther) this.ffData.disableButton = false;

        // (!ffData.isFollowing || (!ffData.isFollower && ffData.allow_message)) ? true: false
      }
    } catch (e) {
      console.log("ViewProfileComponent -> getFollowerFollowingCount :: ", e);
    }
  }

  async followerFollowing() {
    if (!this.currentUser) {
      this.SignUpDialogService.openModal(true);
    }
    else {
      console.log('fff');
      try {
        const body: any = {};
        body.uuid = this.nodeBBLoginUserSlug.uuid;
        body.task =
          this.ffData && this.ffData.isFollowing ? "unfollow" : "follow";
        body.email = this.user.email;
        if (body.uuid && body.email) {
          await this._userService.followUnfollow(body);
          await this.getFollowerFollowingCount(this.user.username);
        }
      } catch (e) {
        console.log(
          "ProUserProfileComponent -> getFollowerFollowingCount :: ",
          e
        );
      }
    }

  }

  async uploadProfile(imageData) {
    const blob = this.dataURLtoBlob(imageData.cropImage);
    const file = imageData.file;
    const fd = new FormData();
    fd.append("picture", blob, file.name);
    await this.uploadImageService.uploadUserProfileImage(
      this.currentUser._id,
      fd
    );
    this.isLoading = false;
  }

  dataURLtoBlob(dataurl) {
    const arr: any = dataurl.split(",");
    const mime: any = arr[0].match(/:(.*?);/)[1];
    const bstr: any = atob(arr[1]);
    let n: any = bstr.length;
    const u8arr: any = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  changeCoverPhoto() {
    this.dialogChangeCoverPhotoRef = this.dialog.open(
      ChangeCoverPhotoComponent,
      {
        width: "946px",
        height: "750px",
        data: event,
      }
    );
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
  sortArrayByDate(data) {
    return data.sort((b, a) => new Date(b.chats[b.chats.length - 1].sentTime).getTime() - new Date(a.chats[a.chats.length - 1].sentTime).getTime());
  }
}
