import {Component, OnDestroy, OnInit} from '@angular/core';
import {takeUntil} from 'rxjs/operators';
import {ActivatedRoute, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {Subject} from 'rxjs';
import {ScrollEvent} from 'ngx-scroll-event';
import * as _ from 'lodash';
import * as op from "object-path";

import {MediaBookItemsService} from '../../../_services/media-book-items/media-book-items.service';
import {MediaBookService} from '../../../_services/media-book/media-book.service';
import {environment} from '../../../../environments/environment';
import { DomSanitizer } from '@angular/platform-browser';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ShareMediaBookComponent } from '../../../modules/media-books/share-media-book/share-media-book.component';
import { CreateMediaBookComponent } from '../../../modules/media-books/create-media-book/create-media-book.component';
import { PRO_USER_ROLES, USER_ROLES } from '../../../constant';
import { DeleteDialogService } from '../../../modal/delete/delete-dialog.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { LinkToMediabookService } from '../../../modules/media-books/link-to-media-book/link-to-mediabook.service';
import { CopyToMediabookComponent } from '../../../modules/media-books/copy-to-mediabook/copy-to-mediabook.component';
import { ManageVanityLinksComponent } from '../../../modules/media-books/manage-vanity-links/manage-vanity-links.component';
import { UserService } from '../../../_services/user/user.service';

@Component({
  selector: 'app-media-book-items-view',
  templateUrl: './media-book-items-view.component.html',
  styleUrls: ['./media-book-items-view.component.scss']
})
export class MediaBookItemsViewComponent implements OnInit, OnDestroy {

