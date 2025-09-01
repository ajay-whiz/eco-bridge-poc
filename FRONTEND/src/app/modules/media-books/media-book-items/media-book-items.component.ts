import { UntypedFormBuilder } from '@angular/forms';
import { Validators } from '@angular/forms';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { moveItemInArray } from "@angular/cdk/drag-drop";
import { ActivatedRoute, Router } from "@angular/router";
import { DomSanitizer } from "@angular/platform-browser";
import { takeUntil, take } from "rxjs/operators";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
// import { ScrollEvent } from "ngx-scroll-event"; //temp comment
import { NgxSpinnerService } from "ngx-spinner";
import * as _ from "lodash";
import * as op from "object-path";
import {Location} from '@angular/common';
import { CreateMediaBookComponent } from "../create-media-book/create-media-book.component";
import { environment } from "../../../../environments/environment";
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";
import { CopyToMediabookComponent } from "../copy-to-mediabook/copy-to-mediabook.component";
import { ShareMediaBookComponent } from "../share-media-book/share-media-book.component";
import { ShareMediaBookItemComponent } from "../share-media-book-item/share-media-book-item.component";
import { DeleteDialogService } from "../../../modal/delete/delete-dialog.service";
import { ShareViaEmailDialogService } from "../../../modal/share-via-email/share-via-email-dialog.service";
import { MainService } from "../../../_services/main.service";
import { AlertDialogService } from "../../../modal/alert/alert-dialog.service";
import { PRO_USER_ROLES, SpaceValidator, USER_ROLES } from "../../../constant";
import { LinkToMediabookService } from "../link-to-media-book/link-to-mediabook.service";
import { MediaBookService } from "../../../_services/media-book/media-book.service";
import { ManageVanityLinksComponent } from "../manage-vanity-links/manage-vanity-links.component";
import { UserService } from "../../../_services/user/user.service";
import { GetSharedMediaBookAction, UploadNewImageMBAction } from "../../../store/actions/media-book-action";
import { SignUpDialogService } from "../../../modal/sign-up-popup/sign-up-dialog.service";
import { UploadImageService } from "../../../_services/upload-image/upload-image.service";
import { UploadingImgesComponent } from '../../../modal/uploading-imges/uploading-imges.component';
import { NgSelectComponent } from '@ng-select/ng-select';

declare var $: any;

@Component({
  selector: "app-media-book-items",
  templateUrl: "./media-book-items.component.html",
  styleUrls: ["./media-book-items.component.scss"],
  standalone:false
})
export class MediaBookItemsComponent implements OnInit, OnDestroy {
  @ViewChild('titleText') invTextER: ElementRef;
  @ViewChild('filterSelect') filterSelect: NgSelectComponent;

