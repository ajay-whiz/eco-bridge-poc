import {
  AfterViewInit,
  Component,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Subject } from "rxjs";
import { Store } from "@ngrx/store";
// import { InViewportMetadata } from "ng-in-viewport"; temp comment
import { ActivatedRoute } from "@angular/router";
import { isPlatformBrowser } from "@angular/common";
import { DomSanitizer } from "@angular/platform-browser";
import { takeUntil } from "rxjs/operators";
// import { DEFAULT_INTERRUPTSOURCES, Idle } from "@ng-idle/core"; // temp comment
// import { Keepalive } from "@ng-idle/keepalive";
import * as _ from "lodash";
import * as op from "object-path";
import { environment } from "../../../../environments/environment";
import { AppState } from "../../../app.state";
import { ImageGalleryService } from "../../../_services/image-gallery/image-gallery.service";
import { MainService } from "../../../_services/main.service";
import { ConfigurationService } from "../../../_services/configuration/configuration.service";
import { ShareViaEmailDialogService } from "../../../modal/share-via-email/share-via-email-dialog.service";
import { SaveInMediabookDialogService } from "../../../modal/save-in-mediabook/save-in-mediabook-dialog.service";
import { UniversalStorageService } from "../../../_services/universal-storage-service/universal-storage.service";
import { AlertDialogService } from "../../../modal/alert/alert-dialog.service";
import { GoogleOAuthService } from "../../../_services/google-oauth/google-oauth.service";
import { SignUpDialogService } from "../../../modal/sign-up-popup/sign-up-dialog.service";
import { PRO_USER_ROLES } from "../../../constant";