  public filterByArr: any = [{name: 'Show All', value: ''},
    {name: 'Pro profiles', value: 'PRO'},
    {name: 'Images', value: 'XP,IMG'},
    {name: 'Stories', value: 'ST'}];
  public dialogShareMediaBookRef: MatDialogRef<ShareMediaBookComponent>;
  public dialogCreateMediaBookRef: MatDialogRef<CreateMediaBookComponent>;
  public copyToMediabookDialogRef: MatDialogRef<CopyToMediabookComponent>;
  public manageVanityLinksDialogRef: MatDialogRef<ManageVanityLinksComponent>;
  public selectedFilterBy: any;
  public mediaBookId: any;
  public mediaBookObj: any;
  public mediaBookItems: any[];
  public destroy$: any = new Subject<any>();
  public authToken: any;
  public pageNo: any = 1;
  public isScrollChange: any = false;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}`;
  public actions: any = [
    { name: "Rename Mediabook", disabled: true, groupByVal: 'Mediabook' },
    { name: "Upload images", disabled: true, groupByVal: 'Mediabook' },
    { name: "View Slideshow", disabled: true, groupByVal: 'Mediabook' },
    { name: "Set cover image", disabled: true, groupByVal: 'Mediabook' },
    { name: "Setup vanity link", disabled: true, groupByVal: 'Vanity links' },
    { name: "Manage vanity link", disabled: true, groupByVal: 'Vanity links' },
    { name: "Delete (selected)", disabled: true, groupByVal: 'Selected images' },
    { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected images' },
    { name: "Email selected item", disabled: true },
    // { name: "Share (social)", disabled: true },
  ];
  public selectedAction: any;
  public currentUser: any;
  public user: any;
  public publishedMBItems: any = [];
  public isMixContent: any;
  public mediaBookCreatorId: any;
  public loading = false;
  public mbOwnerDetails: any = {};
  public proUserRoles: any = PRO_USER_ROLES;
  public userRoles: any = USER_ROLES;
  public navigationUrl: any;

  constructor(private store: Store<any>,
              public dialog: MatDialog,
              public router: Router,
              public sanitizer: DomSanitizer,
              private activatedRoute: ActivatedRoute,
              private mediaBookService: MediaBookService,
              private mediaBookItemsService: MediaBookItemsService,
              private spinner: NgxSpinnerService,
              private deleteDialog: DeleteDialogService,
              private linkToMediaBookService: LinkToMediabookService,
              private _userService: UserService,
    ) {
    this.activatedRoute.params.subscribe((params) => {
      this.mediaBookId = params['id'];
    });
    this.activatedRoute.queryParams.subscribe((params) => {
      this.authToken = params['auth'];
    });
  }

  async ngOnInit() {
    if (this.mediaBookId && this.authToken) {
      // if (true) {
      await this.getSharedMediaBookItemList();
    } else {
      this.router.navigate(['/']);
    }
    if (this.mediaBookId) {
      await this.getLoginUser();
      await this.getUserByUserName();
      const res:any = await this.mediaBookService.getMediaBook(this.mediaBookId);
      const response:any =  await this._userService.getFollowerFollowingCount(res.data.created_by.username);

      this.navigationUrl = res.data.created_by.role  == "user_basic" ? `user/${res.data.created_by.username}` : `pro/user/${res.data.created_by.username}` ;
      if(response && response.data){
        this.mbOwnerDetails.mbOwnerFollowersCount = response.data.follower;
        this.mbOwnerDetails.mbOwnerFollowingCount = response.data.following;
      }
      if(this.currentUser.username !== res.data.created_by.username){
        const userDetails:any = await this._userService.getUserByUserName(res.data.created_by.username, false);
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
    
  }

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

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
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
      });
  }

  async changeFilterBy() {
    this.pageNo = 1;
    await this.mediaBookItemsService.getSharedMediaBookItemList(this.mediaBookId, this.authToken, this.pageNo, this.selectedFilterBy, true);
  }

  getRedirectURL(mbItem: any) {
    switch (mbItem.type) {
      case 'ST':
        return this.WP_STORIES_LINK + mbItem.content;
      case 'PRO':
        return `/pro/user/${mbItem.content}`;
      default:
        return `/image-gallery/${mbItem.ref_id}`;
    }
  }

  getMediaBookItemType(type: string) {
    switch (type) {
      case 'XP':
        return 'Experience';
      case 'IMG':
      case 'ST':
        return 'Story';
      case 'CON':
        return 'Conversation';
      case 'PRO':
        return 'Pro';
      default:
        return type;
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
        await this.mediaBookService.getMediaBook(this.mediaBookId);
      });
    } catch (e) {
      console.error("MediaBookItemsComponent -> shareMediabook", e);
    }
  }
  async getSharedMediaBookItemList(type?: any) {
    try {
      const response = await this.mediaBookItemsService.getMediaBookItemList(
        this.mediaBookId,
        { type },
        1,
        true
      );
      if (response) {
        this.isMixContent = response["mixContent"];
        this.mediaBookCreatorId = response["mediabook"]["created_by"];
      }
    } catch (e) {
      console.error("MediaBookItemsComponent -> getMediaBookItems", e);
    }
    this.store.select('mediaBook')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        console.log('res email store',res)
        if (_.isObject(res) && _.isObject(res.sharedMB)) {
          if (_.isArray(res.sharedMB.data)) {
            // this.mediaBookItems = res.sharedMB.data.map((o) => {
            //   if (o.subject && o.desc) {
            //     o.header = `(${o.subject}) ${o.desc}`;
            //   } else if (o.subject) {
            //     o.header = `(${o.subject})`;
            //   } else if (o.desc) {
            //     o.header = `${o.desc}`;
            //   } else {
            //     o.header = '';
            //   }
            //   return o;
            // });
            this.mediaBookItems = res.sharedMB.data.map((o) => {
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
          }
          if (_.isObject(res.sharedMB.mediabook)) {
            
            this.mediaBookObj = res.sharedMB.mediabook;
            this.mediaBookObj.shareCount = 0;
            if (_.isArray(this.mediaBookObj.sharing)) {
              this.mediaBookObj.shareCount += this.mediaBookObj.sharing.length;
            }
            if (_.isArray(this.mediaBookObj.shares)) {
              this.mediaBookObj.shareCount += this.mediaBookObj.shares.length;
            }
          }
        }
      });

        this.actions = [
          // { name: "Share (social)", disabled: true },
          // { name: "Email [(one item only)]", disabled: true },
          { name: "Copy to mediabook", disabled: true, groupByVal: 'Selected images' },
        ];
        this.actions = [
          { name: "View Slideshow", disabled: false, groupByVal: 'Mediabook' },
          // { name: "Set cover image", disabled: true, groupByVal: 'Mediabook' },
          // { name: "Share (social)", disabled: true },
          { name: "Email selected item", disabled: true, groupByVal: 'Selected images' },

          { name: "Setup vanity link", disabled: true, groupByVal: 'Vanity links' },
          { name: "Manage vanity link", disabled: true, groupByVal: 'Vanity links' },
          { name: "Delete (selected)", disabled: true, groupByVal: 'Selected images' },
          { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected images' },
          { name: "Rename Mediabook", disabled: true, groupByVal: 'Selected images' },////
        ];
    
          

        if (this.mediaBookObj ? this.mediaBookObj.name !== "Saved Items" : false) {
          this.actions.unshift({ name: "Upload images", disabled: false, groupByVal: 'Mediabook' });
        }
        if (this.publishedMBItems.length > 0) {
          this.actions.find((o) => {
            if (o.name == "View Slideshow") {
              o.disabled = false;
            }
          })
        }
    try {
      await this.mediaBookItemsService.getSharedMediaBookItemList(this.mediaBookId, this.authToken, this.pageNo, type, true);
    } catch (e) {
      console.error('MediaBookItemsComponent -> getSharedMediaBookItemList', e);
    }
  }

  async scrollHandler($event: ScrollEvent, type?: any) {
    if ($event.isReachingBottom && !this.isScrollChange) {
      this.isScrollChange = true;
      this.pageNo++;
      const resp: any = await this.mediaBookItemsService.getSharedMediaBookItemList(this.mediaBookId, this.authToken, this.pageNo, type);
      if (resp && resp.data && !resp.data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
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
        case "Rename Mediabook":
          this.updateMediaBook();
          break;
        case "Upload images":
          this.goToUploadMB(this.selectedAction.name);
          break;
        case "Delete (selected)":
          this.deleteMediaBookItem();
          break;
        case "Setup vanity link":
          this.linkToMediaBook();
          break;
        case "Copy to Mediabook":
          this.copyToMediaBookItem();
          break;
        // // case "Email [(one item only)]":
        // //   this.shareViaEmail();
        // //   break;
        // case "Share (social)":
        //   this.shareMediaBookItem();
        //   break;
        // // case "Set cover image":
        // //   this.setCover();
        // //   break;
        case "View Slideshow":
          this.viewSlideshow();
          break;
        case "Manage vanity link":
          this.manageVanityLinks();
          break;
      }
      this.selectedAction = { ...this.selectedAction, name: "Actions" };
    }
  }

  async getMediaBook() {
    try {
      await this.mediaBookService.getMediaBook(this.mediaBookId);
    } catch (e) {
      console.error("MediaBookItemsComponent -> getMediaBook", e);
    }

    this.store
      .select("mediaBook")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.item && res.item.data) {
          this.mediaBookObj = res.item.data;
          if (_.isObject(this.mediaBookObj)) {
            this.mediaBookObj.shareCount = 0;
            if (_.isArray(this.mediaBookObj.sharing)) {
              this.mediaBookObj.shareCount += this.mediaBookObj.sharing.length;
            }
            if (_.isArray(this.mediaBookObj.shares)) {
              this.mediaBookObj.shareCount += this.mediaBookObj.shares.length;
            }
            const isCurrentUsername: any = this.router.url.includes(
              this.currentUser.username
            );
            if (isCurrentUsername) {
              if (_.isObject(this.mediaBookObj.created_by)) {
                this.mediaBookObj.shared =
                  this.mediaBookObj.created_by._id !== op.get(this.user, "_id");
              } else {
                this.mediaBookObj.shared =
                  this.mediaBookObj.created_by !== op.get(this.user, "_id");
              }
            } else {
              this.mediaBookObj.shared = true;
            }
            this.mediaBookObj.sharingAccess = this.mediaBookObj.sharing.find(
              (s: any) => op.get(s.user, "_id") === op.get(this.user, "_id")
            );
            this.updateDDAction(this.mediaBookObj.shared);
          }
          console.log('mediabook', this.mediaBookObj);
        }
      });
  }

  updateDDAction(isShared: any) {
    if (isShared) {
      this.actions = [
        // { name: "Share (social)", disabled: true },
        { name: "Email selected item", disabled: true, groupByVal: 'Selected images' },
        { name: "Copy to mediabook", disabled: true, groupByVal: 'Selected images' },
      ];
    } else {
      this.actions = [
        { name: "View Slideshow", disabled: true, groupByVal: 'Mediabook' },
        { name: "Set cover image", disabled: true, groupByVal: 'Mediabook' },
        // { name: "Share (social)", disabled: true },
        { name: "Email selected item", disabled: true, groupByVal: 'Selected images' },
        { name: "Setup vanity link", disabled: true, groupByVal: 'Vanity links' },
        { name: "Manage vanity link", disabled: true, groupByVal: 'Vanity links' },
        { name: "Delete (selected)", disabled: true, groupByVal: 'Selected images' },
        { name: "Copy to Mediabook", disabled: true, groupByVal: 'Selected images' },
      ];
      if (this.mediaBookObj ? this.mediaBookObj.name !== "Saved Items" : false) {
        this.actions.unshift({ name: "Upload images", disabled: false, groupByVal: 'Mediabook' });
        this.actions.unshift({ name: "Rename Mediabook", disabled: false, groupByVal: 'Mediabook' });
      }
      if (this.publishedMBItems.length > 0) {
        this.actions.find((o) => {
          if (o.name == "View Slideshow") {
            o.disabled = false;
          }
        })
      }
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

  goToUploadMB(name) {
    if (name === "Upload images") {
      const urlPrefix: any =
        PRO_USER_ROLES.indexOf(this.currentUser.role) > -1
          ? "/pro/manage-media"
          : "/user";
      this.router.navigate([
        `${urlPrefix}/${this.user.username}/mediabooks/${this.mediaBookId}/upload`,
      ]);
    }
  }

  async deleteMediaBookItem() {
    const getIdes: any[] = this.mediaBookItems
      .filter((o: any) => o.checked)
      .map((o: any) => o._id);

    try {
      this.deleteDialog
        .delete("If you are sure, select Delete.")
        .then(async () => {
          this.updatedMediaBookItems();
          this.spinner.show();
          this.loading = true;
          await this.mediaBookItemsService.deleteMediaBookItem(
            this.mediaBookId,
            getIdes.toString()
          );
          this.spinner.hide();
          this.loading = false;
        });
    } catch (e) {
      console.error("MediaBookItemsComponent -> deleteMediaBookItem", e);
    }
  }

  linkToMediaBook() {
    const filterMbItem: any = this.mediaBookItems.filter((o: any) => o.checked);
    this.linkToMediaBookService
      .openLinkToMediabookModal(this.mediaBookId, op.get(filterMbItem, "0._id"))
      .then((res) => {
        if (res) {
          this.pageNo = 1;
          this.getSharedMediaBookItemList();
        }
        this.mediaBookItems.map((o: any) => {
          if (o.checked) {
            this.actions = this.actions.map((a) => {
              a.disabled = a.name === "Actions";
              return a;
            });
          }
        });
      });
  }

  copyToMediaBookItem() {
    try {
      this.copyToMediabookDialogRef = this.dialog.open(
        CopyToMediabookComponent,
        {
          disableClose: true,
          width: "600px",
          height: "320px",
          panelClass: "copy-to-mediabook-dialog",
          data: {
            items: this.mediaBookItems.filter((o: any) => o.checked),
            mediaBookID: this.mediaBookId,
          },
        }
      );
      this.copyToMediabookDialogRef.afterClosed().subscribe((res) => {
        if (!res) {
          // this.checkboxChange();
        }
      });
    } catch (e) {
      console.error("MediaBookItemsComponent -> copyToMediaBookItem", e);
    }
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

  viewSlideshow() {
    this.router.navigate(["/mediabook/slideshow/" + this.mediaBookId]);
  }

  manageVanityLinks() {
    this.dialog.open(ManageVanityLinksComponent, {
      disableClose: true,
      // height: "630px",
      width: "750px",
      panelClass: "share-mediabook-item-dialog",
      data: {
        items: this.mediaBookItems.filter((o: any) => o.checked),
        mediaBookID: this.mediaBookId,
      },
    });
    this.manageVanityLinksDialogRef.afterClosed().subscribe((res) => {
      if (!res) {
        // this.checkboxChange();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

}
