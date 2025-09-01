import { HttpClient } from "@angular/common/http";
import {
  Component,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  HostListener,
  ElementRef,
  ViewChild,
  AfterViewInit,
} from "@angular/core";
import {
  FormBuilder,
  FormControl,
  UntypedFormGroup,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { NgxSpinnerService } from "ngx-spinner";
import { BehaviorSubject, Observable, of, Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { isPlatformBrowser } from "@angular/common";
import * as _ from "lodash";
import * as op from "object-path";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { environment } from "../../../../environments/environment";
import { AppState } from "../../../app.state";
import { MainService } from "../../../_services/main.service";
import { AuthService } from "../../../_services/auth/auth.service";
import { PRO_USER_ROLES } from "../../../constant";
import { SignUpDialogService } from "../../../modal/sign-up-popup/sign-up-dialog.service";
import { ProUserService } from "../../../_services/pro-user/pro-user.service";
import { ZipcodeDialogService } from "../../../modal/change-zipcode/change-zipcode-dailog.service";
import { NotificationsComponent } from "../../../modal/Notifications/notifications.component";
// import { ChatService } from "../../../_services/chat/chat.service";
import { SocketService } from "../../../pages/ewo/user-profile/message/socket.service";
import { MessageService } from "../../../pages/ewo/user-profile/message/message.service";
import { DomSanitizer } from '@angular/platform-browser';
import { UniversalStorageService } from "../../../_services/universal-storage-service/universal-storage.service";
import { BroadcasterService } from "../../../_services/broadcaster/broadcaster.service";
import { ZipcodeService } from "../../../modal/change-zipcode/change-zipcode.service";
declare var gtag: any;

@Component({
  selector: "app-header",
  templateUrl: "./header.component.html",
  styleUrls: ["./header.component.scss"],
  standalone:false
})

// export class TabGroupBasicExample {}
export class HeaderComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild("hiddenLabel") hiddenLabel;
  locationAPIZipGet:boolean = false;
  options: any;
  loader: boolean = false;
  notificationCount: boolean = false;
  messageList: any;
  // unreadCount = 0;
  public unreadCount = 0;
  public unreadNotificationCount = 0;
  notificationUrl = environment.notificationURL;
  public isClickNotification:boolean = false;
  public storeNotification:any;
  public allClick:boolean = false;
  //@HostListener('document:click', ['$event'])
  //   outsideClick(event: MouseEvent): void {
  //    // this.outsideClick(event);
  //    this.showSearchList=false;
  //    this.showTrendingList=false;
  //    this.showNoti =false;
  // }

  @HostListener("document:click", ["$event.target"])
  public onClick(target) {
    const clickedInside =
      this.hiddenLabel && this.hiddenLabel.nativeElement
        ? this.hiddenLabel.nativeElement.contains(target)
        : null;
    this.NotificationsDropdown = true;
    this.showTrendingList = false;
    if((!this.showMenu || !this.showNoti || this.allClick) && !clickedInside){
      this.socketService.unreadCount.next(this.storeNotification + this.unreadNotificationCount);
    }
    if (!clickedInside) {
      this.showNoti = true;
      this.showDropDown = false;
      this.showTrendingList = false;
    } else {
      this.NotificationsDropdown = true;
      this.showTrendingList = false;
    }
  }

  onToggleUser() {
    this.showDropDown = !this.showDropDown;
  }
  // public copyToMediabookDialogRef: MatDialogRef<CopyToMediabookComponent>;
  // public manageVanityLinksDialogRef: MatDialogRef<ManageVanityLinksComponent>;
  public dialogNotificationsRef: MatDialogRef<NotificationsComponent>;
  // public dialogShareMediaBookRef: MatDialogRef<ShareMediaBookComponent>;

  public serverURL: any = environment.apiUrl;
  public currentUser: any;
  public WP_LINK = `${environment.WP_LINK}`;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}?ewologin=true`;
  public notfication_link = `${environment.notificationURL}`;
  public disscussion_link = `${environment.DISSCUSSION_LINK}`;
  public preUrl: any;
  public searchStr: any = "";
  public searchPlh: any = "";
  public showSearchList: boolean = false;
  public showTrendingList = false;
  public trendingList = [];
  public userList: any = [];
  public user_id: string;
  public globalSearchParams: any = {};
  public globalsearchList: any;
  public unreadMessageList: any = {};
  public unreadNotificationList: any = {};
  public currentUserBusiness: any;
  public dataLists: any
  public isScroll:boolean = false;
  public userName: any = ""

  public searchList = [
    /*
    {
      'icon': 'helpicon',
      'key': 'recent',
      'name': 'Searches',
      'category': 'Searches',
      'result': []
    },
    */
    {
      icon: "photoicon",
      key: "photoicon",
      name: "Experiences",
      category: "image",
      result: [],
    },
    {
      icon: "bookicon",
      key: "bookicon",
      name: "Magazine",
      category: "magazine",
      result: [],
    },
    {
      icon: "adviceicon",
      key: "adviceicon",
      name: "Conversations",
      category: "conversation",
      result: [],
    },
    {
      icon: "fa fa-briefcase",
      key: "prosicon",
      name: "Local Providers",
      category: "pros",
      result: [],
    },
    {
      icon: "fa fa-database",
      key: "procategory",
      name: "Provider categories",
      category: "category",
      result: [],
    },
    {
      icon: "helpicon",
      key: "recent",
      name: "Help Topics",
      category: "services",
      result: [],
    },
    {
      icon: "fa fa-exclamation-circle",
      key: "conditions_treated",
      name: "Conditions treated",
      category: "conditions_treated",
      result: [],
    },
    // {
    //   icon: "usericon",
    //   key: "usericon",
    //   name: "Users",
    //   category: "Users",
    //   result: [],
    // },
    // {'icon': 'helpicon', 'key': 'helpicon', 'name': 'Help', 'category': 'Help', 'result': []}
  ];
  public noMatchList = [
    {
      icon: "photoicon",
      key: "photoicon",
      name: "Experiences",
      category: "image",
      words: "(images with mini stories)",
    },
    {
      icon: "bookicon",
      key: "bookicon",
      name: "Magazine",
      category: "magazine",
      words: "(inspirational articles, images)",
    },
    {
      icon: "adviceicon",
      key: "adviceicon",
      name: "Conversations",
      category: "conversation",
      words: "(community Q&A)",
    },
    {
      icon: "prosicon",
      key: "prosicon",
      name: "Find Pros",
      category: "pros",
      words: "(find a local or virtual Pro to meet your needs)",
    },
    // {
    //   icon: "fa fa-database",
    //   key: "procategory",
    //   name: "Provider categories",
    //   words: "(find a local or virtual Pro to meet your needs)",
    // },
    {
      icon: "helpicon",
      key: "recent",
      name: "Help Topics",
      category: "searches",
      words: "(tips and tricks to maximize your experience)",
    },
  ];
  public universalTrendingList = [
    // {
    //   icon: "photoicon",
    //   name: "Experiences",
    //   category: "Photos"
    // },
    {
      icon: "photoicon",
      name: "Experiences",
      key: "photoicon",
      category: "image",
    },
    {
      icon: "bookicon",
      name: "Magazine",
      key: "bookicon",
      category: "magazine",
    },
    {
      icon: "adviceicon",
      name: "Conversations",
      key: "adviceicon",
      category: "conversation",
    },
    {
      icon: "fa fa-database",
      name: "Provider categories",
      key: "procategory",
      category: "category",
    },
    // {
    //   icon: "fa fa-briefcase",
    //   name: "Local Providers",
    //   category: "business",
    // },
    // {
    //   icon: "fa fa-cogs",
    //   name: "Services",
    //   // name: "Local Providers",
    //   category: "services",
    // },
  ];
  public trendingSearchArr = [
    "Experiences",
    "Magazine",
    "Conversations",
    "Provider categories",
  ];
  public isSearchValueNull: boolean = false;
  public searchResult: any = [];
  public searchPhotoResult: any = [];
  public searchUsersResult: any = [];
  public pHStyle = {
    left: "15.4%",
    color: "rgb(204, 204, 204)",
    is_display: false,
    phText: "Stories",
  };
  public hoverContent = "photoicon";
  public isOpenMenu = false;
  public showStories = false;
  public showDropDown = false;
  public showMoDropDwon = false;
  public showNoti = true;
  public showMoNoti = false;
  public categories: any;
  public manageUrl: String;
  public reviewsUrl: string;
  public mediabooksUrl: string;
  public communityUrl: string;
  public chatUrl: String;
  public profileUrl: string;
  public unreadMsgCount: number;
  public NotificationsDropdown = false;
  public biggerNum: any = '99+';
  public mediaBookObj: any;
  public unreadNoteCount: any;
  public is_navigated: any;
  public destroy$: any = new Subject<any>();
  public proUserRoles: any = PRO_USER_ROLES;
  public business: any;
  public showMenu = true;
  public roomID: any;
  public showDropDownclick = false;
  public globalsearchForm: UntypedFormGroup;
  public notificationList = [];
  public modelChanged = new Subject<string>();
  public sessionUserLocation;
  public lastPing?: Date = null;
  public nIds: any = [];
  public unreadNumber:any = 0;
  @ViewChild('scrollMesage') scrollMesage:ElementRef;
  public pageNo:number = 1;
  public perPage:number = 10;
  public prevNotificaition:any;

  constructor(
    @Inject(PLATFORM_ID) private platformId,   
    private store: Store<AppState>,
    private http: HttpClient,
    public router: Router,
    public dialog: MatDialog,
    private route: ActivatedRoute,
    private _mainService: MainService,
    private spinner: NgxSpinnerService,
    public broadcaster: BroadcasterService,
    private _auth: AuthService,
    public proUserService: ProUserService,
    public signUpDialogService: SignUpDialogService,
    public zipcodeDialogService: ZipcodeDialogService,
    public zipcodeService: ZipcodeService,
    // public chatService: ChatService,
    private messageService: MessageService,
    public sanitizer: DomSanitizer,
    private socketService: SocketService,
    private cookieService: UniversalStorageService
  ) {
    // this._auth.checkCookiesIsExpired();
    this.zipcodeDialogService.sessionUserLocation
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res: any) => {
          if (res && res.zip) {
            this.sessionUserLocation = res;
          }
        },
        (err) => console.error("sessionUserLocation Error ==>", err)
      );
  }

  ngAfterViewInit(): void {
    // this.getUnreadCount()
    // this.getUserNotifications()
  }

  activatedUserChat = null;
  ngOnInit() {
    this.storyCategory();
    this.loginData();
    // this.startTimer();
    if (this.router.url.split('?')[0] != '/signin' && this.currentUser)
      this.socketService.startSocket();
      this.getDataFromSocket();
      this.getFistMessageSocket();
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        this.searchStr = params["search"] ? params["search"] : "";
      });
    if (isPlatformBrowser(this.platformId)) {
      document.body.addEventListener("click", () => {
        // this.showDropDown = true;
        this.showMenu = true;
        this.searchStr = "";
      });
    }

    this.router.routeReuseStrategy.shouldReuseRoute = function () {
      return false;
    };
    //  this.getStatusFromSocket();
    this.connected();
    // this.disconnected();
    // SSR-safe localStorage access
    if (isPlatformBrowser(this.platformId)) {
      const loginInUserBusiness: any = JSON.parse(
        localStorage.getItem("currentUser") || '{}'
      );
      this.currentUserBusiness = op.get(
        loginInUserBusiness,
        "data.business.name.name",
        ""
      );
    }
      this.socketService.unreadCount.subscribe((count:any)=>{
        this.unreadNumber = count;
      })
  }
  // set idle time for notification by nishant on 11/7/2022.EWO-2900
  startTimer() {
    if (this.currentUser || this.currentUser._id) {
      if (isPlatformBrowser(this.platformId)) {
        setInterval(() => this.getUserNotifications(), 60000 * 5);
        setInterval(() => this.getUnreadCount(), 60000 * 5)
      }
    } else {
      return
    }
  }

  // open notification screen by nishant on 1/11/2022.EWO-2894.
  openNotfication() {
    // this.router.navigateByUrl(this.notfication_link);
    if (isPlatformBrowser(this.platformId)) {
      window.open( this.notfication_link, '_self')
    }
    this.onMessageClick();
  }
  navigateToResult(item: any, searchText: string) {
    if (this.searchStr !== "") {
      switch (item.category) {
        case "image":
          this.router.navigate(["/"]);
          break;
        case "magazine":
          if (isPlatformBrowser(this.platformId)) {
            window.location.href = this.WP_STORIES_LINK; //this page is not made in Angular
          }
          break;
        case "conversation":
          if (isPlatformBrowser(this.platformId)) {
            window.location.href = this.disscussion_link; //this page is not made in Angular
          }
          break;
        case "pros":
          this.router.navigate(["/find-pros"]);
          break;
        case "searches":
          if (isPlatformBrowser(this.platformId)) {
            window.location.href = this.WP_LINK + "help"; //this page is not made in Angular
          }
          break;
        default:
          console.error("Error!!");
          break;
      }
      // this.searchData(searchText, item.key, item.name, item.category);
    }
  }

  notificationsPopup() {
    this.dialogNotificationsRef = this.dialog.open(NotificationsComponent, {
      width: "440px",
      height: "",
      disableClose: true,
      data: this.mediaBookObj,
    });
    this.dialogNotificationsRef.afterClosed().subscribe((res: any) => {
      // if (res) {
      //   this.getMediaBook();
      // }
    });
  }

  async logout() {
    try {
      this.spinner.show();
      console.log("BEFORE ", this.sessionUserLocation);

      // const rememberMe: any =
      //   this.sessionUserLocation && this.sessionUserLocation.remember;
      const rememberMe: any = isPlatformBrowser(this.platformId) ? localStorage.getItem("rememberMe") : null;
        console.log("rememberMe",rememberMe );

      if (rememberMe == false || rememberMe == null || rememberMe == 'null' || rememberMe == 'false') {
        const data: any = {
          location: {
            city: null,
            state: null,
            zip: null,
            remember: false,
          },
        };
        if (isPlatformBrowser(this.platformId)) {
          localStorage.removeItem("searchZipcode");
        }
        this.zipcodeDialogService.sessionUserLocation.next(data.location);
        // if(this.sessionUserLocation || this.sessionUserLocation && !this.sessionUserLocation.remember){
        //   const locationData:any = {
        //     location: {
        //       city: this.sessionUserLocation.city,
        //       state: this.sessionUserLocation.state,
        //       zip: this.sessionUserLocation.zip,
        //       remember: this.sessionUserLocation.remember
        //     }
        //   }
        // }
        console.log("DELETED LOCATION");
        await this.zipcodeDialogService.removeRemembarMe().catch((err) => console.error("header removeRemembarMe ==>", err));
      }
      // this.disconnected();
      this.socketService.OfflineStatus();

      // unregister user open MB changes by nishant on 18/10/2022.EWO-1751
      if (isPlatformBrowser(this.platformId)) {
        localStorage.removeItem("user");
        localStorage.clear();
      }
      this.cookieService.clear()

      await this._auth.logout();
      this.spinner.hide();
      this.router.navigate(["/"]);
    } catch (e) {
      console.error("HeaderComponent -> Logout ::: ", e);
    }
    this.showDropDown = false;
    this.socketService.closeSocket()
  }

  async loginData() {
    console.log("I AM HERE");
    this.store.select("loginUser").subscribe( (res) => {

      this.currentUser =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      this.business = op.get(res, "data.business");
      if (this.currentUser) {
        this.currentUser.name = `${this.currentUser.first_name} ${this.currentUser.last_name}`;
        this.userName = `${this.currentUser.first_name} ${this.currentUser.last_name.charAt(0).toUpperCase() + "."}`;
        this.getNodeBBSlug();
        this.showMoDropDwon = false;
        this.disscussion_link =
          `${environment.DISSCUSSION_LINK}` + "?ewologin=true";
        this.manageUrl = `${environment.DISSCUSSION_LINK}user/${this.currentUser.username}/topics`;
        this.reviewsUrl = `${this.currentUser.username}/review`;
        this.mediabooksUrl = `${this.currentUser.username}/mediabooks`;
        this.communityUrl = `${environment.DISSCUSSION_LINK}notifications`
        this.profileUrl = `user/${this.currentUser.username}`;
        this.chatUrl = `${environment.chatURL}/${this.currentUser.username}/chats`;
        this.preUrl = `${environment.chatURL}/${this.currentUser.username}/settings`;
        if (!this.sessionUserLocation || !this.sessionUserLocation['zip']) {
           this.zipcodeDialogService.getRemembarMe().then((res: any) => {
            if(res.status && res.location != null){
              this.locationAPIZipGet = true;

              this.sessionUserLocation = res.location;
            }
          });
        }
        // this.chatService.loggedInUserChat(this.currentUser._id)
      }
    });
    await this.getProUser();
    await this.getUniversalSearchParams();
    this.getUnreadCount();
    this.getUserNotifications();
    const userData = {
      user: this.currentUser,
      business: this.business,
    };
    this.zipcodeDialogService.currentUserData.next(userData);
    return this.currentUser;
  }

  async getUniversalSearchParams() {
    let zipcode: any;
    //   localStorage.getItem("searchZipcode") || this.sessionUserLocation.zip ||
    //   (this.currentUser && this.currentUser.zip) ||
    //   (this.business && this.business.locations[0].location.zip);


      if(isPlatformBrowser(this.platformId) && localStorage.getItem("searchZipcode")){
        zipcode = localStorage.getItem("searchZipcode")
      } else if(this.sessionUserLocation) {
        zipcode = this.sessionUserLocation.zip
      } else if( this.currentUser && this.currentUser.zip) {
        zipcode = this.currentUser.zip
      } else if(this.business && this.business.locations.length > 0 && this.business.locations[0].location.zip){
        zipcode = this.business.locations[0].location.zip;
      }

    if (this.currentUser) {
      this.zipcodeDialogService.getUserCity(zipcode).then(async (response: any) => {
        if (response) {
          if (isPlatformBrowser(this.platformId) && localStorage.getItem("searchZipcode")) {
            const data = {
              city: response.data[0].city,
              zip: response.data[0].zip,
              state: response.data[0].st,
            };
            this.sessionUserLocation = data;
            this.zipcodeDialogService.sessionUserLocation.next(data);
          } else {
            let tempZip = response.data && response.data[0] && response.data[0].zip ? response.data[0].zip : undefined;
            const tempRememberZip = isPlatformBrowser(this.platformId) ? localStorage.getItem("rememberZip") : null;
            if(tempRememberZip) tempZip = tempRememberZip;
            this.globalSearchParams = {
              city: response.data && response.data[0] && response.data[0].city ? response.data[0].city : undefined,
              zip: tempZip,
              st: response.data && response.data[0] && response.data[0].st ? response.data[0].st : undefined,
            };
            this.zipcodeDialogService.sessionUserLocation.next(this.globalSearchParams);
          }
        }
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem(
            "userLocation",
            JSON.stringify(this.globalSearchParams)
          );
        }
      });
      // if (
      //   this.currentUser.role === "pro-basic" ||
      //   this.currentUser.role === "pro-premium"
      // ) {
      //   if (this.business && this.business.locations.length > 0) {
      //     let location = this.business.locations[0].location;
      //     this.globalSearchParams = {
      //       city: location.city,
      //       zip: location.zip,
      //       st: location.st,
      //     };
      //   }
      // } else {
      //   this.globalSearchParams = {
      //     city: this.currentUser.city,
      //     zip: this.currentUser.zip,
      //     st:this.currentUser.st
      //   };
      // }
      // localStorage.setItem(
      //   "userLocation",
      //   JSON.stringify(this.globalSearchParams)
      // );
    }
  }

  toggledropdown() {
    this.onMessageClick();
    this.pageNo = 1;
    if (!this.showNoti) {
      if (this.currentUser && this.currentUser._id) {
        this.loader = true;
        this._mainService.readMessageNotification().subscribe((res: any) => {
          this._mainService
            .getUsersNotificationList(
              this.currentUser._id,
              this.pageNo,
              this.perPage
            )
            .subscribe((data: any) => {
              this.loader = false;
              this.getConnectedUserId(data.data);
              this.getUserNotifications(true);
              this.unreadMessageList = data;
              this.storeNotification = 0;
              const totalNotification = this.unreadNotificationCount ? this.unreadNotificationCount : 0 ;
              this.socketService.unreadCount.next(totalNotification + data.totalCount);
            });
        });
      }
    } else {
      const totalNotification = this.unreadNotificationCount + this.storeNotification;
      this.socketService.unreadCount.next(totalNotification);
    }
  }

  public unreadMessages(pageNo:number, perPage:number){
    this.isScroll = true;
    this._mainService
      .getUsersNotificationList(this.currentUser._id,pageNo,perPage)
      .subscribe((data: any) => {
        this.unreadMessageList.data = this.unreadMessageList.data.concat(data.data);
        this.unreadMessageList.pagination = data.pagination;
        this.isScroll = false;
        // this.socketService.unreadCount.next(data.totalCount);
      });
  }

  public gotoChat(user:any){
    // if(user.message.length >=145 || user.message.substring(1,4)== 'img'){
      const router = user.message.includes(user.mediabook) ? (user.user.role == 'pro-basic' ? '/pro/': '/') + 'user/' + user.user.username + '/mediabooks/' + user.mediabook + '/items' : (this.proUserRoles.indexOf(this.currentUser.role) > -1 ? '/pro/': '/') + this.profileUrl + '/message-chat'
      // const queryParams = !user.message.includes(user.mediabook) ? user.user._id : '';
      this.router.navigate([router]);
      this.socketService.chatRoomChange.next({user:user,notification:true});
      this.onMessageClick();
    // }
  }

  public scrolled() {
    const pagination = this.unreadMessageList.pagination[0];
    if(pagination.totalPage > Number(pagination.currentPage)){
      if (this.scrollMesage.nativeElement.offsetHeight + this.scrollMesage.nativeElement.scrollTop >= this.scrollMesage.nativeElement.scrollHeight) {
        this.pageNo +=1;
        this.unreadMessages(this.pageNo,this.perPage);
      }
    }
  }
  public onMessageClick(){
    if (this.showNoti == false) {
      this.showNoti = true;
      this.allClick = true;
    } else {
      this.showNoti = false;
      this.allClick = false;
    }
  }

  // async getZipCode(zip) {
  //   //let zip:string = event.target && event.target.value;
  //   let location: any;
  //   if (zip && zip.length === 5) {
  //     const zipCode = zip;
  //     const response: any = await this.zipcodeDialogService.getUserCity(zip);
  //     location = response.data[0];
  //     if (location.zip === zip) {
  //       // this.isZipAvailable = true;
  //       // this.brForm.patchValue({
  //       //   state: location.state,
  //       //   city: location.city,
  //       //   zip: location.zip,
  //       // });
  //     } else {
  //       // this.isZipAvailable = false;
  //     }
  //   } else {
  //     // this.isZipAvailable = false;
  //   }
  // }

  async getProUser() {
    await this._auth.getProUser();
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.business = op.get(res.proUser, "business");
        }
      });
  }
  charOnly(event: any) {
    let patt = /^[a-zA-Z\s-]*$/; // Allows alphabets and "-(hyphen)"
    let result = patt.test(event.key);
    return result;
  }
  headercommonSearch(event) {
    if (this.searchStr.length > 0 || event.keyCode != 32) {
      this.searchPlh = this.searchStr + " in " + this.pHStyle.phText;
    } else {
      this.searchPlh = "";
    }
    if (event.type === "click" && this.searchStr === "") {
      if (this.searchStr === "" && this.searchStr.length === 0) {
        // this.searchTrendingRecord();
        this.universalSearchTrendingRecord();
      }
    }
    if (event && event.keyCode == 13) {
      this.showTrendingList = false;
      if (this.searchStr !== "") {
        // this.searchData(this.searchStr, "photoicon", "image");
        const item = {
          category: "image",
        };
        this.navigateToResult(item, this.searchStr);
      }
    } else {
      // if (this.searchStr) {
      if (this.searchStr && this.searchStr.length >= 2) {
        let searchString = this.searchStr;
        searchString = searchString.replace(/  +/g, " ");
        this.searchStr = searchString;
        this.showTrendingList = false;
        this.showSearchList = true;
        this.pHStyle.is_display = true;
        this.pHStyle.left =
          this.searchStr.length > 3
            ? this.searchStr.length * 1.42 + 10 + "%"
            : "15.4%";
        // this.modelChanged
        //   .pipe(debounceTime(200), distinctUntilChanged())
        //   .subscribe(() => {
        // this.searchStoryData();
        // this.searchPhotosData();
        // this.searchConversation();
        // this.searchPros();
        // this.searchCategory();
        this.searchUniversal();
        if (this._auth.getToken()) {
          this.searchUsersData();
        }
        // });
      } else {
        this.showTrendingList = false;
        this.pHStyle.is_display = false;
        this.pHStyle.left =
          this.searchStr && this.searchStr.length > 3
            ? this.searchStr.length * 2 + "%"
            : "15.4%";
        // this.searchList.map(function (rec) {
        //   return { result: [] };
        // });
        this.showSearchList = false;
      }
    }
    this.showTrendingList =
      !event.target.value ||
        (event.target.value && event.target.value.length === 0)
        ? true
        : false;
  }

  changed(event: any) {
    this.showTrendingList =
      !event || (event && event.length === 0) ? true : false;
    this.modelChanged.next('');
  }

  setChatWindow(chatUser: any, user: any) {
    if (chatUser && chatUser.length > 0) {
      if (this.currentUser._id == chatUser[0]._id) {
        this.activatedUserChat = chatUser[1];
      } else {
        this.activatedUserChat = chatUser[0];
      }
    } else {
      if (this.currentUser._id == chatUser._id) {
        this.activatedUserChat = chatUser;
      } else {
        this.activatedUserChat = chatUser;
      }
    }
    this.roomID = "";
  }

  // searchPros() {
  //   let searchParams: any = {
  //     searchString: this.searchStr,
  //   };
  //   if (this.globalSearchParams && this.globalSearchParams.zip) {
  //     searchParams.zip = this.globalSearchParams.zip;
  //   }
  //   this.http
  //     .post<any>(`${environment.apiUrl}/user/find-providers`, searchParams)
  //     .subscribe((resp) => {
  //       if (resp.status === "success") {
  //         const index = this.searchList.findIndex((x) => x.key === "prosicon");
  //         this.searchList[index].result = resp.data[0].data;
  //       } else {
  //         const index = this.searchList.findIndex((x) => x.key === "prosicon");
  //         this.searchList[index].result = [];
  //       }
  //     });
  // }

  public searchUniversal() {
    let searchParams: any = {
      searchStr: this.searchStr,
      radius: 50,
      limit: 10,
      page: 1,
    };
    if (this.globalSearchParams && this.globalSearchParams.zip) {
      searchParams.zip = this.globalSearchParams.zip;
    }
    this.http
      .post<any>(`${environment.apiUrl}/user/universal-search`, searchParams)
      .subscribe((resp) => {
        //searchCategory
        if (resp.status === "success" && resp.results.categories.length) {
          const index = this.searchList.findIndex(
            (x) => x.key === "procategory"
          );
          this.searchList[index].result = [
            ...resp.results.categories,
            ...resp.results.conditionsTreated,
            ...resp.results.services,
          ];
        } else {
          const index = this.searchList.findIndex(
            (x) => x.key === "procategory"
          );
          this.searchList[index].result = [];
        }

        //searchConversation
        if (
          resp.results.conversation &&
          resp.results.conversation.posts.length
        ) {
          const topics = [];
          resp.results.conversation.posts.forEach((element) => {
            if (element.topic && element.topic.title && topics.length < 3) {
              topics.push({
                search_key: element.topic.title,
                slug: element.topic.slug,
              });
            }
          });
          const index = this.searchList.findIndex((x) => x.key == "adviceicon");
          this.searchList[index].result = topics;
        } else {
          const index = this.searchList.findIndex((x) => x.key == "adviceicon");
          this.searchList[index].result = [];
        }

        //searchPhotosData
        if (resp.status === "success") {
          this.searchPhotoResult = resp.results.images;
          const index = this.searchList.findIndex((x) => x.key == "photoicon");
          this.searchList[index].result = resp.results.images.photos;
          // const index1 = this.searchList.findIndex((x) => x.key == "recent");
          // this.searchList[index1].result = resp.results.images.recent_search;
        } else {
          const index = this.searchList.findIndex((x) => x.key == "photoicon");
          this.searchList[index].result = [];
          // const index1 = this.searchList.findIndex((x) => x.key == "recent");
          // this.searchList[index1].result = [];
        }

        // help service into service
        //searchHelpData
        if (
          resp.status === "success" &&
          resp.results.help.response_code == 200
        ) {
          const index = this.searchList.findIndex((x) => x.key == "recent");
          this.searchList[index].result = resp.results.help.search_result;
        } else {
          const index = this.searchList.findIndex((x) => x.key == "recent");
          this.searchList[index].result = [];
        }

        //searchStoryData
        if (
          resp.status === "success" &&
          resp.results.magazine.response_code == 200
        ) {
          const index = this.searchList.findIndex((x) => x.key == "bookicon");
          this.searchList[index].result = resp.results.magazine.search_result;
        } else {
          const index = this.searchList.findIndex((x) => x.key == "bookicon");
          this.searchList[index].result = [];
        }

        //searchPros
        if (resp.status === "success" && resp.results.providers.length) {
          const index = this.searchList.findIndex((x) => x.key === "prosicon");
          this.searchList[index].result = resp.results.providers;
        } else {
          const index = this.searchList.findIndex((x) => x.key === "prosicon");
          this.searchList[index].result = [];
        }
        this.checkResultLength();
      });
  }

  // searchCategory() {
  //   this.http
  //     .get<any>(
  //       `${environment.apiUrl}/user/business/category/${this.searchStr}/global`
  //     )
  //     .subscribe(
  //       (resp) => {
  //         if (resp.status === "success") {
  //           const index = this.searchList.findIndex(
  //             (x) => x.key === "procategory"
  //           );
  //           this.searchList[index].result = _.forEach(
  //             resp.data,
  //             (item) => (item.pro_category = item.name)
  //           );
  //         } else {
  //           const index = this.searchList.findIndex(
  //             (x) => x.key === "procategory"
  //           );
  //           this.searchList[index].result = [];
  //         }
  //       },
  //       (err) => {
  //         console.error(err);
  //         const index = this.searchList.findIndex(
  //           (x) => x.key == "procategory"
  //         );
  //         this.searchList[index].result = [];
  //       }
  //     );
  // }

  // searchStoryData() {
  //   this.http
  //     .get<any>(
  //       `${environment.WP_API_URL}?type=search&keywordsearch=` + this.searchStr
  //     )
  //     .subscribe((resp) => {
  //       if (resp.response_code === "200") {
  //         const index = this.searchList.findIndex((x) => x.key == "bookicon");
  //         this.searchList[index].result = resp.search_result;
  //       } else {
  //         const index = this.searchList.findIndex((x) => x.key == "bookicon");
  //         this.searchList[index].result = [];
  //       }
  //     });
  // }

  // searchConversation() {
  //   this._mainService
  //     .searchConversation(this.searchStr)
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((res) => {
  //       if (res && res.posts) {
  //         const topics = [];
  //         res.posts.forEach((element) => {
  //           if (element.topic && element.topic.title && topics.length < 3) {
  //             topics.push({
  //               search_key: element.topic.title,
  //               slug: element.topic.slug,
  //             });
  //           }
  //         });
  //         const index = this.searchList.findIndex((x) => x.key == "adviceicon");
  //         this.searchList[index].result = topics;
  //       }
  //     });
  // }

  // searchPhotosData() {
  //   this.http
  //     .get<any>(
  //       `${environment.apiUrl}/image/api/search?keyword=` + this.searchStr
  //     )
  //     .subscribe((resp) => {
  //       if (resp.status === "success") {
  //         this.searchPhotoResult = resp.entities;
  //         const index = this.searchList.findIndex((x) => x.key == "photoicon");
  //         this.searchList[index].result = resp.entities.photos;
  //         const index1 = this.searchList.findIndex((x) => x.key == "recent");
  //         this.searchList[index1].result = resp.entities.recent_search;
  //         this.checkResultLength();
  //       } else {
  //         const index = this.searchList.findIndex((x) => x.key == "photoicon");
  //         this.searchList[index].result = [];
  //       }
  //     });
  // }

  searchUsersData() {
    this._mainService
      .findUsers({ searchString: this.searchStr, limit: 5 })
      .subscribe((resp) => {
        if (resp.status == "success") {
          this.searchUsersResult = resp.data.docs;
          const index = this.searchList.findIndex((x) => x.key == "usericon");
          if (index >= 0) {
            this.searchList[index].result = resp.data.docs;
          }
        } else {
          const index = this.searchList.findIndex((x) => x.key == "usericon");
          if (index >= 0) {
            this.searchList[index].result = [];
          }
        }
      });
  }

  checkResultLength() {
    let nullResultCount: number = 0;
    let totalRecordCount: number = 0;
    this.searchList.forEach((element) => {
      totalRecordCount++;
      if (element.result && element.result.length === 0) nullResultCount++;
    });
    if (totalRecordCount === nullResultCount) {
      this.showTrendingList = false;
      this.isSearchValueNull = true;
    } else {
      this.isSearchValueNull = false;
    }
  }

  openItemDetails(event, str, key, category, slug, query) {
    this.showTrendingList = false;
    this.showSearchList = false;
    let data = {};
    // data = {
    //   search_str: str,
    //   category: category,
    //   slug: slug === query ? "" : slug,
    //   param: query,
    // };
    switch (category) {
      case "Pros":
        data = {
          search_str: str,
          category: "business",
          slug: slug,
          param: query,
        };
        break;
      case "image":
        data = {
          search_str: str,
          category: "image",
          slug: "",
          param: query,
        };
        break;
      case "category":
        data = {
          search_str: str,
          category: "category",
          slug: "",
          param: query,
        };
        break;
      case "services":
        data = {
          search_str: str,
          category: "services",
          slug: "",
          param: query,
        };
        break;
      case "conditions_treated":
        data = {
          search_str: str,
          category: "conditions_treated",
          slug: "",
          param: query,
        };
        break;
      case "conversation":
        data = {
          search_str: str,
          category: "conversation",
          slug: "",
          param: query,
        };
        break;
      case "magazine":
        data = {
          search_str: str,
          category: "magazine",
          slug: "",
          param: query,
        };
        break;
      default:
        console.error("Not Working!!!");
        break;
    }
    // this._mainService.saveSearchLog(data);
    this._mainService.savePredictiveSearchLog(data);
    this.onClickedOutside(event);

    setTimeout(() => {
      if (key === "photoicon" || category === "image") {
        this.router.navigate(["/image-gallery/", query || slug]);
        this.is_navigated = true;
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "usericon" || category === "Users") {
        this.router.navigate(["/user/", slug]);
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "prosicon" || category === "Pros") {
        this.router.navigate(["/pro/user/", slug], {
          queryParams: { locId: query },
        });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "procategory" || category === "category") {
        let queryParams: any = {
          category: query,
        };
        if (this.globalSearchParams.zip) {
          queryParams.zipcode = this.globalSearchParams.zip;
          queryParams.radius = "50";
        }

        this.router.navigate(["/find-pros/details/"], { queryParams });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "adviceicon" || category === "conversation") {
        // window.location.href = `${environment.DISSCUSSION_LINK}/search?term=${str}&in=titlesposts`;
        if (isPlatformBrowser(this.platformId)) {
          window.location.href = `${environment.DISSCUSSION_LINK}topic/${query || slug
            }`;
        }
      } else {
        // str = str.replace(/ /gi, "+").replace(/&/gi, "%26");
        // window.location.href = `${environment.WP_LINK}?s=${str}`;
        if (isPlatformBrowser(this.platformId)) {
          window.location.href = `${environment.WP_LINK}stories/${query || slug}`;
        }
      }
    }, 200);
  }

  searchData(str: any, key, name = "", type = "") {
    console.log(
      "this function ===>",
      "str =>",
      str,
      ", key =>",
      key,
      ", name =>",
      name,
      ", type =>",
      type
    );
    this.showTrendingList = false;
    if (type === "save") {
      const data = { search_str: str, category: name };
      this._mainService.saveSearchLog(data);
      // this._mainService.savePredictiveSearchLog(data);
    }

    setTimeout(() => {
      if (
        key === "photoicon" ||
        (key === "Photos" && name === "Photos") ||
        key === "Photos"
      ) {
        this.router.navigate(["/photos"], {
          queryParams: { search: str },
        });
        this.is_navigated = true;
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      }
      // else if (key === key) {
      //   this.router.navigate([type], {
      //     queryParams: { search: str, category: name },
      //   });
      //   this.is_navigated = true;
      //   this.showSearchList = false;
      //   this.pHStyle.is_display = false;
      // }

      // if (
      //   key === "photoicon" ||
      //   (key === "Photos" && name === "Photos") ||
      //   key === "Photos"
      // ) {
      //   this.router.navigate(["/photos"], { queryParams: { search: str } });
      //   this.is_navigated = true;
      //   this.showSearchList = false;
      //   this.pHStyle.is_display = false;
      // }
      else if (
        key === "usericon" ||
        (key === "Users" && name === "Users") ||
        key === "Users"
      ) {
        this.router.navigate(["/users"], {
          queryParams: { search: str },
        });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "prosicon") {
        
        
        let query: any = { searchString: str };
        query.zipcode =
          (this.globalSearchParams && this.globalSearchParams.zip)
        query.radius = "50";
        
        this.router.navigate(["/find-pros/details"], {
          queryParams: query,
        });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "procategory") {
        let query: any = { searchString: str };
        if (this.globalSearchParams.zip) {
          query.zipcode = this.globalSearchParams.zip;
        }
        this.router.navigate(["/find-pros/details"], {
          queryParams: query,
        });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (
        key === "adviceicon" ||
        (key === "Conversations" && name === "Conversations")
      ) {
        if (isPlatformBrowser(this.platformId)) {
          window.location.href = `${environment.DISSCUSSION_LINK}/search?term=${str}&in=titlesposts`;
        }
      } else {
        str = str.replace(/ /gi, "+").replace(/&/gi, "%26");
        if (isPlatformBrowser(this.platformId)) {
          window.location.href = `${environment.WP_LINK}?s=${str}`;
        }
      }
    }, 500);
  }

  // searchTrendingRecord() {
  //   this._mainService
  //     .searchTrendingRecord()
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((res) => {
  //       if (res && res.entities.trending_search) {
  //         let categories = [];
  //         this.showTrendingList = true;
  //         this.trendingList = op
  //           .get(res, "entities.trending_search", [])
  //           .reduce((ac: any, o: any) => {
  //             if (o.category === "Users") {
  //               return ac;
  //             }
  //             if (categories.indexOf(o.category) > -1) {
  //               ac[categories.indexOf(o.category)].searches.push({
  //                 text: o.search_key,
  //                 slug: o.slug,
  //                 param: o.param,
  //               });
  //             } else {
  //               let item = {
  //                 category: o.category,
  //                 searches: [
  //                   { text: o.search_key, slug: o.slug, param: o.param },
  //                 ],
  //                 icon: "photoicon",
  //                 name: o.category,
  //               };
  //               item.icon = op.get(
  //                 this.searchList.find((d) => d.category === o.category),
  //                 "icon"
  //               );
  //               item.name = op.get(
  //                 this.searchList.find((d) => d.category === o.category),
  //                 "name"
  //               );
  //               categories.push(o.category);
  //               ac.push(item);
  //             }
  //             return ac;
  //           }, []);
  //         // this.trendingList = op.get(res, 'entities.trending_search', []).map((o: any) => {
  //         //   o.icon = op.get(this.searchList.find((d) => d.name === o.category), 'icon');
  //         //   return o;
  //         // });
  //       }
  //     });
  // }

  universalSearchTrendingRecord() {
    this._mainService
      .universalSearchTrendingRecord()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.data) {
          let categories = [];
          this.showTrendingList = true;
          const allCategories = op.get(res, "data", []);
          this.trendingList = [];
          this.universalTrendingList.forEach((cat) => {
            const el = allCategories.find((c) => c.category === cat.category);
            if (cat.category === "category") {
              const categoryArr = ["conditions_treated", "services"];
              categoryArr.forEach((str) => {
                const category = allCategories.find((c) => c.category === str);
                if (category && category.searches && category.searches.length) {
                  el.searches = [...el.searches, ...category.searches];
                }
              });
            }
            this.trendingList.push({
              ...el,
              icon: cat.icon,
              name: cat.name,
              key: cat.key,
            });
          });
          // this.trendingList = op.get(res, "data", []).map((item) => {
          //   const cat = this.universalTrendingList.find(
          //     (el) => el.category === item.category
          //   );
          //   if (cat) {
          //     return { ...item, icon: cat.icon, name: cat.name };
          //   }
          //   return item;
          // });
        }
      });
  }

  showActive(item) {
    this.hoverContent = item.key;
    this.is_navigated = false;
    this.pHStyle.phText = item.name;
    if (this.searchStr.length > 0) {
      this.searchPlh = this.searchStr + " in " + this.pHStyle.phText;
    } else {
      this.searchPlh = "";
    }
  }

  onClickedOutside(event) {
    this.showTrendingList = false;
    this.pHStyle.is_display = false;
    // this.pHStyle.left =
    //   this.searchStr.length > 3 ? this.searchStr.length * 2 + "%" : "15.4%";
    this.searchList.map(function (rec) {
      return { result: [] };
    });
    this.showSearchList = false;
    this.showMenu = true;
    this.isSearchValueNull = false;
  }

  openMobileMenu() {
    this.isOpenMenu = !this.isOpenMenu;
    this._mainService.isMobileMenuOpen.emit({ mobileMenu: this.isOpenMenu });
  }

  storyCategory() {
    if (isPlatformBrowser(this.platformId)) {
      this._mainService
        .getStoryCategory()
        .pipe(takeUntil(this.destroy$))
        .subscribe((res) => {
          this.categories = res;
        });
    }
  }

  async getNodeBBSlug() {
    try {
      await this._mainService.getNodeBBSlug(this.currentUser.email, true).then((resp:any) => {
        this.user_id = resp.data.uuid;
      });
    } catch (e) {
      console.error("HeaderComponent -> getNodeBBSlug :: ", e);
    }
  }

  getMsgCount() {
    this._mainService
      .getMessageCount(this.currentUser.email)
      .subscribe((res) => {
        if (res && res.result) {
          this.unreadMsgCount = res.result.unreadMsgCount;
          if (this.unreadMsgCount > 99) {
            this.biggerNum = "99+";
          }
        }
      });
  }

  getNotificationCount() {
    this._mainService
      .getNotificationCount(this.currentUser.email)
      .subscribe((res) => {
        if (res && res.result) {
          this.unreadNoteCount = res.result.unreadNotifCount;
          if (this.unreadNoteCount > 99) {
            this.biggerNum = "99+";
          }
        }
      });
  }
  ///For preventing WhiteSpace in text field.
  preventWhiteSpace(event: any) {
    if (event.target.selectionStart === 0 && event.code === "Space") {
      event.preventDefault();
    }
  }
  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
  hideMenu() {
    this.showMenu = false;
    this.showTrendingList = true;
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        document.getElementById("searchResult").focus();
        document.getElementById("searchResult").click();
      });
    }
  }
  closeOverlay(event) {
    if (event.target.className == "background-tint show") {
      this.showMenu = true;
      this.showTrendingList = false;
      this.searchStr = "";
      // this.toggledropdown();
    }
  }

  // async getZipCode(zip) {
  //   //let zip:string = event.target && event.target.value;
  //   let location: any;
  //   if (zip && zip.length === 5) {
  //     this.zipCode = zip;
  //     const response: any = await this.configurationService.getUserCity(zip);
  //     location = response.data[0];
  //     if (location.zip === zip) {
  //       this.isZipAvailable = true;
  //       this.brForm.patchValue({
  //         state: location.state,
  //         city: location.city,
  //         zip: location.zip,
  //       });
  //     } else {
  //       this.isZipAvailable = false;
  //     }
  //   } else {
  //     this.isZipAvailable = false;
  //   }
  // }

  zipcode() {
    this.zipcodeService.confirm("DDD", "Hello Test");
  }

  updateHeaderMessageList(roomId, msg: string) {
    this.notificationList.forEach((item: any, i) => {
      if (item.roomId == roomId && this.notificationList[i].chats.length > 0) {
        this.notificationList[i].chats[
          this.notificationList[i].chats.length - 1
        ].message = msg;
      }
    });
  }

  getUnreadCount() {
    let totalUnreadMessage = 0;
    if (!this.currentUser || !this.currentUser._id) return;
    // changes for message counter by nishant on 23/09/2022.EWO-2758.
    this.messageService.getChatUserList(this.currentUser._id).subscribe((data: any) => {
      this.dataLists = data
    })
    this._mainService
      .getUsersNotificationList(this.currentUser._id, this.pageNo,this.perPage)
      .subscribe((data: any) => {
        this.unreadMessageList = data;
        this.unreadMessageList.data = this.unreadMessageList.data.sort(
          (b, a) =>
            new Date(a.sentTime).getTime() - new Date(b.sentTime).getTime()
        );
        const totalNotification = this.unreadNotificationCount ? this.unreadNotificationCount : 0 ;
        this.socketService.unreadCount.next(totalNotification + data.totalCount);
      });
  }

  getUserNotifications(toggle?) {
    if (!this.currentUser || !this.currentUser._id) return;
    this._mainService.getUsersNotifications().subscribe((response: any) => {
      const unreadNotificationCount: any = response.data;
      // only unread notification count by nishant on 4/11/2022.EWO-2758-NK
      this.prevNotificaition = response.unreadCount ? response.unreadCount : 0;
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('notification',this.prevNotificaition);
      }
      const messageCount = this.unreadMessageList.totalCount ? this.unreadMessageList.totalCount : 0;
      const totalCount = messageCount + this.prevNotificaition;
      this.dataLists = totalCount;
      if(toggle){
        this.socketService.unreadCount.next(this.unreadNotificationCount);
      } else {
        this.unreadNotificationCount = this.prevNotificaition;
        this.socketService.unreadCount.next(totalCount);
        this.unreadNotificationList = response;
        this.unreadNotificationList.data = this.unreadNotificationList.data.sort(
          (b, a) => new Date(a.time).getTime() - new Date(b.time).getTime()
        );
      }
        this.notificationCount = true;
      this.unreadNotificationList.data.forEach((nId: any) => {
        if (!this.nIds.includes(nId.nid)) {
          this.nIds.push(nId.nid);
        }
      });
    }),
      (err) => {
        this.notificationCount = true;
      };
  }

  public unreadNotification() {
    const data = {
      nids: this.nIds,
      uid: this.user_id,
    };
    if(!this.isClickNotification && this.nIds.length || this.unreadNotificationList.unreadCount > 0){
      this._mainService.readNotification(data).subscribe((res: any) => {
        const totalNotification = this.socketService.unreadCount.getValue() - this.unreadNotificationList.unreadCount;
        this.socketService.unreadCount.next(totalNotification);
        this.unreadNotificationList.unreadCount = 0;
        this.unreadNotificationCount = 0;
        this.isClickNotification = true;
      });
    }
  }

  getConnectedUserId(data) {
    let userIds = data.map((e) => e.user._id);
    this.messageService
      .getChatUserStatus({ userIds })
      .subscribe((item: any) => {
        for (let e of this.unreadMessageList.data) {
          for (let el of item.data) {
            if (el.userId == e.user._id) {
              e.user.onLine = el.isOnline ? true : false;
            }
          }
        }
      });
  }

  connected() {
    this.socketService.listen("userconnected").subscribe((data: any) => {
      for (let e of this.unreadMessageList.data) {
        if (e.user._id == data.userId) {
          e.user.onLine = true;
          e.user.socketId = data.socketId;
          break;
        }
      }
    });
  }
  disconnected() {
    this.socketService.OfflineStatus()
    this.socketService.listen("userdisconnect").subscribe((data: any) => {
      // this.dataList.data.forEach((e, i) => {
      //   if (e.user._id == data.userId) {

      //     this.dataList.data[i].user.onLine = false;
      //   }
      // })
      for (let e of this.unreadMessageList.data) {
        if (e.user.socketId == data) {
          e.user.onLine = false;
          break;
        }
      }
    });
  }

  getDataFromSocket() {
    this.socketService.listen('receiveNewMessage').pipe(takeUntil(this.destroy$)).subscribe((data: any) => {
      if(!data.activeUser){
        this.increaserCount(data);
      } else {
        this.storeNotification = 0;
      }
      // this.unreadMessageList.data.map((res:any)=>{
      //   if(res.user._id === data.senderId){
      //     res.unreadCount += data.activeUser ? 0 : 1;
      //     res.message= data.message;
      //     res.sentTime = data.sentTime;
      //   }
      //   return res;
      // });
    })
  }

  public unreadeMessage(user:any){
    if(user.unreadCount > 0){
      const users = {
        roomId: user.roomId,
        userIds:[user.user._id,this.currentUser._id]
      }
      this._mainService.putUsersNotificationList(users)
        .subscribe((res: any) => {
          this.socketService.unreadID.next(user);
          this.unreadMessageList.data.map((res:any)=>{
            if(res.user._id === user.senderId){
              res.unreadCount = 0;
            }
            return res;
          });
        })
    }
      // console.log('user :>> ', user);
      // let payload;
      // if (actionType === "read") {
      //   payload = {
      //     unreadMessage: read ? false : true,
      //     messageId: user._id,
      //   };
      // } else {
      //   payload = {
      //     isAllRead: false,
      //   };
      // }
      // this._mainService.readMessage(payload).subscribe((res: any) => {
      //   console.log('res :>> ', res);
      //   this.socketService.unreadID.next(user);
      //   this.unreadMessageList.data.map((unread: any) => {
      //     if (unread._id === user._id) {
      //       unread.isUnread = read ? false : true;
      //     }
      //     return unread;
      //   });
      // });
  }

  public increaserCount(data:any){
    // let totalUnreadMessage:number = this.unreadNumber;
    if(this.currentUser._id === data.receiverId){
      // totalUnreadMessage += 1;
      this.unreadNotificationCount = this.unreadNotificationCount ? this.unreadNotificationCount : 0;
      this.storeNotification = data.notificationCount;
      if(this.showNoti){
        this.socketService.unreadCount.next(this.storeNotification + this.unreadNotificationCount);
        this.storeNotification = 0;
      }
      // this.socketService.unreadCount.next(totalCount);
      // this.unreadMessageList.totalCount = totalUnreadMessage;
    }
  }

  getFistMessageSocket() {
    this.socketService.listen('getFirstMessage').subscribe((data: any) => {
      if (this.currentUser._id == data.receiverId) {
        const totalCount = this.unreadNotificationCount + data.notificationCount;
        this.socketService.unreadCount.next(totalCount);
      }
    }), (err) => console.log(err)

  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }
}