@Component({
  selector: "app-xp-search-result",
  templateUrl: "./xp-search-result.html",
  styleUrls: ["./xp-search-result.scss"],
  standalone:false
})
export class XPSearchResultComponent implements OnInit, OnDestroy {
  public lastPing?: Date = null;
  public imageList: any = [];
  public likeStatus: any = [];
  public disable = false;
  public imageCounter = 0;
  public promotionCounter = 0;
  public bannerCounter = 0;
  public endImage = 0;
  public scrollCounter = 0;
  public scrollEnable = true;
  public currentUser: any;
  public count_sec = 0;
  public alive = false;
  public ramdon_no = 0;
  public isLoading = false;
  public bannerId: number;
  public homeData: any = [];
  public awsbucketUrl = `${environment.bucketURL}`;
  public WP_LINK = `${environment.WP_LINK}`;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}`;
  public submitted: any = false;
  public provider: any = null;
  public newUserEmail: any = null;
  public destroy$: any = new Subject<any>();
  public image_id: any;
  public proUserRoles: any = PRO_USER_ROLES;
  public business: any;
  public isSmallScreen = false;
  public showFooter = false;
  public showFooterBtn = false;
  public isAPICalled = false;
  public showBtn: boolean = true;
  searchResultsCount: number = 0

  @HostListener("window:scroll", [])
  onWindowScroll() {
    if (window.innerHeight + window.scrollY + 700 >= document.body.offsetHeight) {
      // you're at the bottom of the page
      if (this.scrollEnable && this.endImage === 0) {
        this.imageData();
      }
    }
  }

  constructor(
    public sanitizer: DomSanitizer,
    @Inject(PLATFORM_ID) private platformId,
    private store: Store<AppState>,
    public dialog: MatDialog,
    // private idle: Idle,
    // private keepalive: Keepalive,
    private imageGalleryService: ImageGalleryService,
    public route: ActivatedRoute,
    private _mainService: MainService,
    private cookieService: UniversalStorageService,
    private alertService: AlertDialogService,
    private shareViaEmailDialogService: ShareViaEmailDialogService,
    private configurationService: ConfigurationService,
    public saveInMediabookDialog: SaveInMediabookDialogService,
    private alertDialog: AlertDialogService,
    public googleOAuth: GoogleOAuthService,
    public signUpDialogService: SignUpDialogService,
  ) {
    if (window.innerWidth < 768) {
      this.isSmallScreen = true;
    }
    this.ramdon_no = Math.floor(Math.random() * 16) + 1;

    this.loginData();
    const bannerId = this.cookieService.getItem("bannerId");
    if (typeof bannerId != "undefined" && parseInt(bannerId) <= 10) {
      this.bannerId = parseInt(bannerId);
    } else {
      this.bannerId = Math.floor(Math.random() * 10) + 1;
      if (parseInt(bannerId) == this.bannerId) {
        this.bannerId = Math.floor(Math.random() * 10) + 1;
      }
      this.cookieService.setItem("bannerId", JSON.stringify(this.bannerId));
    }
    // this.startTimer();
  }
  // @HostListener("window:scroll", [])
  // onScroll(): void {
  //   if (window.scrollY >= 300) {
  //     this.showFooterBtn = true;
  //   } else {
  //     this.showFooterBtn = false;
  //     this.showFooter = false;
  //   }
  //   if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
  //     this.showFooter = false;
  //     this.showFooterBtn = false;
  //   }
  // }
  // check mobile right is open or not
  checkMobileMenu() {
    this._mainService.isMobileMenuOpen.subscribe((data) => {
      if (data.mobileMenu) {
        this.showBtn = false;
      } else {
        this.showBtn = true;
      }
    });
  }

  // startTimer() {
  //   this.idle.setIdle(60);
  //   this.idle.setTimeout(5);
  //   this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);
  //   this.idle.onTimeout.subscribe(() => {
  //     this.imageCounter = 0;
  //     this.promotionCounter = 0;
  //     this.bannerCounter = 0;
  //     this.ramdon_no = Math.floor(Math.random() * 16) + 1;
  //     this.imageList = [];
  //     this.imageData();
  //     this.resetTimer();
  //   });
  //   this.resetTimer();
  //   this.keepalive.interval(15);
  //   this.keepalive.onPing.subscribe(() => (this.lastPing = new Date()));
  // }

  // resetTimer() {
  //   this.idle.watch();
  // }

  public sanitizeImage(image: string) {
    return this.sanitizer.bypassSecurityTrustStyle(`url('${image}')`);
  }

  ngOnInit() {
    console.log('------------XP results---------------')
    this.getHomeContent();
    this.imageData();
    if (isPlatformBrowser(this.platformId)) {
      window.scroll(0, 0);
    }
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        if (params.p) {
          this.provider = params.p;
        }
        if (params.e) {
          this.newUserEmail = params.e;
        }
      });
  }

  async getHomeContent() {
    this.store
      .select("config")
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (data && data.homeContent) {
          this.homeData = data.homeContent;
          this.homeData.post_login_welcome_msg_heading = "Welcome back,";
        }
      });
    await this.configurationService.getHomeContent();
  }

  async toggleLike(elem: any, rec: any) {
    if (this.currentUser) {
      elem.srcElement.classList.add("disabled");
      try {
        if (!!rec.exp_like) {
          const res = await this._mainService.likeFlagImage({
            user_id: this.currentUser._id,
            image_id: rec._id,
            is_like: false,
            is_flag: false,
            api_type: "like",
          });
          rec.total_like--;
          if (res) {
            elem.srcElement.classList.remove("disabled");
          }
          rec.exp_like = false;
          elem.srcElement.classList.remove("green");
          elem.srcElement.classList.remove("fas");
          elem.srcElement.classList.add("far");
        } else {
          const res = await this._mainService.likeFlagImage({
            user_id: this.currentUser._id,
            image_id: rec._id,
            is_like: true,
            is_flag: false,
            api_type: "like",
          });
          if (res) {
            elem.srcElement.classList.remove("disabled");
          }
          rec.exp_like = true;
          elem.srcElement.classList.add("green");
          elem.srcElement.classList.remove("far");
          elem.srcElement.classList.add("fas");
          rec.total_like++;
        }
      } catch (e) {
        elem.srcElement.classList.remove("disabled");
      }
    }
  }

  imageData() {
    const searchStr = this.route.snapshot.queryParams["search"]
      ? this.route.snapshot.queryParams["search"]
      : "";
    this.scrollEnable = false;
    const data = {
      imageCounter: this.imageCounter,
      promotionCounter: this.promotionCounter,
      bannerCounter: this.bannerCounter,
      user_id: this.currentUser ? this.currentUser._id : "0",
      ramdon_no: this.ramdon_no,
      searchStr: searchStr,
    };
    this.isLoading = true;

    this._mainService.loadMoreImages(data).subscribe((res) => {
      const imageList = res;
      this.searchResultsCount = res.count;
      // console.log('imageList--------3-----------'+JSON.stringify(imageList.imageData?.length, null, 4))
      // console.log('imageList-------2------------'+JSON.stringify(imageList.imageData, null, 4))
      if (
        Number(imageList.imageData.length) === 0 &&
        Number(imageList.promotionData.length) === 0 &&
        Number(imageList.bannerData.length) === 0
      ) {
        this.endImage = 1;
       }
      this.promotionCounter += imageList.promotionData.length;
      this.imageCounter += imageList.imageData.length;
      this.isAPICalled = true
      if (
        (imageList.imageData && imageList.imageData.length > 0) ||
        (imageList.promotionData && imageList.promotionData.length > 0) ||
        (imageList.bannerData && imageList.bannerData.length > 0)
      ) {
        const imageData = [];
        const promotionData = [];
        let row = 0;
        let lastKey = -1;
        imageData[row] = [];
        imageData[row]["data"] = [];
        const resImgData = imageList.imageData.map((x) => Object.assign({}, x));
        const organicLastKey = imageList.imageData.length - 1;
        if (imageList.imageData.length > 0) {
          resImgData.forEach((element, key) => {
            // if (!element || !element.author_id || !element.author_id.role || (element.author_id.role !== 'pro-basic' && element.author_id.role !== 'pro-premium')) return;
            if (Number(imageData[row]["data"].length) >= 3) {
              row++;
              imageData[row] = [];
              imageData[row]["data"] = [];
            }
            element.time_stamp = new Date(element.created).getTime();
            imageData[row]["data"].push(element);

            if (Number(imageList.promotionData.length) > 0) {
              imageList.promotionData.forEach((element1, key1) => {
                // if (!element1 || !element1.author_id || !element1.author_id.role || (element1.author_id.role !== 'pro-basic' && element1.author_id.role !== 'pro-premium')) return;
                if (
                  Number(imageData[row]["data"].length) < 3 &&
                  key1 > lastKey
                ) {
                  element1.time_stamp = new Date(element1.created).getTime();
                  imageData[row]["data"].push(element1);
                  lastKey = key1;
                } else if (organicLastKey === key && key1 > lastKey) {
                  if (Number(imageData[row]["data"].length) >= 3) {
                    row++;
                    imageData[row] = [];
                    imageData[row]["data"] = [];
                  }

                  element1.time_stamp = new Date(element1.created).getTime();
                  // imageData[row]["rowNumber"] = row
                  imageData[row]["data"].push(element1);
                  lastKey = key1;
                }
              });
            }
          });
        } else {
          const resImgData1 = imageList.promotionData.map((x) =>
            Object.assign({}, x)
          );
          resImgData1.forEach((element, key) => {
            // if (!element || !element.author_id || !element.author_id.role || (element.author_id.role !== 'pro-basic' && element.author_id.role !== 'pro-premium')) return;
            if (Number(imageData[row]["data"].length) >= 3) {
              row++;
              imageData[row] = [];
              imageData[row]["data"] = [];
            }
            element.time_stamp = new Date(element.created).getTime();
            // imageData[row]["rowNumber"] = row
            imageData[row]["data"].push(element);
          });
        }
        this.imageList = this.imageList.concat(imageData);
        // this.searchResultsCount = imageList.data.length
       
        let row1 = 0;
        const bannerData = [];
        bannerData[row1] = [];
        bannerData[row1]["data"] = [];
        // bannerData[row1]["rowNumber"] = row1;
        const banner = imageList.bannerData.map((x) => Object.assign({}, x));
        if (banner && banner.length > 0) {
          banner.forEach((element1, key1) => {
            // if (!element1 || !element1.author_id || !element1.author_id.role || (element1.author_id.role !== 'pro-basic' && element1.author_id.role !== 'pro-premium')) return;
            this.bannerCounter++;
            element1.time_stamp = new Date(element1.created).getTime();
            bannerData[row1]["data"].push(element1);
            row1++;
          });
          this.imageList = this.imageList.concat(bannerData);
        }
        let count = 0
        this.imageList.forEach(element => {
          count += element.data.length
        });
        // this.searchResultsCount = count
      } else {
        this.endImage = 1;
      }
      this.scrollEnable = true;
      this.isLoading = false;
    }, err => {
      this.isAPICalled = false
    });
  }

  loginData() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        let isProvider = this.currentUser && (this.currentUser.role === 'pro-basic' || this.currentUser.role === 'pro-premium');
        if (isProvider) {
          this.getProUser();
        }
      });
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.business = op.get(res.proUser, "business");
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  highlightTile(event, image_id) {
    this.image_id = image_id;
    const {
      // [InViewportMetadata]: { entry },
      target,
      visible,
    } = event;
    if (visible && this.currentUser) {
      const data = {
        image_id: image_id,
        user_id: this.currentUser._id,
        type: "image",
        page: "Home",
      };
      this._mainService.viewImage(data);
    }
  }

  countClick(image_id) {
    if (this.currentUser && this.currentUser._id) {
      const data = {
        image_id: image_id,
        user_id: this.currentUser._id,
        duration: 0,
      };
      this._mainService.clickImage(data);
    }
  }

  stopModalBox(event: any) {
    event.stopPropagation();
  }

  savePhoto(event: any, imageObj: any) {
    if (this.currentUser) {
      this.saveInMediabookDialog.openModal(imageObj);
    }
  }

  // addClass(data) {
  //   console.log('data ==>', data)
  //   if(data) data.exp_like = true;
  // }

  // removeClass(data) {
  //   if(data) data.exp_like = false;
  // }

  shareViaEmail(event: any, imageObj: any) {
    if (this.currentUser) {
      if (imageObj.title || imageObj.subject) {
        this.shareViaEmailDialogService.share(imageObj).then(async (res) => {
          try {
            await this.imageGalleryService.shareViaEmail(imageObj._id, res);
            this.alertDialog.alert("The email was sent.", "", "270px", 'Success');
          } catch (e) {
            this.alertDialog.alert("Email not sent.", '', "320px", "Email alert");
          }
        });
      } else {
        this.alertService.alert(
          "This object cannot be shared since it has no title/subject.", "", "320px", "Email alert"
        );
      }
    }
  }

  // redirectTotProfile(event) {
  //   // "user_basic", "pro-basic", "content_team"
  //   console.log('event ::::::::::::::::::::::::; ==>', event)
  // }

}
