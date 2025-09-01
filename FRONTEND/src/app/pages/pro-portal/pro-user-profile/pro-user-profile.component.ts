import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from "@angular/core";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { take, takeUntil } from "rxjs/operators";
import { Subject } from "rxjs";
import * as _ from "lodash";
import * as op from "object-path";
import  moment from "moment";

import { environment } from "../../../../environments/environment";
import { UserService } from "../../../_services/user/user.service";
import { AlertDialogService } from "../../../modal/alert/alert-dialog.service";
import { ProfileImageCropComponent } from "../../../modal/profile-image-crop/profile-image-crop.component";
import { ChangeCoverPhotoComponent } from "../../../modal/change-cover-photo/change-cover-photo.component";
import { ContactUsService } from "../../../modal/pro-modal/contact-us/contact-us.service";
import { AuthService } from "../../../_services/auth/auth.service";
import { ProUserService } from "../../../_services/pro-user/pro-user.service";
import { ProReviewsService } from "../../../_services/pro-reviews/pro-reviews.service";
import { PRO_USER_ROLES, USER_ROLES } from "../../../constant";
import { SaveInMediabookDialogService } from "../../../modal/save-in-mediabook/save-in-mediabook-dialog.service";
import { UploadImageService } from "../../../_services/upload-image/upload-image.service";
import { SignUpDialogService } from '../../../modal/sign-up-popup/sign-up-dialog.service';
import { MessageService } from "../../../pages/ewo/user-profile/message/message.service";
import { ProfileChecklistComponent } from "../../../modal/pro-modal/profile-checklist/profile-checklist.component";
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";