  public WP_STORIES_LINK = environment.WP_STORIES_LINK;
  public SITE_URL = environment.SITE_URL;
  public copyToMediabookDialogRef: MatDialogRef<CopyToMediabookComponent>;
  public manageVanityLinksDialogRef: MatDialogRef<ManageVanityLinksComponent>;
  public dialogCreateMediaBookRef: MatDialogRef<CreateMediaBookComponent>;
  public dialogShareMediaBookRef: MatDialogRef<ShareMediaBookComponent>;
  public actions: any = [
    // { name: "Edit Mediabook", disabled: true, groupByVal: 'Mediabook' },
    { name: "Upload images", disabled: true, groupByVal: 'Mediabook' },
    { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
    // { name: "Set cover image", disabled: true, groupByVal: 'Mediabook' },
    // { name: "Setup vanity link", disabled: true, groupByVal: 'Vanity links' },
    { name: "Manage vanity links", disabled: true, groupByVal: 'Vanity links' },
    // { name: "Delete (selected)", disabled: true, groupByVal: 'Selected Items' },
    // { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected Items' },
    // { name: "Email selected item", disabled: true, groupByVal: 'Selected Items'},
    // { name: "Share (social)", disabled: true, groupByVal: 'Selected Items'}
  ];
  public filterByArr: any = [
    { name: "All", value: "" },
    { name: "Pro profiles", value: "PRO" },
    { name: "Experiences", value: "XP" },
    { name: "Stories", value: "ST,IMG" },
  ];

  public containType:any = [
    {
        type:'XP',
        value:'/assets/img/gallery.svg'
    },
    {
        type:'IMG',
        value:'/assets/img/book.svg'
    },
    {
        type:'PRO',
        value:'/assets/img/professional.svg'
    },
]

public socialShare: any[] = [
  // {url: '', type: 'COPY', name: 'Copy link', icon: 'copy-url'},   
  // {url: '', type: 'EMAIL', name: 'Email', icon: 'email'},   
  {url: 'https://www.facebook.com/sharer/sharer.php', type: 'FACEBOOK', name: 'Facebook', icon: 'facebook-f'},
  // {url: '#', type: 'INSTAGRAM', name: 'Instagram', icon: 'instagram'},
  // {url: '#', type: 'Messenger', name: 'Messenger', icon: 'messenger'},
  // {url: '#', type: 'Bluesky', name: 'Bluesky', icon: 'bluesky'},
  // {url: '#', type: 'Threads', name: 'Threads', icon: 'threads'},
  // {url: 'https://t.me/share/url', type: 'TELEGRAM', name: 'Telegram', icon: 'telegram'},  
  // {url: 'https://api.whatsapp.com/send', type: 'WHATSAPP', name: 'Whatsapp', icon: 'whats-app'},
  // {url: 'https://www.reddit.com/submit', type: 'REDDIT', name: 'Reddit', icon: 'reddit'},
  // {url: '#', type: 'Tumblr', name: 'Tumblr', icon: 'tumblr'},
  // {url: 'https://www.pinterest.com/', type: 'Pinterest', name: 'Pinterest', icon: 'pinterest'},  
  {url: 'https://twitter.com/intent/tweet', type: 'TWEET', name: 'Twitter', icon: 'twitter'}, 
  {url: 'https://www.linkedin.com/shareArticle', type: 'LINKEDIN', name: 'LinkedIn', icon: 'linkedin-in'}
];
public selectedSocialShare: any = {name: ''};

  public selectedFilterBy: any;
  public selectedAction: any;
  public mediaBookId: any;
  public mediaBookObj: any;
  public loading = false;
  public mediaBookItems: any[];
  public publishedMBItems: any = [];
  public destroy$: any = new Subject<any>();
  public isScrollChange: any = false;
  public pageNo: any = 1;
  public currentUser: any;
  public user: any;
  public business: any;
  public disable: any;
  public isMixContent: any;
  public mediaBookCreatorId: any;
  public mediaBookOwner:any;
  public mediaBookSharing: any;
  public proUserRoles: any = PRO_USER_ROLES;
  public userRoles: any = USER_ROLES;
  // public userShortName: string = '';
  public userUrl: string = '';
  public submitted: any = false;
  public showDescriptionEdit: boolean = false;
  public desc: string = ''
  public errMsg: any;
  public SharedUser:any;
  public access:any;
  public shareOptionsList: any = [
    { name: "Members", value: "Members" },
    { name: "Email", value: "Email" },
    { name: "Social", value: "Social" },
  ];
  public selectedShareOption:any;
  public allMBItems: any;
  public navigationUrl: any;
  public toggleValue: any;
  public mbOwnerDetails: any = {};
  public authToken: any;
  public isSharedViaEmail: boolean = false;
  public showTitleEdit: boolean = false;
  public numberOfCharacters = 0;
  public showUploadImageModel: boolean = true;
  public filterApply: boolean = false;
  public firstChildData$: any;
  isfirstTimeLoad: boolean = true;
  public toolTipMessage = "For Experiences only";
  public descriptionFormChange: boolean = false;
  public descriptionFormBtnName: string = 'Save';
  public titleFormChange: boolean = false;
  public titleFormBtnName: string = 'Save';

  constructor(
    private store: Store<any>,
    public sanitizer: DomSanitizer,
    public dialog: MatDialog,
    private spinner: NgxSpinnerService,
    private linkToMediaBookService: LinkToMediabookService,
    public router: Router,
    public alertDialog: AlertDialogService,
    private shareViaEmailDialogService: ShareViaEmailDialogService,
    private _mainService: MainService,
    private activatedRoute: ActivatedRoute,
    private mediaBookService: MediaBookService,
    private mediaBookItemsService: MediaBookItemsService,
    private deleteDialog: DeleteDialogService,
    private _location: Location,
    private _userService: UserService,
    public signUpDialogService: SignUpDialogService,
    private uploadImageService: UploadImageService,
    private formBuilder: UntypedFormBuilder
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.mediaBookId = params['id'];
      if(!this.isfirstTimeLoad){
        this.ngOnInit();
      }
      this.isfirstTimeLoad = false;
    });
    this.mediaBookItemsService.allMBItems.subscribe(res => {
      this.allMBItems = res;
    })
    this.activatedRoute.queryParams.subscribe((params) => {
      this.authToken = params['auth'];
      this.isSharedViaEmail = !!this.authToken
    });
    this.getLoginUser();
  }

  async ngOnInit() {
    window.scrollTo(0, 0);
    if(this.mediaBookId && this.authToken){
      this.pageNo = 1;
      await this.getMediaBookItems();
      await this.getProUser();
      await this.getUserByUserName();

      const userDetails:any = await this._userService.getUserByUserName(this.mediaBookCreatorId.username, true);
      this.mbOwnerDetails.picture_url = userDetails.data.picture_url;
      if (userDetails.data.role == 'user_basic') {
        this.mbOwnerDetails.mbOwnerLocation = userDetails.data.city + ', ' + userDetails.data.state_code; 
        this.mbOwnerDetails.mbOwnerCategory = userDetails.data.occupation; 
      } else {
        this.mbOwnerDetails.mbOwnerLocation = userDetails.data.business.locations[0].location.city + ', ' + userDetails.data.business.locations[0].location.state_code; 
        this.mbOwnerDetails.mbOwnerCategory = userDetails.data.business.category.name;       
      }

      const response: any = await this._userService.getFollowerFollowingDatainMB(this.mediaBookCreatorId.username);
      if(response && response.data){
        this.mbOwnerDetails.mbOwnerFollowersCount = response.data.follower;
        this.mbOwnerDetails.mbOwnerFollowingCount = response.data.following;
      }
      
    } else if (this.mediaBookId) {
      // await this.getLoginUser();
      this.pageNo = 1;
      await this.getProUser();
      await this.getUserByUserName();
      await this.getMediaBookItems("");
      await this.getImageUploading();
      const res:any = await this.mediaBookService.getMediaBook(this.mediaBookId);
      
      if(res.data.sharing && res.data.sharing.length > 0){
        const isShared = res.data.sharing.find(item => item.user._id == this.currentUser._id);
        if(res.data.private && isShared){
          const url = isShared.user.role == "user_basic" ? `user/${res.data.created_by.username}/` : `pro/user/${res.data.created_by.username}/` 
          this.router.navigate([`${url}mediabooks`]);
         }
       }
      this.navigationUrl = res.data.created_by.role  == "user_basic" ? `user/${res.data.created_by.username}` : `pro/user/${res.data.created_by.username}` ;
      this.toggleValue = res.data.private ? "Private" : "Public";
      
      let response:any;
        response =  await this._userService.getFollowerFollowingDatainMB(res.data.created_by.username);

      if(response && response.data){
        this.mbOwnerDetails.mbOwnerFollowersCount = response.data.follower;
        this.mbOwnerDetails.mbOwnerFollowingCount = response.data.following;
      }
      if(this.currentUser.username !== res.data.created_by.username){
        let userDetails:any;
         userDetails = await this._userService.getUserByUserName(res.data.created_by.username, false);
        this.mbOwnerDetails.picture_url = userDetails.data.picture_url;
        if (userDetails.data.role == 'user_basic') {
          this.mbOwnerDetails.mbOwnerLocation = userDetails.data.city + ', ' + userDetails.data.state_code; 
          this.mbOwnerDetails.mbOwnerCategory = userDetails.data.occupation; 
        } else{
          this.mbOwnerDetails.mbOwnerLocation = userDetails.data.business.locations[0].location.city + ', ' + userDetails.data.business.locations[0].location.state_code; 
          this.mbOwnerDetails.mbOwnerCategory = userDetails.data.business.category.name;       
        }
      } else {
        this.mbOwnerDetails.picture_url = this.user.picture_url;
        if (this.user.role == 'user_basic') {
          this.mbOwnerDetails.mbOwnerLocation = this.user.city + ', ' + this.user.state_code; 
          this.mbOwnerDetails.mbOwnerCategory = this.user.occupation; 
        } else{
          this.mbOwnerDetails.mbOwnerLocation = this.user.business.locations[0].location.city + ', ' + this.user.business.locations[0].location.state_code; 
          this.mbOwnerDetails.mbOwnerCategory = this.user.business.category.name;     
        }
      }
    }
    this.mediaBookService.editVAnityLinkPopupClosed.subscribe(res =>{
      if(res){
        this.pageNo = 1;
        this.getMediaBookItems();
      }
    })
  }

  // openDialog() {
  //   const dialogRef = this.dialog.open(ManageVanityLinksComponent);

  //   dialogRef.afterClosed().subscribe(result => {
  //   });
  // }

  goToUploadMB(name) {
    if (name === "Upload images") {
      if(this.showUploadImageModel){
        const dialogRef = this.dialog.open(UploadingImgesComponent, {
          width: "530px",
          height: "",
          disableClose: true,
        })
  
        dialogRef.afterClosed().subscribe((res: any) => {
          if(res){
            this.showUploadImageModel = !res.doNotShowAgainCheck;
            if (document.getElementById("getUploadImageFile")) {
                document.getElementById("getUploadImageFile").click();
            }
          }
        })
      } else {
        if (document.getElementById("getUploadImageFile")) {
          document.getElementById("getUploadImageFile").click();
      }
      }
 
      // close for sometime
      // if (document.getElementById("getUploadImageFile")) {
      //   document.getElementById("getUploadImageFile").click();
      // }

      return;
      const urlPrefix: any =
        PRO_USER_ROLES.indexOf(this.currentUser.role) > -1
          ? "/pro/manage-media"
          : "/user";
      this.router.navigate([`${urlPrefix}/${this.user.username}/mediabooks/${this.mediaBookId}/upload`],
      {queryParams:{type:'uploadFiles'}});
    }
  }

  editMediabook(id){
    if (id) {
      const urlPrefix: any =
        PRO_USER_ROLES.indexOf(this.currentUser.role) > -1
          ? "/pro/manage-media"
          : "/user";
      this.router.navigate([
        `${urlPrefix}/${this.user.username}/mediabooks/${this.mediaBookId}/upload/edit/${id}`]);
    }
  }
  // clicking on image in private/public Mediabook issue resolve by nishant on 29/10/2022.EWO-2838
  StagingMediabook(id, event){
    if (id) {
      const urlPrefix: any =
        PRO_USER_ROLES.indexOf(this.currentUser.role) > -1
          ? "/pro/manage-media"
          : "/user";

      if(event.ctrlKey){
        console.log(urlPrefix, 'urlPrefix')
        const navigateURL = this.SITE_URL + `${urlPrefix}/${this.user.username}/mediabooks/${this.mediaBookId}/upload/staging_edit/${id}`;
        window.open(navigateURL , '_blank')
      } else {
        this.router.navigate([
          `${urlPrefix}/${this.user.username}/mediabooks/${this.mediaBookId}/upload/staging_edit/${id}`]);
      }
    }
  }

  updateDDAction(isShared: any) {
    if (isShared) {
      // shared MB can edit changes by nishant on 16/09/2022.EWO-1560
      if (this.mediaBookObj.private) {
        if (this.mediaBookObj.sharingAccess && this.mediaBookObj.sharingAccess.access == 1) {
          this.actions = [
            // { name: "Edit Mediabook", disabled: false, groupByVal: 'Mediabook' },
            { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
            // { name: "Upload images", disabled: false, groupByVal: 'Mediabook' },
            // { name: "Copy to Mediabook", disabled: false, groupByVal: 'Selected Items' }
          ];
        } else {
          this.actions = [
            { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' }
          ];
        }
        // This is Public case
      } else if(this.mediaBookObj.sharingAccess && this.mediaBookObj.sharingAccess.access == 1){
        this.actions = [
          // { name: "Edit Mediabook", disabled: false, groupByVal: 'Mediabook' },
          // { name: "Upload images", disabled: false, groupByVal: 'Mediabook' },
          { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
          // { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected Items' },
        ];
      } else if(this.mediaBookObj.sharingAccess && this.mediaBookObj.sharingAccess.access == 0){
        this.actions = [
          // { name: "Edit Mediabook", disabled: false, groupByVal: 'Mediabook' },
          { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
          // { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected Items' },
          // { name: "Upload images", disabled: false, groupByVal: 'Mediabook' }
        ];
      } else {
          this.actions = [
            { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
          ];
        } 
      // this.actions = [
      //   // { name: "Share (social)", disabled: true },
      //   { name: "Email selected item", disabled: true },
      //   { name: "Copy to mediabook", disabled: true, groupByVal: 'Selected Items' },
      // ];
    } 
    else {
      this.actions = [
        { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
        // { name: "Set cover image", disabled: true, groupByVal: 'Mediabook' },
        // { name: "Share (social)", disabled: true },
        // { name: "Email selected item", disabled: true, groupByVal: 'Selected Items' },
        // { name: "Setup vanity link", disabled: true, groupByVal: 'Vanity links' },
        { name: "Manage vanity links", disabled: false, groupByVal: 'Vanity links' },
        // { name: "Delete (selected)", disabled: true, groupByVal: 'Selected Items' },
        // { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected Items' },
        // { name: "Email selected item", disabled: true, groupByVal: 'Selected Items'},
        // { name: "Share (social)", disabled: true , groupByVal: 'Selected Items'}
      ];
      if (this.mediaBookObj.name !== "Saved Items") {
        this.actions.unshift({ name: "Upload images", disabled: false, groupByVal: 'Mediabook' });
        // this.actions.unshift({ name: "Edit Mediabook", disabled: false, groupByVal: 'Mediabook' });
      }
      if (this.publishedMBItems.length > 0) {
        this.actions.find((o) => {
          if (o.name == "View Slideshow") {
            o.disabled = false;
          }
        })
      }
      if ((this.mediaBookItems && this.mediaBookItems.length) ? this.mediaBookItems.length : 0 > 0) {
        this.actions.find((o) => {
          if (o.name == "View Slideshow") {
            o.disabled = false;
          }
          if (o.name == "Manage vanity links") {
            o.disabled = false;
          }
        })
      } else {
        this.actions.find((o) => {
          if (o.name == "View Slideshow") {
            o.disabled = true;
          }
          if (o.name == "Manage vanity links") {
            o.disabled = true;
          }
        })
      }
    }
  }

  async changeFilterBy() {
    this.pageNo = 1;
     // Close the select dropdown after selection
     if (this.filterSelect) {
      this.filterSelect.close();
    }
    if(this.isSharedViaEmail){
      await this.mediaBookItemsService.getSharedMediaBookItemList(
        this.mediaBookId,
        this.authToken,
        this.pageNo,
        this.selectedFilterBy,
        true
      ).then((res: any) => {
        this.filterApply = true;
      });
    } else {
      
      await this.mediaBookItemsService.getMediaBookItemList(
        this.mediaBookId,
        { type: this.selectedFilterBy },
        this.pageNo,
        true
      ).then((res: any) => {
        this.filterApply = true;
      });
    }
   
  }

  actionChange() {
    if (!this.selectedAction) {
      this.actions = this.actions.map((o) => {
        o.disabled = o.name !== "Actions";
        return o;
      });
      this.mediaBookItems = this.mediaBookItems.map((o: any) => {
        o.checked = false;
        return o;
      });
    } else {
      switch (this.selectedAction.name) {
        case "Edit Mediabook":
          this.updateMediaBook();
          break;
        case "Upload images":
          this.goToUploadMB(this.selectedAction.name);
          break;
        case "Delete (selected)":
          this.deleteMediaBookItem();
          break;
        case "Setup vanity link":
          // this.linkToMediaBook();
          break;
        case "Copy to Mediabook":
          // this.copyToMediaBookItem();
          break;
        // case "Email selected item":
        //  this.shareViaEmail();
        //   break;
        // case "Share (social)":
        //   this.shareMediaBookItem();
        //   break;
        case "Set cover image":
          // this.setCover();
          break;
        case "View Slideshow":
          this.viewSlideshow();
          break;
        case "Manage vanity links":
          this.manageVanityLinks();
          break;
      }
      this.selectedAction = { ...this.selectedAction, name: "Actions" };
    }
  }

  viewSlideshow() {
    this.router.navigate(["/mediabook/slideshow/" + this.mediaBookId]);
  }

  actionsDropdownOpen($event) {
    var actionDropdownTarget = $event.currentTarget;
    actionDropdownTarget
      .querySelectorAll(".ng-dropdown-panel .ng-option")
      .forEach(function (item, index) {
        var actionDropdownInnerText = item.querySelector("span").innerHTML;
        if (actionDropdownInnerText.indexOf("[") != -1 && actionDropdownInnerText.indexOf("]") != -1) {
          var isDisabled = item.classList.contains("ng-option-disabled")
          if (isDisabled) {
            item.querySelector("span").innerHTML = item.innerText
              .replace("[", "<span class='text-danger' style='opacity:0.6'>")
              .replace("]", "</span>");
          } else {
            item.querySelector("span").innerHTML = item.innerText
              .replace("[", "<span class='text-danger'>")
              .replace("]", "</span>");
          }
        }
      });
  }

  checkboxChange() {
    const filterData: any = this.mediaBookItems.filter((o) => o.checked);
    if (filterData.length > 0) {
      if (!this.mediaBookObj.private) {
        this.actions = this.actions.map((o) => {
          if (
            // o.name === "Email selected item" ||
            // o.name === "Share (social)" ||
            // o.name === "Set cover image" ||
            o.name === "Manage vanity links" ||
            // o.name === "Upload images" ||
            // o.name === "Copy to Mediabook" ||
            // o.name === "Setup vanity link" ||
            // o.name === "Edit mediabook" ||
            o.name === "Upload images"
          ) {
            // if (o.name === "Set cover image" && filterData.length === 1) {
            //   const type: any = op.get(filterData, "0.type");
            //   o.disabled = type === "ST";
            //   const status: any = op.get(filterData, "0.status");
            //   if (status === "Staging") {
            //     o.disabled = status === "Staging";
            //   }
            //   // o.disabled = status === "Staging";
            //   // o.disabled = type === "ST";
            // } else {
            //   o.disabled = !(filterData.length === 1);
            // }
            // if (
            //   o.name === "Email selected item" &&
            //   filterData.length === 1
            // ) {
            //   const status: any = op.get(filterData, "0.status");
            //   o.disabled = status === "Staging";
            //   o.isShown = true
            // }
            if (o.name === "Manage vanity links" && filterData.length === 1) {
              const status: any = op.get(filterData, "0.status");
              o.disabled = status === "Staging";
            }
            // if (o.name === "Copy to Mediabook" && filterData.length >= 1) {
            //   const status: any = op.get(filterData, "0.status");
            //   o.disabled = status === "Staging";
            // }
            // if (o.name === "Share (social)" && filterData.length === 1) {
            //   const status: any = op.get(filterData, "0.status");
            //   o.disabled = status === "Staging";
            // }
            // if (o.name === "Setup vanity link" && filterData.length === 1) {
            //   const status: any = op.get(filterData, "0.status");
            //   o.disabled = status === "Staging";
            // }
            if (o.name === "Upload images" && filterData.length === 1) {
              const status: any = op.get(filterData, "0.status");
              o.disabled = status === "Staging";
            }
            // if (o.name === "Set cover image" && filterData.length === 1 &&  !this.router.url.includes(this.currentUser.username)){
            //   o.disabled = true;
            // }
            if (o.name === "Upload images" && filterData.length === 1 &&  !this.router.url.includes(this.currentUser.username)){
              o.disabled = true;
            }
            // if (o.name === "Setup vanity link" && filterData.length === 1 &&  !this.router.url.includes(this.currentUser.username)){
            //   o.disabled = true;
            // }
            if (o.name === "Manage vanity links" && filterData.length === 1 &&  !this.router.url.includes(this.currentUser.username)){
              o.disabled = true;
            }
          } 
          // else if((o.name === "Edit Mediabook" ||
          // o.name === "Delete (selected)")  &&
          // !this.router.url.includes(this.currentUser.username)
          // ) {
          //    o.disabled = true;
          //  }
          //  else if(o.name === "Share (social)"){
          //   o.disabled = true;
          //  } 
           else {
            o.disabled = false;
          }
          return o;
        });
      } else {
        this.actions = this.actions.map((o) => {
          // o.disabled = o.name == "Manage vanity links";
          o.disabled = false;
          return o;
        });
      }
    } else {
      this.actions = this.actions.map((o) => {
        if(o.name == "View Slideshow" || o.name == "Upload images" || o.name == "Manage vanity links"){
          o.disabled = false;
        } else {
        o.disabled = o.name !== "Actions";
        }
        return o;
      });
    }
  }

  shareViaEmail(event) {
    //  Not able to share an image via Email issue resolved by nishant on 21/10/2022.EWO-2846.
    if(event.status == 'Staging'){
      this.alertDialog.alert("Please initialize Subject and Description fields for images in Staging status before sharing.", "", "420px", 'Email sharing alert');
    }else{
      const selectedItem = this.mediaBookItems.find((o) => o._id === event._id);
      if (selectedItem) {
        // const selectedItem: any = this.mediaBookItems.filter((o) => o.checked)[0];
        this.shareViaEmailDialogService.share(selectedItem).then(async (res) => {
          try {
            await this.mediaBookItemsService.shareMediaBookItem(
              this.mediaBookId,
              selectedItem._id,
              res
            );
              this.alertDialog.alert("The email was sent.", "", "270px", 'Success');
            this.actions = this.actions.map((o) => {
              o.disabled = o.name === "";
              return o;
            });
          } catch (e) {
            this.alertDialog.alert("Email not sent.", "", "320px", 'Email alert');
          }
        });
      } else {
        this.alertDialog.alert('Only 1 item can be shared at a time. Please change your selections. You can also share the entire Mediabook using the Share button.','','420px', 'Mediabook alert');
      }
    }

  }

  changeItemNotes(itemId: string, notes: string) {
    this.updateMediaBookItem(itemId, { notes });
  }

  getMediaBookItemType(type: string) {
    switch (type) {
      case "XP":
        return "Experience";
      case "IMG":
      case "ST":
        return "Story";
      // NOTE: Posponded, we don't have a way to save conversation for now
      // case "CON":
      //   return "Conversation";
      case "PRO":
        return "Pro";
      default:
        return type;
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

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          let isProvider = res.proUser.role === 'pro-basic' || res.proUser.role === 'pro-premium';
          if (!isProvider) {
            return;
          }
          this.business = op.get(res.proUser, "business");
          // this.userShortName = res.proUser.first_name + " " + res.proUser.last_name.toString().charAt(0).toUpperCase();
          this.userUrl = res.proUser.username
        }
      });
  }

  getImageUploading(){
    this.store.select("user").pipe(take(1)).subscribe((res) => {
      if (res && res.user && res.user.data) {
        this.showUploadImageModel = res && res.user && res.user.data.is_upload_dialog == 0 ? true : false;
      }
    })
  }

  getUserByUserName() {
    this.store
      .select("user")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.user && res.user.data) {
          this.user = res.user.data;
          this.getMediaBook();
        }
        // else {
        //   this.user = {...this.currentUser};
        //   this.getMediaBook();
        // }
      });
  }

  async getMediaBook() {
    try {
      if(!this.isSharedViaEmail){
        await this.mediaBookService.getMediaBook(this.mediaBookId);
      }
    } catch (e) {
      console.error("MediaBookItemsComponent -> getMediaBook", e);
    }

    this.store
      .select("mediaBook")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if(this.isSharedViaEmail){
          if (_.isObject(res) && _.isObject((res as any).sharedMB)) {
            if (_.isArray((res as any).sharedMB.data)) {
              this.mediaBookItems = (res as any).sharedMB.data.map((o) => {
                if (o.subject && o.desc) {
                  o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                    `${o.subject} ${o.desc}`
                  );
                  o.header = `<span class="font-weight-bold fs-px-14" title="${o.header_title}" style="pointer-events: none;">${o.subject}</span>&nbsp;`;
                  o.header += `<span class="fs-px-12" title="${o.header_title}" style="pointer-events: none;">${o.desc}</span>`;
                } else if (o.subject) {
                  o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                    `${o.subject}`
                  );
                  o.header = `<span class="font-weight-bold fs-px-14" title="${o.header_title}" style="pointer-events: none;">${o.subject}</span>`;
                } else if (o.desc) {
                  o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                    `${o.desc}`
                  );
                  o.header = `<span class="fs-px-12" title="${o.header_title}" style="pointer-events: none;">${o.desc}</span>`;
                } else {
                  o.header = "";
                }
                return o;
              });

              if(this.currentUser){
              } else {
                this.mediaBookItems = this.mediaBookItems.filter((mediaBook: any) => mediaBook.type == 'XP' || mediaBook.type == 'ST' || mediaBook.type == 'PRO' || mediaBook.type == 'IMG');
              }
            }
            if (_.isObject((res as any).sharedMB.mediabook)) {
              
              this.mediaBookObj = (res as any).sharedMB.mediabook;
              this.mediaBookObj.shareCount = 0;
              if (_.isArray(this.mediaBookObj.sharing)) {
                this.mediaBookObj.shareCount += this.mediaBookObj.sharing.length;
              }
              if (_.isArray(this.mediaBookObj.shares)) {
                this.mediaBookObj.shareCount += this.mediaBookObj.shares.length;
              }
            }
            if(this.currentUser){
              if (_.isObject(this.mediaBookObj.created_by)) {
                this.mediaBookObj.shared =
                this.mediaBookObj.created_by._id !== op.get(this.currentUser, "_id");
              } else {
                this.mediaBookObj.shared =
                this.mediaBookObj.created_by !== op.get(this.currentUser, "_id");
              }
            } else {
              this.mediaBookObj.shared = true;
            }
            this.updateDDAction(this.mediaBookObj.shared);
            this.getUserToShow();
          }
        } else {
        if (res && res.item && res.item.data) {
          this.mediaBookObj = res.item.data;
          if (_.isObject(this.mediaBookObj)) {
            (this.mediaBookObj as any).shareCount = 0;
            if (_.isArray((this.mediaBookObj as any).sharing)) {
              (this.mediaBookObj as any).shareCount += (this.mediaBookObj as any).sharing.length;
            }
            if (_.isArray((this.mediaBookObj as any).shares)) {
              (this.mediaBookObj as any).shareCount += (this.mediaBookObj as any).shares.length;
            }
            this.actualShareCount = (this.mediaBookObj as any).shareCount
            const isCurrentUsername: any = this.router.url.includes(
              this.currentUser.username
            );
            if (isCurrentUsername) {
              if (_.isObject((this.mediaBookObj as any).created_by)) {
                (this.mediaBookObj as any).shared =
                  (this.mediaBookObj as any).created_by._id !== op.get(this.user, "_id");
              } else {
                (this.mediaBookObj as any).shared =
                  (this.mediaBookObj as any).created_by !== op.get(this.user, "_id");
              }
            } else {
              (this.mediaBookObj as any).shared = true;
            }
            if((this.mediaBookObj as any) && (this.mediaBookObj as any).sharing){
            (this.mediaBookObj as any).sharingAccess = (this.mediaBookObj as any).sharing.find(
              (s: any) => op.get(s.user, "_id") === op.get(this.user, "_id")
            );
            }
            this.updateDDAction((this.mediaBookObj as any).shared);
            this.getUserToShow()
          }
        }
      }
      });
  }

  async scrollHandler($event: any, type?: any) {
    if ($event.isReachingBottom && !this.isScrollChange) {
      this.isScrollChange = true;
      this.pageNo++;
      const resp: any = await this.mediaBookItemsService.getMediaBookItemList(
        this.mediaBookId,
        { type },
        this.pageNo
      );
      if (resp && resp.data && !resp.data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
    }
  }

  actualShareCount: number = 0
  async getMediaBookItems(type?: any) {
    try {
      const response = await this.mediaBookItemsService.getMediaBookItemList(
        this.mediaBookId,
        { type },
        this.pageNo,
        true
      );
      if (response) {
        this.isMixContent = response["mixContent"];
        this.mediaBookCreatorId = response["mediabook"]["created_by"];
        // share MB recipient changes by nishant on 12/10/2022.EWO-1506
        this.mediaBookOwner = response["mediabook"].display_name;
        this.mediaBookSharing = response["mediabook"]["sharing"];
        // if(mediaBookSharingTemp.length){
        //   const dataTemp = mediaBookSharingTemp.find(o => o.user == this.currentUser._id)
        //   if(!dataTemp){
        //   const url = '/pro/manage-media/' + this.user.username + '/mediabooks'
        //   this.router.navigate([url])
        //   }
        // }
        if(this.currentUser){
          // shareMB popup changes by nishant on 12/10/2022.EWO-1281-NK
          const access_user = this.mediaBookSharing.filter(x =>this.currentUser._id ==  x.user)
          this.access = access_user.map(x => x.access)
          // Able to share MB of a user from his public profile by nishant on 3/10/2022.EWO-2711
          this.SharedUser = this.mediaBookSharing.findIndex(x =>this.currentUser._id ==  x.token)
        } else {
          const mediaBookShared = response['mediabook']['shares'];
          const access_user = mediaBookShared.filter(x => this.authToken == x.token);
          // this.access = access_user.map(x => x.access)
          // console.log(this.access, 'access')
        }

      }
    } catch (e) {
      console.error("MediaBookItemsComponent -> getMediaBookItems", e);
    }
    this.store
      .select("mediaBook")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if(this.isSharedViaEmail){
          if (_.isObject(res) && _.isObject((res as any).sharedMB)){
            if (_.isArray((res as any).sharedMB.data)) {
              this.mediaBookItems = (res as any).sharedMB.data.map((o) => {
                if (o.subject && o.desc) {
                  o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                    `${o.subject} ${o.desc}`
                  );
                  o.header = `<span class="font-weight-bold fs-px-14" title="${o.header_title}" style="pointer-events: none;">${o.subject}</span>&nbsp;`;
                  o.header += `<span class="fs-px-12" title="${o.header_title}" style="pointer-events: none;">${o.desc}</span>`;
                } else if (o.subject) {
                  o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                    `${o.subject}`
                  );
                  o.header = `<span class="font-weight-bold fs-px-14" title="${o.header_title}" style="pointer-events: none;">${o.subject}</span>`;
                } else if (o.desc) {
                  o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                    `${o.desc}`
                  );
                  o.header = `<span class="fs-px-12" title="${o.header_title}" style="pointer-events: none;">${o.desc}</span>`;
                } else {
                  o.header = "";
                }
                return o;
              });

              if(this.currentUser){
              } else {
                this.mediaBookItems = this.mediaBookItems.filter((mediaBook: any) => mediaBook.type == 'XP' || mediaBook.type == 'ST' || mediaBook.type == 'PRO' || mediaBook.type == 'IMG');
              }
            }
            if (_.isObject((res as any).sharedMB.mediabook)) {
              this.mediaBookObj = (res as any).sharedMB.mediabook;
              this.mediaBookObj.shareCount = 0;
              if (_.isArray(this.mediaBookObj.sharing)) {
                this.mediaBookObj.shareCount += this.mediaBookObj.sharing.length;
              }
              if (_.isArray(this.mediaBookObj.shares)) {
                this.mediaBookObj.shareCount += this.mediaBookObj.shares.length;
              }
            }
            if(this.currentUser){
              if (_.isObject(this.mediaBookObj.created_by)) {
                this.mediaBookObj.shared =
                  this.mediaBookObj.created_by._id !== op.get(this.user, "_id");
              } else {
                this.mediaBookObj.shared =
                  this.mediaBookObj.created_by !== op.get(this.user, "_id");
              }
            } else {
              this.mediaBookObj.shared = false;
            }
          }
        } else {
        if (res && res.mediaBookItemList) {
          // staging mediabook not shared by nishant on 12/10/2022.EWO-1632
          // const mediabook = this.currentUser._id == res.item.data.created_by._id ? res.mediaBookItemList : res.mediaBookItemList.filter(x => x.status != "Staging")
          this.mediaBookItems = res.mediaBookItemList.map((o) => {
            if (o.subject && o.desc) {
              o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                `${o.subject} ${o.desc}`
              );
              o.header = `<span class="font-weight-bold fs-px-14" title="${o.header_title}" style="pointer-events: none;">${o.subject}</span>&nbsp;`;
              o.header += `<span class="fs-px-12" title="${o.header_title}" style="pointer-events: none;">${o.desc}</span>`;
            } else if (o.subject) {
              o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                `${o.subject}`
              );
              o.header = `<span class="font-weight-bold fs-px-14" title="${o.header_title}" style="pointer-events: none;">${o.subject}</span>`;
            } else if (o.desc) {
              o.header_title = this.sanitizer.bypassSecurityTrustHtml(
                `${o.desc}`
              );
              o.header = `<span class="fs-px-12" title="${o.header_title}" style="pointer-events: none;">${o.desc}</span>`;
            } else {
              o.header = "";
            }
            if (o.status !== "Staging") {
              this.publishedMBItems.push(o);
            }
            return o;
          });
          this.initDragNDrop();
          if (this.publishedMBItems.length > 0) {
            this.actions.find((o) => {
              if (o.name == "View Slideshow") {
                o.disabled = false;
              }
            })
          }
        }
      }

      });

    try {
      if(this.isSharedViaEmail){
        await this.mediaBookItemsService.getSharedMediaBookItemList(this.mediaBookId, this.authToken, this.pageNo, type, true);
      }
    } catch (e) {
      console.error('MediaBookItemsComponent -> getSharedMediaBookItemList', e);
    }
  }

  updateMediaBook() {
    this.dialogCreateMediaBookRef = this.dialog.open(CreateMediaBookComponent, {
      width: "440px",
      height: "",
      disableClose: true,
      data: this.mediaBookObj,
    });
    this.dialogCreateMediaBookRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.getMediaBook();
      }
    });
  }

  hideTextArea() {
    this.showDescriptionEdit = false;
  }

  hideTitleInput(){
    this.showTitleEdit = false;
  }

  changeInDescription(){
    this.descriptionFormChange = true;
    this.descriptionFormBtnName = 'Save';
  }

  changeInTitle(){
    this.titleFormChange = true;
    this.titleFormBtnName = 'Save';
  }

  async onSubmit() {
    try {
      if (this.mediaBookObj && this.mediaBookObj._id) {
        this.descriptionFormBtnName = "Saving"
        await this.mediaBookService.updateMediaBook(this.mediaBookObj._id, this.mediaBookObj);
        this.descriptionFormBtnName = "Save"
        this.descriptionFormChange = false
        this.hideTextArea();
      }
    } catch (e) {
      this.descriptionFormBtnName = "Not Saved"
      this.errMsg = e.error.message;
      this.alertDialog.alert(this.errMsg,'','370px');
    }
  }

  async updateTitle(){
    try {
      if(this.mediaBookObj && this.mediaBookObj._id){
        this.titleFormBtnName = "Saving"
        await this.mediaBookService.updateMediaBook(this.mediaBookObj._id, this.mediaBookObj);
        this.titleFormBtnName = "Save"
        this.titleFormChange = false
        this.hideTitleInput();
      }
    } catch(e){
      this.titleFormBtnName = "Not Saved"
      this.errMsg = e.error.message;
      this.alertDialog.alert(this.errMsg);
    }
  }

  public cancel(){
    this.showTitleEdit = false;
  }

  async deleteMediaBookItem(img_id?: string) {
    const getIdes: any[] = this.mediaBookItems
      .filter((o: any) => o.checked)
      .map((o: any) => o._id);
    const MBIds = img_id ? img_id : getIdes;
      const nonStagingMBitems = this.allMBItems.filter(item =>{
        if(item && item.hasOwnProperty('status')){
          if(item.status !== "Staging"){
            return item;
          }
        } else {
          return item;
        }
      });
    try {
      if(((getIdes.length == this.allMBItems.length) 
          || (nonStagingMBitems.length == 0 && this.allMBItems.length == 1)
          || (nonStagingMBitems.length == 1 && this.allMBItems.length == 1))  
        && !this.mediaBookObj.private) {
        this.alertDialog.mbAlert("An empty Mediabook is private by default. If it was shared, recipients will not be able to access it until new content is added.", "", "420px", 'Warning: All content is being deleted.')
        .then(async (res:any) => {
          if(res.continueButton){
            this.spinner.show();
            const mbObj = {
              "name": this.mediaBookObj.name,
              "desc": this.mediaBookObj.desc,
              "private": true,
              "notes": this.mediaBookObj.notes
            }
            await this.mediaBookItemsService.makeMBprivate(
                this.mediaBookId,
                mbObj
              );
            await this.mediaBookItemsService.deleteMediaBookItem(
                this.mediaBookId,
                img_id ? img_id : getIdes.toString()
              );
            this.getRemainingMBList(MBIds, getIdes, img_id);
            await this.getMediaBook();
            this.spinner.hide();
          }
        })
      }
       else {
        this.deleteDialog
         .delete("If you are sure, select Delete.")
         .then(async () => {
          this.updatedMediaBookItems();
          this.spinner.show();
          this.loading = true;
          await this.mediaBookItemsService.deleteMediaBookItem(
            this.mediaBookId,
            img_id ? img_id : getIdes.toString()
          );
          this.getRemainingMBList(MBIds, getIdes, img_id);
          await this.getMediaBook();
          this.spinner.hide();
          this.loading = false;
        })
      }
    } catch (e) {
      console.error("MediaBookItemsComponent -> deleteMediaBookItem", e);
    }
  }

  getRemainingMBList(MBIds, getIdes, img_id){
    if (Array.isArray(MBIds)) {
      this.allMBItems = this.allMBItems.filter(res => !getIdes.includes(res._id));
    } else{
      const index = this.allMBItems.findIndex(item => item._id == img_id); 
      this.allMBItems.splice(index,1);
    }
  }

  goBack(){
    this._location.back();
  }

  updatedMediaBookItems() {
    this.mediaBookItems.map((o: any) => {
      if (!o.checked) {
        this.actions = this.actions.map((a) => {
          a.disabled = a.name !== "Actions";
          return a;
        });
      }
    });
  }

  copyToMediaBookItem(mbi) {
    try {
      this.copyToMediabookDialogRef = this.dialog.open(
        CopyToMediabookComponent,
        {
          disableClose: true,
          width: "410px",
          height: "",
          panelClass: "copy-to-mediabook-dialog",
          data: {
            // items: this.mediaBookItems.filter((o: any) => o.checked),
            items:mbi,
            mediaBookID: this.mediaBookId,
          },
        }
      );
      this.copyToMediabookDialogRef.afterClosed().subscribe((res) => {
        if (!res) {
          this.checkboxChange();
        }
      });
    } catch (e) {
      console.error("MediaBookItemsComponent -> copyToMediaBookItem", e);
    }
  }
  manageVanityLinks() {
    // const filterMbItem: any = this.mediaBookItems.filter((o: any) => o.checked);
    // this.mediaBookItemsService.getSelectedMediaBook(filterMbItem);
    this.manageVanityLinksDialogRef = this.dialog.open(ManageVanityLinksComponent, {
      disableClose: true,
      // height: "630px",
      width: "750px",
      panelClass: "share-mediabook-item-dialog",
      data: {
        items: this.mediaBookItems.filter((o: any) => o.checked),
        mediaBookID: this.mediaBookId,
        currentUser: {...this.currentUser} 
      },
    });
    if(this.manageVanityLinksDialogRef){
    this.manageVanityLinksDialogRef.afterClosed().subscribe((res) => {
      console.log(res, 'manage  vality link')
      if (res == 'cancel') {
        this.checkboxChange();
      } else if(res == 'done'){
        this.mediaBookItems.map((o) => o.checked = false);
      } else if(res == "linkDeleted"){
        this.pageNo = 1;
        this.getMediaBookItems();
      }
    });
  }
  }

  shareMediaBookItem(event) {
    const selectedItem = this.mediaBookItems.find((o) => o._id === event._id);
    if (selectedItem) {
      this.dialog.open(ShareMediaBookItemComponent, {
        disableClose: true,
        width: "135px",
        height: "105px",
        panelClass: "share-social-media-item-dialog",
        data: {
          items: [selectedItem],
          mediaBookID: this.mediaBookId,
        },
      });
    }
    else {
      this.alertDialog.alert('Only 1 item can be shared at a time. Please change your selections. You can also share the entire Mediabook using the Share button.')
    }
  }

  sharedUsers: any;
  getUserToShow() {
    let result = {
      "showAll": false,
      "showFiltered": false
    }
    const currentUser = this.currentUser && this.currentUser._id;
    if (this.mediaBookObj && this.mediaBookObj.created_by && this.mediaBookObj.created_by._id == currentUser) {
      result.showAll = true
      result.showFiltered = false
      this.sharedUsers = result
    } else {
      if(this.mediaBookObj && this.mediaBookObj.sharing){
      const obj = this.mediaBookObj.sharing.find((o: any) => {
        if (obj) {
          result.showAll = false
          result.showFiltered = true
          this.sharedUsers = result
        }
      });
    }
    }
    let shareCount = this.mediaBookObj.shareCount
    if(result.showAll){
      this.actualShareCount = shareCount
    }else{
      let finalShareCount = shareCount - (this.mediaBookObj && this.mediaBookObj.sharing ? this.mediaBookObj.sharing.length : 0)
      this.actualShareCount = (finalShareCount > 0) ? finalShareCount : 1
    }
  }

  shareMediabook() {
    try {
      this.dialogShareMediaBookRef = this.dialog.open(ShareMediaBookComponent, {
        width: "550px",
        minHeight: "445px",
        disableClose: true,
        data: this.mediaBookObj,
      });
      this.dialogShareMediaBookRef.afterClosed().subscribe(async (res) => {
        this.getUserToShow()
        this.mediaBookItems.map((o: any) => {
          if (o.checked) {
            this.actions = this.actions.map((a) => {
              a.disabled = a.name === "Actions";
              return a;
            });
          }
        });
        await this.mediaBookService.getMediaBook(this.mediaBookId);
      });
    } catch (e) {
      console.error("MediaBookItemsComponent -> shareMediabook", e);
    }
  }

  async updateMediaBookItem(itemId, bodyObj: any) {
    try {
      await this.mediaBookItemsService.updateMediaBookItem(
        this.mediaBookId,
        itemId,
        bodyObj
      );
    } catch (e) {
      console.error("MediaBookItemsComponent -> updateMediaBookItem", e);
    }
  }

  async setCover(mbi) {
    // const getCoverId: any[] = this.mediaBookItems
    //   .filter((o: any) => o.checked)
    const index = this.mediaBookItems.map((i) => i._id).indexOf(mbi._id);
    moveItemInArray(this.mediaBookItems, index, 0);
    const ids = this.mediaBookItems.map((i) => i._id);
    try {
      this.spinner.show();
      this.loading = true;
      await this.mediaBookItemsService.updateSequence(
        this.mediaBookId,
        this.mediaBookItems.map((i) => i._id)
      );
      if (mbi.type !== "PRO") {
        await this.mediaBookService.setMediaBookCover(this.mediaBookId, {
          image: op.get(this.mediaBookItems, "0.ref_id"),
        });
      }
      this.spinner.hide();
      this.loading = false;
      this.actions = this.actions.map((o) => {
        o.disabled = o.name !== "Actions";
        return o;
      });
      this.mediaBookItems = this.mediaBookItems.map((o: any) => {
        o.checked = false;
        return o;
      });
    } catch (e) {
      this.spinner.hide();
      console.error("MediaBookItemsComponent -> Sequenceupdate", e);
    }
  }

  clickCount(image_id) {
    if (op.get(this.user, "_id")) {
      const data = { image_id: image_id, user_id: this.user._id, duration: 0 };
      this._mainService.clickImage(data);
    }
  }

  initDragNDrop() {
    // if (this.mediaBookCreatorId === op.get(this.user, "_id")) {
      if (op.get(this.mediaBookCreatorId, "_id") === op.get(this.user, "_id")) {
   // if (this.mediaBookCreatorId === op.get(this.user, "_id")) {
      $(document).ready(() => {
        function getIdsOfImages(values) {
          $(".listitemClass").each(function (index) {
            const $this = this;
            values.push($($this).attr("id").replace("imageNo", ""));
          });
        }

        $(() => {
          let values;
          $("#imageListId").sortable({
            update: (event, ui) => {
              values = [];
              getIdsOfImages(values);
            }, // end update
            stop: (event, ui) => {
              if (values && values.length === this.mediaBookItems.length) {
                const mbi = values.map((ind) => {
                  return this.mediaBookItems[parseInt(ind, 10)];
                });
                try {
                  this.mediaBookItemsService.updateSequence(
                    this.mediaBookId,
                    mbi.map((i) => i._id)
                  );
                  const type =  op.get(mbi, "0.type");
                  if (type !== "PRO") {
                    this.mediaBookService.setMediaBookCover(this.mediaBookId, {
                      image: op.get(mbi, "0.ref_id"),
                    });
                  }
                } catch (e) {
                  console.error("MediaBookItemsComponent -> Sequenceupdate", e);
                }
              }
            },
          });
        });
      });
    }
  }

  linkToMediaBook(mbi) {
    // const filterMbItem: any = this.mediaBookItems.filter((o: any) => o.checked);
    if(mbi.type === 'XP'){
      this.mediaBookItemsService.getSelectedMediaBook(mbi);
      this.linkToMediaBookService
        .openLinkToMediabookModal(this.mediaBookId, op.get(mbi, "_id"))
        .then((res) => {
          if (res) {
            this.pageNo = 1;
            this.getMediaBookItems();
          }
          // this.mediaBookItems.map((o: any) => {
          //   if (o.checked) {
          //     this.actions = this.actions.map((a) => {
          //       a.disabled = a.name === "Actions";
          //       return a;
          //     });
          //   }
          // });
        });
    } else {
      this.alertDialog.alert("Vanity links can only be created for images (not for stories or Pros).", '', '340px', 'Warning');
      // this.mediaBookItems = this.mediaBookItems.map((o: any) => {
      //   o.checked = false;
      //   return o;
      // });
    }
  }

  async toggleLike(elem: any, rec: any) {

    if (this.currentUser) {
      elem.srcElement.classList.add("disabled");
      try {
        if (!!rec.is_like) {
          const res = await this._mainService.likeFlagImage({
            user_id: this.currentUser._id,
            image_id: rec.ref_id,
            is_like: false,
            is_flag: false,
            api_type: "like",
          });
          rec.likeCount--;
          if (res) {
            elem.srcElement.classList.remove("disabled");
          }
          rec.is_like = false;
          elem.srcElement.classList.remove("green");
          elem.srcElement.classList.remove("fas");
          elem.srcElement.classList.add("far");
        } else {
          const res = await this._mainService.likeFlagImage({
            user_id: this.currentUser._id,
            image_id: rec.ref_id,
            is_like: true,
            is_flag: false,
            api_type: "like",
          });
          if (res) {
            elem.srcElement.classList.remove("disabled");
          }
          rec.is_like = true;
          elem.srcElement.classList.add("green");
          elem.srcElement.classList.remove("far");
          elem.srcElement.classList.add("fas");
          rec.likeCount++;
        }
      } catch (e) {
        elem.srcElement.classList.remove("disabled");
      }
    }
  }



  goToClickedMB(mbi, status, role, event: any) {
    let navigationURL = this.SITE_URL;
    if (this.isVanityLinkClicked) return false
    if (status !== 'Staging') {
      switch (mbi.type) {
        case "ST":
        case "IMG":
          if(event.ctrlKey){
            navigationURL = `${this.WP_STORIES_LINK}stories/${mbi.content}/?ewologin=true`
            window.open(navigationURL, '_blank')
          } else {
            window.location.href = `${this.WP_STORIES_LINK}stories/${mbi.content}/?ewologin=true`;
          }
          break;
        case "PRO":
          if(event.ctrlKey){ 
            navigationURL = navigationURL + `/pro/user/${mbi.content}`;
            if(role === 'pro-premium' || role === 'pro-basic'){
              navigationURL = navigationURL;
            } else {
              navigationURL = navigationURL + '?from=mediabook'
            }
            window.open(navigationURL, '_blank');
          } else {
            this.router.navigate([`/pro/user/${mbi.content}`], { queryParams: { from: (role === 'pro-premium' || role === 'pro-basic') ? undefined : 'mediabook' } });
          }
          break;
        default:
          if(event.ctrlKey){ 
            navigationURL = navigationURL + `/image-gallery/${mbi.ref_id}`;
            if(role === 'pro-premium' || role === 'pro-basic'){
              navigationURL = navigationURL;
            } else {
              navigationURL = navigationURL + '?from=mediabook';
            }
            window.open(navigationURL, '_blank');
          } else {
            this.router.navigate([`/image-gallery/${mbi.ref_id}`], { queryParams: { from: (role === 'pro-premium' || role === 'pro-basic') ? undefined : 'mediabook' } });
          }
          break;
      }
    }
  }

  public isVanityLinkClicked: any = false;
  getUrlForMB(username, link) {
    if(this.activatedRoute.parent.parent.snapshot.params['username']! == this.currentUser.username){
      username = this.currentUser.username;
    }
    this.isVanityLinkClicked = true
    // return  'user/'+username+'/mediabooks/' + link+'/items'
    // setTimeout(() => {
    //   this.router.navigate([url])
    // }, 1);
    let userType: boolean = false
    this.proUserRoles.forEach(obj => {
      if (obj === this.currentUser.role) {
        userType = true
      }
    })
    let str = ''
    if (userType) {
      str = '/pro/manage-media/'
    } else {
      str = '/user/'
    }
    const url = [str + username + '/mediabooks/' + link + '/items'];
    const urlRaw = str + username + '/mediabooks/' + link + '/items';
    // // setTimeout(() => {
    this.mediaBookId = link;
    this.isfirstTimeLoad = false;
    this.router.navigateByUrl(urlRaw);
    // this._location.go(urlRaw)
    // this.ngOnInit()
    // this.router.navigate(url)
    // setTimeout(() => {
    //   window.location.reload()
    // }, 1000);
    //   this.router.navigateByUrl(urlRaw, { skipLocationChange: true }).then(() => {
    // this.router.navigate([url]);
    // });
    //   try {
    //     const response = this.mediaBookItemsService.getMediaBookItemList(
    //       this.mediaBookId,
    //       undefined,
    //       this.pageNo,
    //       true
    //     );
    //     if (response) {
    //       this.isMixContent = response["mixContent"];
    //       this.mediaBookCreatorId = response["mediabook"]["created_by"];
    //       // share MB recipient changes by nishant on 12/10/2022.EWO-1506
    //       this.mediaBookOwner = response["mediabook"].display_name;
    //       this.mediaBookSharing = response["mediabook"]["sharing"];
    //       // shareMB popup changes by nishant on 12/10/2022.EWO-1281-NK
    //       const access_user = this.mediaBookSharing.filter(x => this.currentUser._id == x.user)
    //       this.access = access_user.map(x => x.access)
    //       // Able to share MB of a user from his public profile by nishant on 3/10/2022.EWO-2711
    //       this.SharedUser = this.mediaBookSharing.findIndex(x => this.currentUser._id == x.user)
    //     }
    //   } catch (e) {
    //     console.error("MediaBookItemsComponent -> getMediaBookItems", e);
    //   }
    //  setTimeout(() => {
    //   this.mediaBookId = link
    //   this.pageNo = 2
    //   this.getUserByUserName();
    //   this.getMediaBookItems();
    //  }, 300);
    // setTimeout(() => {
    //   this.router.navigate(url)
    // }, 200);
  }

  changeShareOption() {
    this.router.navigate(['share-media'],
      { queryParams: {
          type: this.selectedShareOption.value,
          mediaBookId: this.mediaBookObj._id,
          mediabookName:this.mediaBookObj.name,
          mediabookImgUrl:this.mediaBookObj.image_url
        }
      }
    )
  }

  async mbStatus(event){
    if(event.target.value == "Public"){
      const mbObj = {
        "name": this.mediaBookObj.name,
        "desc": this.mediaBookObj.desc,
        "private": true,
        "notes": this.mediaBookObj.notes
      }
      await this.mediaBookItemsService.makeMBprivate(
          this.mediaBookId,
          mbObj
        );
      await this.getMediaBook();
      this.toggleValue = "Private";
    } else {
      const mbObj = {
        "name": this.mediaBookObj.name,
        "desc": this.mediaBookObj.desc,
        "private": false,
        "notes": this.mediaBookObj.notes
      }
      await this.mediaBookItemsService.makeMBprivate(
          this.mediaBookId,
          mbObj
        );
      await this.getMediaBook();
      this.toggleValue = "Public";
    }
  }

  loginModelOpen(){
    this.shareOptionsList = [];
    this.signUpDialogService.openModal(true);
  }

  goToCommentPage(mbiRefID: any){
    this.router.navigate(['/image-gallery/' + mbiRefID]);
  }

  goToProProfileage(navigationPath: any, event: any){
    if(event.ctrlKey){
      let navigationURL = this.SITE_URL;
      navigationPath.forEach(element => {
        navigationURL = navigationURL + element;
      });
      window.open(navigationURL, '_blank')
    } else {
      this.router.navigate(navigationPath);
    }
  }

  public async fileChange(event) {
    // const dialogRef = this.dialog.open(this.callAPIDialog, {
    //   width: "618px",
    //   height: "494px",
    // });

    // let dialogRef = this.dialog.open(this.callAPIDialog);
    try {
      const files: any = event.target.files;
      if (files[0].type != 'image/png' && files[0].type != 'image/jpg' && files[0].type != 'image/jpeg' && files[0].type != 'image/webp' && files[0].type != 'image/gif') {
        this.alertDialog.alert("Only JPEG, PNG, GIF, WEBP files can be uploaded. Image size: 20KB to 10MB", ' ', '480px', "File type error");
      }
 
      const limit: any = await this.uploadImageService.getUserMBLimit();
      const dailyLimit = limit.data.limit;
      const uploadedToday = limit.data.uploadCount;
      if (dailyLimit > uploadedToday) {
        const fSize: any = this.getFileSize(files);
        if (((fSize.fSExt === "KB" && fSize.size >= 20) ||
        (fSize.fSExt === "MB" && fSize.size <= 10))) {
          if (files) {
            if (
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "png" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "jpg" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "jpeg" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "webp" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "gif"
            ) {
              this.store.dispatch(new UploadNewImageMBAction(files));
              const urlPrefix: any =
              PRO_USER_ROLES.indexOf(this.currentUser.role) > -1
                ? "/pro/manage-media"
                : "/user";
            this.router.navigate([`${urlPrefix}/${this.user.username}/mediabooks/${this.mediaBookId}/upload`],
            {queryParams:{type:'uploadFiles'}});

            } else {
            }
          }
        } else{
          await this.alertDialog.alert('Images must be between 20KB and 10MB in size.<br/> Format: JPEG, PNG, GIF and WEBP.', "", "425px", 'Check file format & size');
        }
      } else {
        this.alertDialog.alert(
          `You have exceeded your disk quota. <br> Please upgrade to add more media. You can upgrade your account to add more space, or you can delete images to free up space in your account.`,
          '', '460px','Warning: Disk quota exceeded', '', true
        );
      }
    } catch (e) {
      console.error("UploadMbItemsComponent -> fileChange ::: ", e);
    }
  }

    async getHeightWidth(file) {
    return new Promise((resolve) => {
      const HeightWidth = {
        height: 0,
        width: 0,
      };
      let _URL = window.URL;
      let img;
      if (file) {
        img = new Image();
        var objectUrl = _URL.createObjectURL(file);
        img.onload = function () {
          HeightWidth.height = this.height;
          HeightWidth.width = this.width;
          let resultFlag = false;
          if (HeightWidth.height === HeightWidth.width) {
            resultFlag = true;
          } else if (
            Number(Number(HeightWidth.height / HeightWidth.width).toFixed(2)) >= 0.5
          ) {
            resultFlag = true;
          }
          resolve(resultFlag);
        };
        img.src = objectUrl;
      }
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

    private async createMbItem(mbItem?: any, file?: any) {
    const newMbItem: any = {};
    newMbItem._id = op.get(mbItem, "_id", Date.now());
    newMbItem.active = op.get(mbItem, "active", true);
    newMbItem.type = op.get(mbItem, "type", "IMG");
    newMbItem.desc = op.get(mbItem, "desc", "");
    newMbItem.uploaded = op.get(mbItem, "uploaded", false);
    newMbItem.seq = op.get(mbItem, "seq", 0);
    newMbItem.shares = op.get(mbItem, "shares", []);
    newMbItem.ref_id = op.get(mbItem, "ref_id", "");
    newMbItem.created_by = op.get(mbItem, "created_by", "");
    newMbItem.mediabook = op.get(mbItem, "mediabook", "");
    newMbItem.sharing = op.get(mbItem, "sharing", []);
    newMbItem.tags = op.get(mbItem, "tags", "");
    newMbItem.created = op.get(mbItem, "created", Date.now());
    newMbItem.updated = op.get(mbItem, "updated", Date.now());

    newMbItem.subject = [
      op.get(mbItem, "subject", ""),
      [Validators.required, SpaceValidator.cannotContainSpace],
    ];
    newMbItem.description = [op.get(mbItem, "desc", "")];
    // upload img description issue resolve by nishant on 14/09/2022.EWO-2682
    // this.mbItems.description = op.get(mbItem, "desc", "")
    // this.numberOfCharacters = this.mbItems.description.length

    newMbItem.tags = [op.get(mbItem, "tags", "")];
    if (file) {
      newMbItem.file = file;
      newMbItem.image_url = await this.toBase64(file);
    } else {
      newMbItem.image_url = op.get(mbItem, "image_url", null);
    }
    return newMbItem;
  }

  public toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  }
  // getUrlForMB(mbi.author.username, mbi.link?.mediabook)
  checkDestinationMb(vanityLinkMediaBookItem: any){
    this.isVanityLinkClicked = true;
    if(!vanityLinkMediaBookItem?.link?.mediabook?.active){
      this.mbIsDeleteed();
      setTimeout(() => {
        this.isVanityLinkClicked = false;
      }, 500);
    } else if(vanityLinkMediaBookItem?.link?.mediabook?.active && vanityLinkMediaBookItem?.link?.mediabook?.private){
      this.mbIsprivate();
      setTimeout(() => {
        this.isVanityLinkClicked = false;
      }, 500);
    } else {
      this.getUrlForMB(vanityLinkMediaBookItem.author.username, vanityLinkMediaBookItem.link?.mediabook?._id);
    }
  }

  mbIsprivate(){
    this.alertDialog.alert('Permission denied. Destination Mediabook is private.')
  }

  mbIsDeleteed(){
    this.alertDialog.alert('Destination Mediabook does not exist.')
  }

  changeSocialShare(shareObj: any, event: any) {
    this.selectedSocialShare = {...this.selectedSocialShare, name: ''};
    let url = '';

    console.log(event, 'event')
    let selectedItem = this.mediaBookItems.find((o) => o._id === event._id);
    selectedItem = [selectedItem]
    let imgObj: any;
    let imgObjType: any; 

    selectedItem.filter((o: any) => o.checked).map((o: any) => {
      imgObj = {_id: o._id, title: o.title, subject: o.subject};
      imgObjType = o.type;
    });

    if(!imgObj) {
      imgObj = {_id: selectedItem[0]._id, title: selectedItem[0].title, subject: selectedItem[0].subject};
      imgObjType = selectedItem[0].type;
    }

    // const title = this.imgObj.subject ? this.imgObj.subject : this.imgObj.title;
    const title = imgObj.subject ? imgObj.subject : imgObj.title;

    switch (shareObj.type) {
      case 'FACEBOOK':
        url = `${shareObj.url}?u=${environment.SITE_URL}${this.router.url}&t=${title}`;
        window.open(url, shareObj.type, 'height=500,width=500');
        break;
      case 'TWEET':
        url = `${shareObj.url}?u=${environment.SITE_URL}${this.router.url}&t=${title}`;
        window.open(url, shareObj.type, 'height=500,width=500');
        break;
      case 'LINKEDIN':
        url = `${shareObj.url}?u=${environment.SITE_URL}${this.router.url}&t=${title}&mini=true`;
        window.open(url, shareObj.type, 'height=500,width=500');
        break;
    }
  }
  

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
