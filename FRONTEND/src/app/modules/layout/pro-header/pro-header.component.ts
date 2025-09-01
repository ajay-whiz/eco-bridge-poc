import { SocketService } from './../../../pages/ewo/user-profile/message/socket.service';
import { MessageService } from './../../../pages/ewo/user-profile/message/message.service';
import { ZipcodeDialogService } from './../../../modal/change-zipcode/change-zipcode-dailog.service';
import {HttpClient} from '@angular/common/http';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild, HostListener, ElementRef } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {NgxSpinnerService} from 'ngx-spinner';
import {Subject} from 'rxjs';
import {takeUntil} from 'rxjs/operators';
import * as _ from 'lodash';
import * as op from 'object-path';
import { isPlatformBrowser } from "@angular/common";
import { environment } from '../../../../environments/environment';
import { AppState } from '../../../app.state';
import { MainService } from '../../../_services/main.service';
import { AuthService } from '../../../_services/auth/auth.service';
import { PRO_USER_ROLES } from '../../../constant';
import { UntypedFormGroup } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ZipcodeService } from '../../../modal/change-zipcode/change-zipcode.service';
@Component({
  selector: "app-pro-header",
  templateUrl: "./pro-header.component.html",
  styleUrls: ["./pro-header.component.scss"],
  standalone:false
})
export class ProHeaderComponent implements OnInit, OnDestroy {
  @ViewChild("hiddenLabel") hiddenLabel;
  notificationCount: boolean = false;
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