@Component({
  selector: "app-pro-user-profile",
  templateUrl: "./pro-user-profile.component.html",
  styleUrls: ["./pro-user-profile.component.scss"],
  standalone:false
})
export class ProUserProfileComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild("avatar") avatar: ElementRef;
  public username: any;
  public profileUrl: any;
  public communityUrl: any;
  public currentUser: any;
  public user: any;
  public ffData: any;
  public destroy$: any = new Subject<any>();
  public dialogProfilePictureCropRef: MatDialogRef<ProfileImageCropComponent>;
  public proUser: any;
  public business: any;
  public location: any;
  private user_id: any;
  public avgRatings: any = 0;
  public totRatings: any = 0;
  public bLocation: any;
  public selectedLoc: any;
  public locationId: any;
  public userRoles: any = USER_ROLES;
  public nodeBBLoginUserSlug: any;
  public isLoading: boolean = false;
  public openMsgWindowOnPageLoad: boolean = false;
  public saveBtnTxt: string = "Save";
  public showMenu: boolean = false;
  public isAbleToReview: boolean = false;
  public isReviewPage: boolean = false;
  public showLoader:boolean = true
  isNumberShown: any = false;
  selectedUser: any;
  userList: any;
  options: any;
  chatList: any;
  event$: any;
  public educationDetails: any;
  public dialogProfileChecklistRef: MatDialogRef<ProfileChecklistComponent>;
  public reviewParam: any = { s: 1, p: 1, rw: 1, r: -1 };
  public sortArr = [
    { name: "Facebook", value: 1 },
    { name: "You Tube", value: 2 },
    { name: "Instagram", value: 3 },
  ];

  public socialLinks = [];
  public selectedLink: any = null;
  public isSaved: boolean = false;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private auth: AuthService,
    private contactUsDialogService: ContactUsService,
    private SignUpDialogService: SignUpDialogService,
    private store: Store<any>,
    public dialog: MatDialog,
    public proUserService: ProUserService,
    private _userService: UserService,
    private alertDialog: AlertDialogService,
    private proReviewsService: ProReviewsService,
    public saveInMediabookDialog: SaveInMediabookDialogService,
    private uploadImageService: UploadImageService,
    private mediaBookItemsService: MediaBookItemsService,
    public messageService: MessageService
  ) {
    this.activatedRoute.params
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.username = op.get(params, "username");
        this.getSelectedUserName(this.username);
        this.profileUrl = `${environment.DISSCUSSION_LINK}user/${this.username}`;
        //this.communityUrl = `${environment.DISSCUSSION_LINK}notifications`
      });
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.openMsgWindowOnPageLoad = Boolean(
          op.get(params, "openMsgWin") === "true"
        );
        this.locationId = op.get(params, "locId");
        this.updateLocationData();
      });
  }

  async getSelectedUserName(username) {
    this.selectedUser = await this._userService.getUserByUserName(username);
    this.showLoader = false;
  }

  ngAfterViewInit(): void {
    if (this.router.url.includes("/pro/user") && this.router.url.includes("/review/add")) {
      this.isReviewPage = true
    } else {
      this.isReviewPage = false
    }
  }

  async ngOnInit() {
    await this.getLoginUser();
    await this.getProUser();
    await this.getNodeBBLoginUserSlug();
    
     if(this.currentUser.username!=this.username){
      this.communityUrl = `${environment.DISSCUSSION_LINK}user/${this.username}/activity`;
    }
    else
    {
      this.communityUrl = `${environment.DISSCUSSION_LINK}notifications`;
    }
    // This logic is added for converation (nodebb) app.
    // When users click the "Message" buttom from conversation application.
    // This will open the message popup form on loading the user profile page.
    // ------------------------------- START  --------------------------------
    setTimeout(() => {
      if (this.openMsgWindowOnPageLoad) {
        this.contactUs();
      }
    }, 1000);

    this.listReviews();
    this.uploadImageService.uploadImageDone.subscribe((res: any) => {
      this.showLoader = res
    })
    // this.chatService.getChatList(this.currentUser._id).subscribe(data => {
    //   this.chatList = data;
    //   console.log("###########################", this.chatList)
    // });
    // -------------------------------- END  ----------------------------------
  }

  saveProToMB() {
    if (!this.currentUser) {
      this.SignUpDialogService.openModal(true);
    } else {
      const bLocation: any = op.get(this.user, "business.locations", []);
      const selectedLoc: any = bLocation.find((o: any) => o.is_default);
      const location = op.get(selectedLoc, "location");
      const newObj: any = {};
      newObj._id = op.get(this.user, "_id", "");
      newObj.content = op.get(this.user, "username", "");
      newObj.subject = op.get(this.user, "business.name.name", "");
      newObj.description = op.get(location, "description", "");
      newObj.picture_thumb_url = op.get(this.user, "picture_url", "");
      newObj.type = "PRO";
      const dialogRef = this.saveInMediabookDialog.openModal(newObj);
      dialogRef.afterClosed().subscribe(result => {
        if (result && result.saved) {
          this.isSaved = true;
        }
      });
    }
  }

  getUserByUserName() {
    try {
      this.store
        .select("user")
        .pipe(takeUntil(this.destroy$))
        .subscribe(async (res) => {
          const user: any = op.get(res, "user.data");
          if (user) {
            this.user = user;
            this.getFollowerFollowingCount(this.user.username);
            if (user.username !== op.get(this.currentUser, "username")) {
              await this.auth.getProUser(user._id);
            }
          }
        });
    } catch (e) {
      console.log("ProUserProfileComponent -> getUserByUserName :: ", e);
    }
  }

  async getProUser() {
    // await this.getSelectedUserName(this.username);
    await this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$), take(1))
      .subscribe((res) => {
        console.log(res, 'res')
        if (res && res.proUser) {
          let isProvider =
            res.proUser.role === "pro-basic" ||
            res.proUser.role === "pro-premium";
          if (!isProvider) {
            return;
          }
          this.user_id = res.proUser._id;
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
          this.business.launch = moment(this.business.launch).format(
            "MMMM YYYY"
          );
          if (this.business && this.business.category && this.business.category.subcategories) {
            this.business.subCategory =
              this.business.category.subcategories.reduce((a, o) => {
                return this.business.subcategory === o._id ? o : a;
              }, {});
          }
          this.educationDetails = res.proUser.education;
          const business = op.get(res.proUser, "business");
          if ( !business.is_published && this.currentUser._id == this.proUser._id ) {
            setTimeout(() => {
              this.openProfileChecklistModel();
            }, 1000);
          }
          this.updateLocationData();
        }
      });
  }

  getNodeBBLoginUserSlug() {
    this.store
      .select("nodeBB")
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res) => {
        if (res && res.loginUserSlug && res.loginUserSlug.data) {
          this.nodeBBLoginUserSlug = res.loginUserSlug.data;
        }
      });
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
      const stateCode: string = op.get(this.location, "state_code", "");
      const zip: string = op.get(this.location, "zip", "");
      this.location.locFormat1 = [city, stateCode || state]
        .filter((o) => o)
        .join(", ")
        .trim();
      this.location.locFormat2 = [address, address2]
        .filter((o) => o)
        .join(" ")
        .trim();
         
      if(this.location.hide_address){
        this.location.locFormat2="";
      }
      this.location.locFormat3 = [city, [stateCode || state, zip].join(" ")]
        .filter((o) => o)
        .join(", ")
        .trim();
      this.socialLinks = this.location?.social_links;
      if(this.socialLinks.length == 0 ) this.socialLinks = [{name: 'None', disabled: true}]
      this.reviewOverview();
    }
  }

  public locationChange() {
    this.locationId = op.get(this.selectedLoc, "location._id");
    const URL: any = this.router.url.split("?")[0];
    switch (URL) {
      case `/pro/user/${this.username}`:
      case `/pro/user/${this.username}/services`:
      case `/pro/user/${this.username}/problems`:
      case `/pro/user/${this.username}/review`:
      case `/pro/user/${this.username}/review/add`:
        this.router.navigate([URL], {
          queryParams: { locId: this.locationId },
        });
        break;
    }
  }

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
          console.log(this.currentUser, 'currentUser')
        this.getUserByUserName();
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

  async changeProfile(event) {
    const files: any = event.target.files;
    if (
      files[0].type == "image/png" ||
      files[0].type == "image/jpeg" ||
      files[0].type == "image/jpg" ||
      files[0].type == "image/gif" ||
      files[0].type == "image/webp"
    ) {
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
        // this.isLoading = true;
        // this.dialogProfilePictureCropRef.close().subscribe((result) => {
        //   this.isLoading = result;
        //   this.avatar.nativeElement.value = "";
        // });
        this.dialogProfilePictureCropRef.afterClosed().subscribe((result) => {
          if (!!result) {
            this.isLoading = true;
            this.uploadProfile(result);

            this.avatar.nativeElement.value = "";
          } 
        });
        // this.isLoading = false;
      } else {
        this.alertDialog.alert('Images must be between 20KB and 10MB in size.<br/> Format: JPEG, PNG, GIF and WEBP.', "", "425px", 'Check file format & size');
      }
    } else {
      let msg = "";
      msg += "Images must be between 20KB and 10MB in size.<br/> Format: JPEG, PNG, GIF and WEBP.<br/>";
      this.alertDialog.alert(
        msg,
        "",
        "425px",
        "Check file format & size"
      );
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
    this.dialog.open(ChangeCoverPhotoComponent, {
      width: "946px",
      height: "750px",
      data: event,
    });
  }

  redirectToLocation() {
    let url = "https://www.google.com/maps/search/?api=1&query=";
    let econdedUrl = encodeURI(
      this.user.business.locations[0].location.address +
      this.user.business.locations[0].location.address2 +
      "," +
      this.user.business.locations[0].location.city +
      "," +
      this.user.business.locations[0].location.state +
      "," +
      this.user.business.locations[0].location.country
    );
    url = url.concat(econdedUrl);
    window.open(url, "_blank");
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
        this.ffData.isFollowingEachOther =
          resp.data && resp.data.isFollowingEachOther;
        this.ffData.isFollower = resp.data && resp.data.isFollower;
        // message btn enable by nishant on 28/10/2022.EWO-2017-NK 

        this.ffData.allow_message = resp.data && resp.data.allow_message;
        this.ffData.blocked = resp.data.blocked;

        if(USER_ROLES.includes(this.currentUser.role) && PRO_USER_ROLES.includes(this.user.role)){
          this.ffData.disableButton = false;
        } else {
          this.ffData.disableButton = this.ffData.allow_message ? !this.ffData.isFollower : false
        }

        // const disableMessageButton = document.getElementById('disableMessageButton') 
        // const disableMessageBtn = document.getElementById('disableMessageBtn') 

        // if((disableMessageButton || disableMessageBtn)  && (!this.ffData.allow_message || (this.ffData.isFollowingEachOther && this.ffData.isFollowing))){
        //   disableMessageButton ? disableMessageButton.removeAttribute('disabled') : disableMessageBtn.removeAttribute('disabled')
        //   disableMessageButton ? disableMessageButton.style.background = '#3aa757' : disableMessageBtn.style.background = '#3aa757';
        // }else{
        //   disableMessageButton ? disableMessageButton.setAttribute('disabled', 'true') : disableMessageBtn.setAttribute('disabled', 'true')
        //   disableMessageButton ? disableMessageButton.style.background = '#333' : disableMessageBtn.style.background = '#333'
        // }
      }
    } catch (e) {
      console.log("ViewProfileComponent -> getFollowerFollowingCount :: ", e);
    }
  }

  writeReview() {
    this.alertDialog.openWriteAReview('').then((ele: any) => {
      this.listReviews();
      this.reviewOverview();
    });
  }

  contactUs() {
    if (!this.currentUser) {
      // event.preventDefault();
      this.showMenu = true;
      this.SignUpDialogService.openModal(true);
    } else {
      // let data = this.messageService.getChats(this.currentUser._id);
      this.currentUser["receiverUser"] = this.selectedUser;
      this.contactUsDialogService.openContactUsModal(this.currentUser);
    }
  }

  async publishProfile() {
    console.log('ssdsd==-------' + this.business.allow_publish)
    if (this.business.allow_publish) {
      const data = { is_published: true };
      await this.proUserService.updateProUser(
        this.user_id,
        op.get(this.location, "_id"),
        data
      );
      await this.auth.getProUser();
      this.getProUser();
    } else {
      let msg: any = "";
      msg += "Your business name matched an existing account. We are checking for duplication. ";
      msg += "Your account will be published as soon as we complete verification.";
      await this.alertDialog.alertCustom(msg, "", "420px", 'Profile is under review');
    }
  }

  async listReviews() {
    try {
      await this.proReviewsService
        .listReviews(
          op.get(this.business, "_id"),
          op.get(this.location ? this.location : this.business?.locations[0]?.location, "_id")
        )
        .then((res: any) => {
          this.isAbleToReview = !res.data.length;
          // EWO-4430 (User must not be able to review the same Pro multiple times)
          const hasReviewed = res.data.findIndex((ele: any) => {
            return this.currentUser._id == ele.user._id
          });
          this.isAbleToReview = hasReviewed > -1 ? false : true;
          
          // res.data.forEach((ele: any) => {
          //   if (this.currentUser._id !== ele.user._id) {
          //     this.isAbleToReview = true;
          //   }
          //   // else {
          //   // }
          // });
        });;
    } catch (error) {
      console.error("ERROR --> ", error);
    }
    // this.proReviewsService
    //   .listReviews(
    //     op.get(this.business, "_id"),
    //     op.get(this.business.locations[0].location, "_id")
    //   )
    //   .then((res: any) => {
    //     this.isAbleToReview = !res.data.length;
    //     res.data.forEach((ele: any) => {
    //       if (this.currentUser._id !== ele.user._id) {
    //         this.isAbleToReview = true;
    //       }
    //       // else {
    //       // }
    //     });
    //   });
  }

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

  async followerFollowing() {
    if (!this.currentUser) {
      this.SignUpDialogService.openModal(true);
    } else {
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

  public toggleLeftSideInfo() {
    let isShow: any = false;
    switch (this.router.url.split("?")[0]) {
      case `/pro/user/${this.username}`:
      case `/pro/user/${this.username}/services`:
      case `/pro/user/${this.username}/problems`:
      case `/pro/user/${this.username}/review`:
      case `/pro/user/${this.username}/review/add`:
        isShow = true;
        break;
    }

    if(this.router.url.split("?")[0].includes(`/pro/user/${this.username}/review/`)){
       isShow = true;
    } else {
      return isShow;
    }
    return isShow;
  }
  displayNumber() {
    this.store.select("loginUser").subscribe((res) => {
      var currentUser =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      if (currentUser) {
        this.isNumberShown = true;
      }
    });
  }

  openProfileChecklistModel(){
    this.dialogProfileChecklistRef = this.dialog.open(ProfileChecklistComponent,{
      disableClose: true,
      width: '710px'
    });
  }

  openSocialLink(event: any){
    this.selectedLink = '';
    setTimeout(() => {
      this.selectedLink = null;
    }, 500);
    if(event.link){
      window.open(event.link, '_blank')
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