  public currentUser: any;
  public allClick:boolean = false;
  public WP_LINK = `${environment.WP_LINK}`;
  public disscussion_link = `${environment.DISSCUSSION_LINK}`;
  public preUrl: any;
  public searchStr: any = "";
  public showSearchList = false;
  public showTrendingList = false;
  public serverURL: any = environment.apiUrl;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}`;
  public notfication_link = `${environment.notificationURL}`;
  public searchPlh: any = "";
  public trendingList = [];
  public globalsearchList: any;
  public prevNotificaition:any;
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
      category: "photos",
      words: "(images with mini stories)",
    },
    {
      icon: "bookicon",
      key: "bookicon",
      name: "Magazine",
      category: "stories",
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
  public searchResult: any = [];
  public searchPhotoResult: any = [];
  public searchUsersResult: any = [];
  public pHStyle = {
    left: "15.4%",
    color: "rgb(204, 204, 204)",
    is_display: false,
    phText: "Stories",
  };

  // public searchList = [
  //   {'icon': 'helpicon', 'key': 'recent', 'name': 'Searches', 'result': []},
  //   {'icon': 'photoicon', 'key': 'photoicon', 'name': 'Photos', 'result': []},
  //   {'icon': 'bookicon', 'key': 'bookicon', 'name': 'Stories', 'result': []},
  //   {'icon': 'prosicon', 'key': 'prosicon', 'name': 'Pros', 'result': []},
  //   {'icon': 'adviceicon', 'key': 'adviceicon', 'name': 'Conversations', 'result': []},
  //   {'icon': 'usericon', 'key': 'usericon', 'name': 'Users', 'result': []},
  //   {'icon': 'helpicon', 'key': 'helpicon', 'name': 'Help', 'result': []}];
  public isOpenMenu = false;
  public showDropDown = false;
  public showMoDropDwon = false;
  public manageUrl: String;
  public mediabooksUrl: string;
  public communityUrl: string;
  public reviewsUrl: string;
  public chatUrl: string;
  public profileUrl: string;
  public unreadMsgCount: any;
  public destroy$: any = new Subject<any>();
  public proUserRoles: any = PRO_USER_ROLES;
  public business: any;
  public hoverContent = "photoicon";
  public showStories = false;
  public showNoti = true;
  public showMoNoti = false;
  public categories: any;
  public biggerNum: any = '99+';
  public unreadNoteCount: any;
  public is_navigated: any;
  public showMenu = true;
  public showDropDownclick = false;
  public globalSearchParams: any = {};
  public isSearchValueNull: boolean = false;
  public globalsearchForm: UntypedFormGroup;
  public loader: boolean = false;
  public unreadCount = 0;
  public unreadMessageList: any = {};
  public notificationList = [];
  public NotificationsDropdown = false;
  public notificationUrl = environment.notificationURL;
  sessionUserLocation: any;
  public unreadNotificationCount:any = 0;
  public dataLists: any;
  public unreadNotificationList: any = {};
  public nIds: any = [];
  public user_id:any;
  public lastPing?: Date = null;
  public isClickNotification:boolean = false;
  public unreadMessageCount:any = 0;
  public storeNotification:any;
  public isScroll:boolean = false;
  @ViewChild('scrollMesage') scrollMesage:ElementRef;
  public pageNo:number = 1;
  public perPage:number = 10;
  constructor(
    @Inject(PLATFORM_ID) private platformId,
    private store: Store<AppState>,
    private http: HttpClient,
    public router: Router,
    private route: ActivatedRoute,
    private _mainService: MainService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    public zipcodeDialogService: ZipcodeDialogService,
    private socketService: SocketService,
    public sanitizer: DomSanitizer,
    private _auth: AuthService,
    public zipcodeService: ZipcodeService
  ) {
    // this._auth.checkCookiesIsExpired();
    this.zipcodeDialogService.sessionUserLocation
    .pipe(takeUntil(this.destroy$))
    .subscribe((res:any) => {
      if(res && res.zip){
        this.sessionUserLocation = res;
      }
    }, err => console.error("sessionUserLocation Error ==>",err));
  }

  ngOnInit() {
    this.loginData();
    this.getProUser();
    this.startTimer();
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
      document.body.addEventListener(
        "click",
        () =>
          (this.showDropDown =
            this.showTrendingList =
            this.showSearchList =
              false)
      );
    }
    this.socketService.unreadCount.subscribe((count:any)=>{
      this.unreadMessageCount = count;
    });
  }
  // set idle time for notification by nishant on 11/7/2022.EWO-2900
  startTimer() {
    if(this.currentUser || this.currentUser?._id){
      setInterval(() => this.getUserNotifications(), 60000*5);
    }else{
      return
    }
  }

  async logout() {
    try {
      this.spinner.show();
      const rememberMe: any = this.sessionUserLocation && this.sessionUserLocation.remember;
      if (!rememberMe) {
          const data:any = {
            location: {
              city: null,
              state: null,
              zip: null,
              remember: false
            }
          }
          localStorage.removeItem("searchZipcode");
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
          //   // this.zipcodeDialogService.removeRemembarMe(locationData).catch(err => console.error("header removeRemembarMe ==>",err))
          // }
      await this.zipcodeDialogService.removeRemembarMe().then(async ()=>{
      }).catch(err => console.error("header removeRemembarMe ==>",err));
      }
      // socket disconnect changes by nishant on 10/11/2022.EWO-2608.
      this.socketService.OfflineStatus()

      // unregister user open MB changes by nishant on 21/10/2022.EWO-1751.
      localStorage.removeItem('user')
      localStorage.clear()
      await this._auth.logout();
      this.spinner.hide();
      this.router.navigate(["/signin"]);
    } catch (e) {
      console.error("HeaderComponent -> Logout ::: ", e);
    }
    this.showDropDown = false;
    this.socketService.closeSocket()
  }

  async loginData() {
    this.store.select("loginUser").subscribe((res) => {
      this.currentUser =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      this.business = op.get(res, "data.business");
      if (this.currentUser) {
        this.currentUser.name = `${this.currentUser.first_name} ${this.currentUser.last_name}`;
        this.getNodeBBSlug();
        this.showMoDropDwon = false;
        this.disscussion_link =
          `${environment.DISSCUSSION_LINK}` + "?ewologin=true";
        this.manageUrl = `${environment.DISSCUSSION_LINK}user/${this.currentUser.username}/topics`;
        this.reviewsUrl = `${this.currentUser.username}/review`;
        this.profileUrl = `user/${this.currentUser.username}`;
        this.mediabooksUrl = `${this.currentUser.username}/mediabooks`;
        // this.communityUrl = `${environment.DISSCUSSION_LINK}user/${this.currentUser.username}/activity`
        this.communityUrl = `${environment.DISSCUSSION_LINK}notifications`
        this.chatUrl = `${environment.chatURL}/${this.currentUser.username}/chats`;
        this.preUrl = `${environment.chatURL}/${this.currentUser.username}/settings`;
        if(!this.sessionUserLocation || !this.sessionUserLocation.zip) {
          this.zipcodeDialogService.getRemembarMe()
        }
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
  }

  ngAfterViewInit(): void {
    // this.getUnreadCount();
    // this.getUserNotifications();
  }

  // notification change by nishant on 29/09/2022.EWO_2758-NK
  getUserNotifications(toggle?) {
    if (!this.currentUser || !this.currentUser._id) return
      this._mainService
      .getUsersNotifications()
      .subscribe((response: any) => {
        const unreadNotificationCount: any = response.data;
        this.prevNotificaition =  response.unreadCount ? response.unreadCount : 0;
        const messageCount = this.unreadMessageList.totalCount ? this.unreadMessageList.totalCount : 0;
        const totalCount = messageCount + this.prevNotificaition;
        localStorage.setItem('notification',this.unreadNotificationCount);
        this.dataLists = totalCount;
        if(toggle){
          this.socketService.unreadCount.next(this.unreadNotificationCount);
        } else {
          this.unreadNotificationCount = this.prevNotificaition;
          this.socketService.unreadCount.next(totalCount);
          this.unreadNotificationList = response;
        }
        this.notificationCount = true
        this.unreadNotificationList.data = this.unreadNotificationList.data.sort(
          (b, a) =>
          new Date(a.time).getTime() - new Date(b.time).getTime()
          );
          this.unreadNotificationList.data.forEach((nId: any) => {
            if (!this.nIds.includes(nId.nid)) {
              this.nIds.push(nId.nid);
            }
          });
        }), err=> {
          this.notificationCount = false
      };
  }


  async getUniversalSearchParams() {
    const zipcode =
      localStorage.getItem("searchZipcode") ||
      this.currentUser?.zip ||
      this.business?.locations[0]?.location.zip;
    if (this.currentUser) {
      this.zipcodeDialogService.getUserCity(zipcode).then((response: any) => {
        if (localStorage.getItem("searchZipcode")) {
          const data = {
            city: response.data[0].city,
            zip: response.data[0].zip,
            state: response.data[0].st,
          };
          this.sessionUserLocation = data;
        } else {
          this.globalSearchParams = {
            city: response.data[0].city,
            zip: response.data[0].zip,
            st: response.data[0].st,
          };
        }
        localStorage.setItem(
          "userLocation",
          JSON.stringify(this.globalSearchParams)
        );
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
      //     // st:this.currentUser.st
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
            this.unreadMessageList = data;
            this.storeNotification = 0;
            // this.socketService.unreadCount.next(data.totalCount);
            this.getUserNotifications(true);
          });
      });
    } else {
      const totalNotification = this.unreadNotificationCount + this.storeNotification;
      this.socketService.unreadCount.next(totalNotification);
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
      const queryParams = !user.message.includes(user.mediabook) ? user.user._id : '';
      this.router.navigate([router]);
      this.socketService.chatRoomChange.next({user:user,notification:true});
      this.onMessageClick();
    // }
  }

  public scrolled() {
    const pagination = this.unreadMessageList.pagination[0];
    if (pagination.totalPage > Number(pagination.currentPage)) {
      if (
        this.scrollMesage.nativeElement.offsetHeight +
          this.scrollMesage.nativeElement.scrollTop >=
        this.scrollMesage.nativeElement.scrollHeight
      ) {
        this.pageNo += 1;
        this.unreadMessages(this.pageNo, this.perPage);
      }
    }
  }

  getUnreadCount() {
    if (!this.currentUser || !this.currentUser._id) return;
    // changes for message counter by nishant on 23/09/2022.EWO-2758.
    this.messageService.getChatUserList(this.currentUser._id).subscribe((data: any) => {
      this.dataLists = data
    })
    this._mainService
      .getUsersNotificationList(this.currentUser._id, this.pageNo, this.perPage)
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

  headercommonSearch(event) {
    if (this.searchStr.length > 0 || event.keyCode != 32) {
      this.searchPlh = this.searchStr + " in " + this.pHStyle.phText;
    } else {
      this.searchPlh = "";
    }
    if (event.type === "click" && this.searchStr === "") {
      if (this.searchStr === "") {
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
      if (this.searchStr && this.searchStr.length >= 3) {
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
        // this.searchStoryData();
        // this.searchPhotosData();
        // this.searchConversation();
        // this.searchPros();
        this.searchUniversal();
        if (this._auth.getToken()) {
          this.searchUsersData();
        }
      } else {
        this.showTrendingList = false;
        this.pHStyle.is_display = false;
        this.pHStyle.left =
          this.searchStr && this.searchStr.length > 3
            ? this.searchStr.length * 2 + "%"
            : "15.4%";
        this.searchList.map(function (rec) {
          return { result: [] };
        });
        this.showSearchList = false;
      }
    }
  }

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

  checkResultLength() {
    let nullResultCount: number = 0;
    let totalRecordCount: number = 0;
    this.searchList.forEach((element) => {
      totalRecordCount++;
      if (element.result && element.result.length === 0) nullResultCount++;
    });
    if (totalRecordCount === nullResultCount) {
      this.isSearchValueNull = true;
    } else {
      this.isSearchValueNull = false;
    }
  }

  navigateToResult(item: any, searchText: string) {
    if (this.searchStr !== "") {
      switch (item.category) {
        case "image":
          this.router.navigate(["/"]);
          break;
        case "magazine":
          window.location.href = this.WP_STORIES_LINK; //this page is not made in Angular
          break;
        case "conversations":
          window.location.href = this.disscussion_link; //this page is not made in Angular
          break;
        case "pros":
          this.router.navigate(["/find-pros"]);
          break;
        case "searches":
          window.location.href = this.WP_LINK + "help"; //this page is not made in Angular
          break;
        default:
          console.error("Error!!");
          break;
      }
      // this.searchData(searchText, item.key, item.name, item.category);
    }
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
          this.searchList[index].result = resp.data.docs;
        } else {
          const index = this.searchList.findIndex((x) => x.key == "usericon");
          this.searchList[index].result = [];
        }
      });
  }

  openItemDetails(event, str, key, category, slug, query) {
    this.showTrendingList = false;
    this.showSearchList = false;

    let is_userLogin: any = this.loginData();

    //Remove auth from search dropdown
    // console.log("users", is_userLogin);
    // if (!is_userLogin) {
    //   event.preventDefault();
    //   console.log(event);
    //   this.showMenu = true;
    //   this.signUpDialogService.openModal(true);
    //   console.log("user login", is_userLogin);
    // } else {
    // const data = {
    //   search_str: str,
    //   category: category,
    //   slug: slug === query ? "" : slug,
    //   param: query,
    // };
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
          slug: '',
          param: query,
        };
        break;
      case "magazine":
        data = {
          search_str: str,
          category: "magazine",
          slug: '',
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
      // if (key === "photoicon" || category === "Photos") {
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
        // } else if (key === "adviceicon" || category === "Conversations") {
      } else if (key === "adviceicon" || category === "conversation") {
        // window.location.href = `${environment.DISSCUSSION_LINK}/search?term=${str}&in=titlesposts`;
        window.location.href = `${environment.DISSCUSSION_LINK}topic/${
          query || slug
        }`;
      } else {
        // str = str.replace(/ /gi, "+").replace(/&/gi, "%26");
        // window.location.href = `${environment.WP_LINK}?s=${str}`;
        window.location.href = `${environment.WP_LINK}stories/${query || slug}`;
      }
    }, 200);
    //}
  }

  searchData(str: any, key, name = "", type = "") {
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
        this.router.navigate(["/photos"], { queryParams: { search: str } });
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
      else if (
        key === "usericon" ||
        (key === "Users" && name === "Users") ||
        key === "Users"
      ) {
        this.router.navigate(["/users"], { queryParams: { search: str } });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "prosicon") {
        let query: any = { searchString: str };
        if (this.globalSearchParams.zip) {
          query.zip = this.globalSearchParams.zip;
        }
         
        query.radius = "50";
        
        this.router.navigate(["/find-pros/details/"], {
          queryParams: query,
        });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      }

      // else if (key === "prosicon") {
      //   this.router.navigate(["/pros-search"], {
      //     queryParams: { search: this.searchStr },
      //   });
      //   this.showSearchList = false;
      //   this.pHStyle.is_display = false;
      // }
      else if (
        key === "adviceicon" ||
        (key === "Conversations" && name === "Conversations")
      ) {
        window.location.href = `${environment.DISSCUSSION_LINK}/search?term=${str}&in=titlesposts`;
      } else {
        str = str.replace(/ /gi, "+").replace(/&/gi, "%26");
        window.location.href = `${environment.WP_LINK}?s=${str}`;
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
  //         const trendingList = op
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
                el.searches = [...el.searches, ...category.searches];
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
    this.pHStyle.left =
      this.searchStr.length > 3 ? this.searchStr.length * 2 + "%" : "15.4%";
    this.searchList.map(function (rec) {
      return { result: [] };
    });
    this.showSearchList = false;
    this.showMenu = true;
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
      });;
    } catch (e) {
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
    setTimeout(() => {
      document.getElementById("searchResult").focus();
      document.getElementById("searchResult").click();
    });
  }
  closeOverlay(event) {
    if (event.target.className == "background-tint show") {
      this.showMenu = true;
      this.showTrendingList = false;
      this.searchStr = "";
      // this.toggledropdown();
    }
  }
  /** New NAV global Search bar */
  zipcode() {
    this.zipcodeService.confirm("DDD", "Hello Test");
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

  getDataFromSocket() {
    this.socketService.listen('receiveNewMessage').pipe(takeUntil(this.destroy$)).subscribe((data: any) => {
      if(!data.activeUser){
        this.increaserCount(data);
      }  else {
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
        });
    }
    // console.log('user :>> ', user);
    //   let payload;
    //   if (actionType === "read") {
    //     payload = {
    //       unreadMessage: read ? false : true,
    //       messageId: user._id,
    //     };
    //   } else {
    //     payload = {
    //       isAllRead: false,
    //     };
    //   }
    //   this._mainService.readMessage(payload).subscribe((res: any) => {
    //     console.log('res :>> ', res);
    //     this.socketService.unreadID.next(user);
    //     this.unreadMessageList.data.map((unread: any) => {
    //       if (unread._id === user._id) {
    //         unread.isUnread = read ? false : true;
    //       }
    //       return unread;
    //     });
    //   });
  }
  public increaserCount(data:any){
    if(this.currentUser._id === data.receiverId){
      this.unreadNotificationCount = this.unreadNotificationCount ? this.unreadNotificationCount : 0;
      this.storeNotification = data.notificationCount;
      if(this.showNoti){
        this.socketService.unreadCount.next(this.storeNotification + this.unreadNotificationCount);
        this.storeNotification = 0;
      }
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
}
