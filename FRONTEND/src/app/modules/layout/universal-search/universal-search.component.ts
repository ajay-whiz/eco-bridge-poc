import { SignUpDialogService } from './../../../modal/sign-up-popup/sign-up-dialog.service';
import { AlertDialogService } from './../../../modal/alert/alert-dialog.service';
import { ConfigurationService } from './../../../_services/configuration/configuration.service';
import { SocketService } from './../../../pages/ewo/user-profile/message/socket.service';
import { ZipcodeDialogService } from "./../../../modal/change-zipcode/change-zipcode-dailog.service";
import { AuthService } from "../../../_services/auth/auth.service";
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from "@angular/forms";
import { takeUntil } from "rxjs/operators";
import { BehaviorSubject, Subject } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { MainService } from "./../../../_services/main.service";
import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { AppState } from "../../../app.state";
import { Store } from "@ngrx/store";
import * as op from "object-path";
import * as _ from "lodash";
import { ProUserService } from '../../../_services/pro-user/pro-user.service';
import { CustomFilterService } from '../../shared/services/custom-filter.service';
import { SpaceValidator } from '../../../constant';

@Component({
  selector: "app-universal-search",
  standalone:false,
  templateUrl:"./universal-search.component.html",
  styleUrls: ["./universal-search.component.scss"],
})
export class UniversalSearchComponent implements OnInit {
  @ViewChild("hiddenLabel", { static: true }) hiddenLabel;
  @ViewChild("universalSearch", { static: true }) universalSearch: any;
  searchText = new Subject<any>();
  public $searchText = this.searchText.asObservable();
  public cancel$: any = new Subject<any>();
  public showSearchList = false;
  public showTrendingList = false;
  public showMenu = true;
  public isSearchValueNull: boolean = false;
  public destroy$: any = new Subject<any>();
  public pHStyle = {
    left: "15.4%",
    color: "rgb(204, 204, 204)",
    is_display: false,
    phText: "Stories",
  };
  public searchStr: any = "";
  public searchPlh: any = "";
  public searchUsersResult: any = [];
  public WP_LINK = `${environment.WP_LINK}`;
  public disscussion_link = `${environment.DISSCUSSION_LINK}`;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}`;
  public searchPhotoResult: any = [];
  public globalSearchParams: any = {};
  public currentUser: any;
  public is_navigated: any;
  public business: any;
  public trendingList = [];
  public isTrendingSearch = true;
  public searchList = [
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
      icon: "fa fa-comments-o-img",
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
      icon: "fa fa-group",
      key: "procategory",
      name: "Provider categories",
      category: "category",
      result: [],
    },
    {
      icon: "fa-regular fa-circle-question",
      key: "recent",
      name: "Help Topics",
      category: "services",
      result: [],
    },
    {
      icon: "fa fa-heartbeat",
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
  ];
  public findProssearchList = [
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
      icon: "fa fa-comments-o-img",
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
      icon: "fa fa-group",
      key: "procategory",
      name: "Provider categories",
      category: "category",
      result: [],
    },
    {
      icon: "fa-regular fa-handshake",
      key: "recent",
      name: "Services",
      category: "services",
      result: [],
    },
    {
      icon: "fa fa-heartbeat",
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
  ];
  public universalTrendingList = [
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
      icon: "fa fa-comments-o-img",
      name: "Conversations",
      key: "adviceicon",
      category: "conversation",
    },
    {
      icon: "fa fa-group",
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
    //   icon: "fa-regular fa-handshake",
    //   name: "Services",
    //   // name: "Local Providers",
    //   category: "services",
    // },
    {
      icon: "fa-regular fa-circle-question",
      key: "recent",
      name: "Help Topics",
      category: "services",
    },
    {
      icon: "fa fa-heartbeat",
      key: "conditions_treated",
      name: "Conditions treated",
      category: "conditions_treated",
    }
  ];
  public findProsTrendingList = [
    {
      icon: "fa fa-group",
      name: "Provider categories",
      key: "procategory",
      category: "category",
    },
    // {
    //   icon: "fa fa-briefcase",
    //   name: "Local Providers",
    //   key:'',
    //   category: "business",
    // },
    {
      icon: "fa-regular fa-handshake",
      key: "recent",
      name: "Services",
      category: "services",
    },
    {
      icon: "fa fa-heartbeat",
      key: "conditions_treated",
      name: "Conditions treated",
      category: "conditions_treated",
    }
  ];
  public trendingSearchArr = [
    "Experiences",
    "Magazine",
    "Conversations"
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
      icon: "fa fa-comments-o-img",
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
      icon: "fa-regular fa-circle-question",
      key: "recent",
      name: "Help Topics",
      category: "services",
      words: "(tips and tricks to maximize your experience)",
    },
  ];
  public isOpenMenu = false;
  public showDropDown = false;
  public showMoDropDwon = false;
  public manageUrl: String;
  public mediabooksUrl: string;
  public chatUrl: string;
  public profileUrl: string;
  public preUrl: any;
  public unreadMsgCount: any;
  public hoverContent = "photoicon";
  public showStories = false;
  public showNoti = true;
  public showMoNoti = false;
  public categories: any;
  public biggerNum: any;
  public unreadNoteCount: any;
  public showDropDownclick = false;
  public globalsearchForm: UntypedFormGroup;
  public loader: boolean = false;
  public unreadCount = 0;
  public unreadMessageList: any = {};
  public notificationList = [];
  public NotificationsDropdown = false;
  public notificationUrl = environment.notificationURL;
  sessionUserLocation: any;
  public currentZip: any;
  public getChangeLocation: any
  public predictiveSearchList = new BehaviorSubject<any>({});
  public predictiveSearchListFind = new BehaviorSubject<any>({});
  public universalPage: Boolean = false;
  public isProvider: boolean = false;
  public isUniversal: boolean = false;
  public searchForm: UntypedFormGroup;
  //find pros
  public searchStrFind: any = "";
  public userLocation: string = "";
  public isLocationChange: boolean = false;
  public isEmptyStr: boolean = false;
  public findProSearchList: any;
  public searchListCodes = {
    category: { icon: "fa fa-group", name: "Pro Categories" },
    business: { icon: "fa-briefcase", name: "Providers" },
    solution: { icon: "fa-exclamation-circle", name: "Conditions treated" },
    service: { icon: "fa-regular fa-handshake", name: "Services" },
    image: { icon: "fa-photo", name: "Pro Experiences (images)" },
  };
  public findProtrendingList: any = [];
  public showFindProTrendingList: boolean = false;
  public showFindProsSearchList: boolean = false;
  public zipcode: any;
  public currentUserLocation: any;
  public proAllData: any[] = [];
  public proAllDataService: any[] = [];
  public proAllDataCategory: any[] = [];
  public servicesListCount: number = 0;
  public proCategoryListCount: number = 0;
  public isFindProSearchList: boolean = false;
  public isNoResultContent: boolean = false;
  public isNoResultProvider: boolean = false;
  private page:number = 1;
  private perPage:number = 10;
  public proCount: number = 0;
  public contentCount: number = 0;

  constructor(
    private store: Store<AppState>,
    private _mainService: MainService,
    public router: Router,
    private http: HttpClient,
    private _auth: AuthService,
    public zipcodeDialogService: ZipcodeDialogService,
    private socketService: SocketService,
    private proUserService: ProUserService,
    private customFilterService: CustomFilterService,
    public configurationService: ConfigurationService,
    private alertDialog: AlertDialogService,
    public signUpDialogService: SignUpDialogService,
    private formBuilder: UntypedFormBuilder,
  ) { }

  ngOnInit() {
    this.createSearchForm();
    this.getProAllData();
    this.Userzipcode();
    this.zipcodeDialogService.currentUserData.subscribe(
      async (res: any) => {
        if (res && res.business) {
          this.currentZip = op.get(res, "business.locations.0.location.zip");
          // res.business.locations[0].location.zip;
        } else {
          this.currentZip = op.get(res, "user.zip");
        }
        await this.currentZip;
      },
      (err) => console.error("ZIPCODE", err)
    );
    this.zipcodeDialogService.sessionUserLocation.subscribe((res: any) => {
      this.currentUserLocation = res;
      this.getChangeLocation = res;
    }, err => console.error("Universal sessionUserLocation ==>", err))

    this.$searchText.subscribe((res) => {
      this.cancel$.next();
      this.cancel$.complete();
      setTimeout(() => {
        this.cancel$ = new Subject();
        this.headercommonSearch(res, 'searchEvent')
      }, 50);
    })
  }

  outsideClickedDoc: boolean = false
  @HostListener("document:click", ["$event.target"])
  public onClick(target) {
    const clickedInside =
      this.hiddenLabel && this.hiddenLabel.nativeElement
        ? this.hiddenLabel.nativeElement.contains(target)
        : null;
    this.NotificationsDropdown = true;
    // this.searchStr = "";
    // this.searchStrFind = "";
    if (!clickedInside) {
      // this.searchStr = "";
      this.showNoti = true;
      this.showDropDown = false;
      this.showTrendingList = false;
      // close uni.search dropdown when click outside by nishant on 6/09/2022
      this.showSearchList = false;
      // this.proTrendingSearch();
      // this.searchStrFind = "";
      document.body.classList.remove('add-tint-class')
    }

    // const id = document.getElementById("find-button").click();
    // console.warn("ID",id)
    // if(clickedInside){
    //   this.searchForm.get('search.name.name').setValue('');
    // }
    // else {
    //   this.NotificationsDropdown = true;
    //   this.showTrendingList = false;
    // }
  }

  public provider(name) {
    console.log('called', 'provider')
    // if (!this.currentUser) {
    //   // this.router.navigateByUrl('/signin');
    //   this.signUpDialogService.openModal(true);
    //   this.trendingList = [];
    //   return
    // }
    if (name === 'provider') {
      this.isProvider = true;
      this.isUniversal = true;
      // this.showTrendingList = true;
      if (this.searchStr.length) {
        this.showFindProsSearchList = true;
        this.searchForm.get('search.name.name').setValue(this.searchStr);
        this.proSearch(this.searchStr);
      }
      if (this.isProvider && !this.searchStr.length) {
        document.body.classList.add('add-tint-class')
        this.proTrendingSearch();
      }
      this.isNoResultContent = false;
    } else if (name === 'content') {
      this.isProvider = false;
      this.isUniversal = false;
      // this.showTrendingList = true;
      this.showFindProsSearchList = false;
      // this.searchForm.get('search.name.name').setValue('');
      if (!this.isProvider && !this.searchStr.length) {
        this.universalSearchTrendingRecord();
        this.isNoResultProvider = false;
      }
      if (!this.isProvider && this.searchStr.length && !this.isSearchValueNull) {
        this.isNoResultContent = true;
        this.isSearchValueNull = true;
        this.checkResultLength();
      }
      this.isNoResultProvider = false;
    }
    else {
      this.isProvider = false;
      this.isUniversal = true;
    }
    // this.searchStr = '';
    // this.searchStrFind = '';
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
        this.mediabooksUrl = `${this.currentUser.username}/mediabooks`;
        this.profileUrl = `user/${this.currentUser.username}`;
        this.chatUrl = `${environment.chatURL}/${this.currentUser.username}/chats`;
        this.preUrl = `${environment.chatURL}/${this.currentUser.username}/settings`;
      }
    });
    await this.getProUser();
    await this.getUniversalSearchParams();
    // this.getUnreadCount();
    return this.currentUser;
  }

  async getNodeBBSlug() {
    try {
      await this._mainService.getNodeBBSlug(this.currentUser.email, true);
    } catch (e) {
      console.error("HeaderComponent -> getNodeBBSlug :: ", e);
    }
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

  async getUniversalSearchParams() {
    // const zipcode =
    //   localStorage.getItem("searchZipcode") ||
    //   this.currentUser.zip ||
    //   this.business.locations[0].location.zip;
    const zipcode =
      this.getChangeLocation.zip ||
      this.currentUser?.zip ||
      this.business?.locations[0].location.zip;
    if (this.currentUser) {
      this.zipcodeDialogService
        .getUserCity(zipcode)
        .then((response: any) => {
          // if (localStorage.getItem("searchZipcode")) {
          if (this.getChangeLocation.zip) {
            const data = {
              searchCity: response.data[0].city,
              searchZipcode: response.data[0].zip,
              searchState: response.data[0].st,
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
        })
        .catch((err) => console.error(err));
    }
  }

  public getUnreadCount() {
    let totalUnreadMessage = 0;
    if (!this.currentUser || !this.currentUser._id) return;
    this._mainService
      .getUsersNotificationList(this.currentUser._id,this.page,this.perPage)
      .subscribe((data: any) => {
        data.data.map((res:any)=>{
          totalUnreadMessage += res.unreadCount;
        })
        this.unreadMessageList.totalCount = totalUnreadMessage;
        this.unreadCount = totalUnreadMessage;
        console.log("nexting in it");

        // this.socketService.unreadCount.next(this.unreadCount);
        this.unreadMessageList = data;
        this.unreadMessageList.data = this.unreadMessageList.data.sort(
          (b, a) =>
            new Date(a.sentTime).getTime() - new Date(b.sentTime).getTime()
        );
      });
  }

  public onClickedOutside(event) {
    this.showTrendingList = false;
    this.pHStyle.is_display = false;
    this.searchList.map(function (rec) {
      return { result: [] };
    });
    this.showSearchList = false;
    this.showMenu = true;
    this.isSearchValueNull = false;
  }

  public charOnly(event: any) {
    let patt = /^[a-zA-Z\s-]*$/; // Allows alphabets and "-(hyphen)"
    let result = patt.test(event.key);
    return result;
  }

  headercommonSrch: any

  public headercommonSearch(event, searchType?) {
    this.headercommonSrch = event
    this.isTrendingSearch = false;
    console.log('abid search');
    if (this.isProvider && this.searchStr.length === 0) {
      this.proTrendingSearch();
    }
    if (this.isProvider && this.searchStr.length !== 0) {
      this.showFindProsSearchList = true;
      this.proSearch(this.searchStr);
    }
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
        if (!this.isSearchValueNull) {
          // this.searchData(this.searchStr, "photoicon", "image",'search');
          const item = {
            category: "image",
          };
          this.navigateToResult(item, this.searchStr);
        } else {
          if (this.router.url) {
            this.searchStr = "";
            this.isSearchValueNull = false;
            this.showSearchList = false;
            this.universalSearch.nativeElement.blur();
            this.router.navigate([this.router.url]);
          }
        }
      }
    } else {
      // if (this.searchStr && this.searchStr.length >= 2) {
      if (this.searchStr && this.searchStr.length) {
        const searchSplit = this.searchStr.split(" ").filter((str) => str);
        const lastStr = this.searchStr.split(" ");
        if (
          (this.searchStr[this.searchStr.length - 1] === " " &&
            this.searchStr[this.searchStr.length - 2] === " ") ||
          searchSplit[searchSplit.length - 1] === lastStr[lastStr.length - 1]
        ) {
          this.searchStr = this.searchStr.replace(/\s+/g, " ").trim();
        }
        if (this.searchStr.length > 0) {
          this.showTrendingList = false;
          this.showSearchList = true;
          this.pHStyle.is_display = true;
          this.pHStyle.left =
            this.searchStr.length > 3
              ? this.searchStr.length * 1.42 + 10 + "%"
              : "15.4%";
          this.searchUniversal();
          if (this._auth.getToken()) {
            this.searchUsersData();
          }
        }
      } else {
        this.showTrendingList = false;
        this.pHStyle.is_display = false;
        this.pHStyle.left =
          this.searchStr && this.searchStr.length > 3
            ? this.searchStr.length * 2 + "%"
            : "15.4%";
        this.showSearchList = false;
      }
    }
    this.showTrendingList = searchType == 'searchEvent' ? false :
    (event.target.value && event.target.value.length === 0) ? true : false;
  }

  public universalSearchTrendingRecord() {
    if(this.trendingList.length > 0){
      document.body.classList.add('add-tint-class')
    }
    this._mainService
      .universalSearchTrendingRecord()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.showTrendingList = true;
        if (res && res.data) {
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
            if(this.trendingList.length > 0){
              document.body.classList.add('add-tint-class')
            }
            this.trendingList.push({
              ...el,
              icon: cat.icon,
              name: cat.name,
              key: cat.key,
            });
          });
        }
      });
  }

  public navigateToResult(item: any, searchText: string) {
    // if (this.searchStr !== "") {
    //   switch (item.category) {
    //     case "image":
    //       this.router.navigate(["/"]);
    //       break;
    //     case "magazine":
    //       window.location.href = this.WP_STORIES_LINK; //this page is not made in Angular
    //       break;
    //     case "conversation":
    //       window.location.href = this.disscussion_link; //this page is not made in Angular
    //       break;
    //     case "pros":
    //       this.router.navigate(["/find-pros"]);
    //       break;
    //     case "services":
    //       window.location.href = this.WP_LINK + "help"; //this page is not made in Angular
    //       break;
    //     default:
    //       console.error("Error!!");
    //       break;
    //   }
    // }
  }
  searchTint:any
  signupModelOpen = false;

  public searchUniversal() {
    // const zipcode = localStorage.getItem("searchZipcode") || this.currentZip;
    const zipcode = this.getChangeLocation.zip || this.currentZip;
    let searchParams: any = {
      searchStr: this.searchStr,
      zip: zipcode,
      radius: 50,
      limit: 10,
      page: 1,
    };
    if (this.globalSearchParams && this.globalSearchParams.zip) {
      searchParams.zip = this.globalSearchParams.zip;
    }
    if (this.searchStr.length > 0) {
      this.http
        .post<any>(`${environment.apiUrl}/user/universal-search`, searchParams)
        .pipe(takeUntil(this.cancel$))
        .subscribe((resp) => {
          // if(!this.currentUser) {
          //   this.searchStr = '';
          //   this.searchStrFind = '';
          //   if(!this.signupModelOpen){
          //     this.signupModelOpen = true;
          //     this.signUpDialogService.openModal(true);
          //     this.signUpDialogService.closeModel().subscribe((res: any) => {
          //       this.signupModelOpen = false;
          //     })
          //   }
          //   return;
          // }
          this.searchTint = resp;
          // uni.search tint issue resolve by nishant on 14/11/2022.EWO-2953
          if(this.isSearchValueNull == false && this.isNoResultProvider == true){
            document.body.classList.add('add-tint-class')
          }
          // else{
          //   document.body.classList.remove('add-tint-class')
          // }

          this.predictiveSearchList.next(resp.results)
          // //searchCategory
          // if (resp.status === "success" && (resp.results.categories.length || resp.results.conditionsTreated || resp.results.services || resp.results.subcategories) ) {
          //   const index = this.searchList.findIndex(
          //     (x) => x.key === "procategory"
          //   );
          //   this.searchList[index].result = [
          //     ...resp.results.categories,
          //     ...resp.results.conditionsTreated,
          //     ...resp.results.services,
          //     ...resp.results.subcategories
          //   ];
          // } else {
          //   const index = this.searchList.findIndex(
          //     (x) => x.key === "procategory"
          //   );
          //   this.searchList[index].result = [];
          // }

          //searchPhotosData
          if (resp.status === "success") {
            this.searchPhotoResult = resp.results.images;
            const index = this.searchList.findIndex(
              (x) => x.key == "photoicon"
            );
            this.searchList[index].result = resp.results.images.photos;
          } else {
            const index = this.searchList.findIndex(
              (x) => x.key == "photoicon"
            );
            this.searchList[index].result = [];
          }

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

          // searchConversation
          if (
            resp.results.conversation &&
            resp.results.conversation.posts.length
          ) {
            const topics = [];
            resp.results.conversation.posts.forEach((element) => {
              if (element.topic && element.topic.title) {
                topics.push({
                  search_key: element.topic.title,
                  slug: element.topic.slug,
                });
              }
            });
            const index = this.searchList.findIndex(
              (x) => x.key == "adviceicon"
            );
            this.searchList[index].result = topics;
          } else {
            const index = this.searchList.findIndex(
              (x) => x.key == "adviceicon"
            );
            this.searchList[index].result = [];
          }

          // //searchPros
          // if (resp.status === "success" && resp.results.providers.length) {
          //   const index = this.searchList.findIndex(
          //     (x) => x.key === "prosicon"
          //   );
          //   this.searchList[index].result = resp.results.providers;
          // } else {
          //   const index = this.searchList.findIndex(
          //     (x) => x.key === "prosicon"
          //   );
          //   this.searchList[index].result = [];
          // }
          this.checkResultLength();
          this.provider(this.isProvider ? 'provider' : 'content');
          // this.contentCount = 0;
          // for(let i = 0; i<this.searchList.length; i++){
          //   console.log()
          //   const resultLength = this.searchList[i].result.length > 5 ? 5 : this.searchList[i].result.length;
          //   this.contentCount = this.contentCount + resultLength;
          // }
          // this.searchTint.results.contentCount = this.contentCount;
        });

        if(this.searchList.length){
          document.body.classList.add('add-tint-class')
        }
    }else{
      document.body.classList.remove('add-tint-class')
    }
  }

  public checkResultLength() {
    let nullResultCount: number = 0;
    let totalRecordCount: number = 0;
    this.searchList.forEach((element) => {
      totalRecordCount++;
      if (element.result && element.result.length === 0) nullResultCount++;
    });
    if ((totalRecordCount === nullResultCount) && !this.isProvider) {
      this.showTrendingList = false;
      this.isSearchValueNull = true;
      this.isFindProSearchList = false;
      this.isNoResultContent = true;
    } else {
      this.isSearchValueNull = false;
      this.isFindProSearchList = true;
      this.isNoResultContent = false;
    }
  }

  public searchUsersData() {
    this._mainService
      .findUsers({ searchString: this.searchStr, limit: 5 })
      .pipe(takeUntil(this.cancel$))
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

  public searchData(
    str: any,
    key,
    name = "",
    type: "trending" | "search",
    category?
  ) {
    this.showTrendingList = false;
    setTimeout(() => {
      document.body.classList.remove('add-tint-class')
      this.showDropDown = false
     }, 200);
    setTimeout(async () => {
      // key = "xp-search"
      console.log('--------------------------------'+key)
      if ((key === "Photos" && name === "Photos") ||
        key === "Photos"
      ) {
        this.router.navigate(["/photos"], {
          queryParams: { search: str },
        });
        this.is_navigated = true;
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "photoicon" ) {
        this.router.navigate(["/xp-search"], {
          queryParams: { search: str },
        });
        this.is_navigated = true;
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (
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
        const zipcode = this.getChangeLocation.zip || this.currentZip;
        let query: any = { searchString: str };
        query.zipcode =
          (this.globalSearchParams && this.globalSearchParams.zip) || zipcode;
        query.radius = "50";
        
        this.router.navigate(["/find-pros/details/"], {
          queryParams: query,
        });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "procategory") {
        // const zipcode =
        //   localStorage.getItem("searchZipcode") || this.currentZip;
        const zipcode = this.getChangeLocation.zip || this.currentZip;
        let query: any = { searchString: str };
        query.zipcode =
          (this.globalSearchParams && this.globalSearchParams.zip) || zipcode;
        query.radius = "50";
        if (type === "trending") {
          const categoryList = _.cloneDeep(category.searches);
          const catList = categoryList.map((el) => ({
            category: el.text,
            category_id: el.param,
          }));
          //for industrycategory using API
          const resp: any = await this.proUserService.getCategoryList(catList[0].category);
          query.industryCategory = resp[0].industry;
          this.customFilterService.categoryMapList = catList as any[];
          delete query.searchString
          // query.searchString = catList[0].category;
          query.category = catList && catList[0] && catList[0].category_id;
          this.router.navigate(["/find-pros/details/"], { queryParams: query });
        } else if (!_.isEmpty(query) && query.searchString) {
          this.proUserService.getCategoryList(query.searchString).then((res: any[]) => {
            this.customFilterService.categoryMapList = res;
            query.category = res && res[0] && res[0].category_id;
            //for industrycategory using API
            query.industryCategory = res && res[0] && res[0].industry;
            if (res.length === 1) delete query.searchString
            this.router.navigate(["/find-pros/details/"], { queryParams: query });
          }).catch(err => console.error('Error :: getCategoryList ==>', err));
        }
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (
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

  public openItemDetails(event, str, key, category, slug, query, subCategory, searchResult) {
    setTimeout(() => {
      document.body.classList.remove('add-tint-class')
     }, 200);
    // if(searchResult.category_id){
    //   query = searchResult.category_id
    // } else{
    //   query = query;
    // }
    this.showTrendingList = false;
    this.showSearchList = false;
    if (category === 'category') {
      this.predictiveSearchList.subscribe((res: any) => {
        if(res){
          document.body.classList.add('add-tint-class')
        }else{
          document.body.classList.remove('add-tint-class')
        }
        if (res.conditionsTreated) {
          res.conditionsTreated.map((ele: any) => {
            if (str === ele.name) {
              category = 'conditions_treated';
              query = searchResult._id;
            }
          },
            err => console.error("conditionsTreated", err));
        }
        if (res.services) {
          res.services.map((ele: any) => {
            if (str === ele.name) {
              category = 'services';
              query = searchResult._id;
            }
          },
            err => console.error("services", err));
        }
        if (res.subcategories) {
          res.subcategories.map((ele: any) => {
            if (str === ele.name) {
              category = 'subcategory';
              query = searchResult._id;
            }
          },
            err => console.error("subcategory", err));
        }
      });
    }
    let data = {};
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
      case "subcategory":
        data = {
          search_str: str,
          category: "subcategory",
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

    setTimeout(async () => {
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
        const zipcode =
          localStorage.getItem("searchZipcode") || this.currentZip;
        if (searchResult.industry) {
          queryParams.industryCategory = searchResult.industry;
        } else {
          queryParams.industryCategory = searchResult.business.industry.name
        }
        queryParams.zipcode =
          (this.globalSearchParams && this.globalSearchParams.zip) || zipcode;
        queryParams.radius = "50";
        this.router.navigate(["/find-pros/details/"], { queryParams });
        this.showSearchList = false;
        this.pHStyle.is_display = false;
      } else if (key === "adviceicon" || category === "conversation") {
        window.location.href = `${environment.DISSCUSSION_LINK}topic/${query || slug
          }`;
      } else {
        window.location.href = `${environment.WP_LINK}stories/${query || slug}`;
      }
    }, 200);
  }

  // FIND PROS SEARCH BAR START

  openItemDetailsFindPros(event, str, category, slug, query, searchResult) {
    setTimeout(() => {
      document.body.classList.remove('add-tint-class')
     }, 200);
    if (!this.currentUser) {
      // this.router.navigateByUrl('/signin')
      this.signUpDialogService.openModal(true);
    } else {
      localStorage.setItem('showCategoryMaps', 'true');
      localStorage.setItem('universalSearchValue', JSON.stringify({}));
      this.showTrendingList = false;
      // if(category === 'category'){
      this.predictiveSearchListFind.subscribe((res: any) => {
        if (res.subcategories) {
          res.subcategories.map((ele: any) => {
            if (str === ele.name) {
              category = 'subcategory';
            }
          },
            err => console.error("subcategory", err));
        }
        res.forEach((element: any) => {
          if (element.category === 'subcategory') {
            element.searches.map((ele: any) => {
              if (str === ele.text) {
                category = 'subcategory';
              }
            },
              err => console.error("subcategory", err));
          }
        });
      });
      // }
      const checkCategory = category == 'category' ? ((searchResult && searchResult.category_id) ? 'subcategory' : 'category') : category;
      let data = {
        search_str: str,
        category: checkCategory,
        slug: slug,
        param: query,
      };
      this.proUserService.saveProSearchLog(data);

      setTimeout(() => {
        const formData: any = this.searchForm.getRawValue();
        if (category === "Pro Experiences (images)") {
          this.router.navigate(["/image-gallery/" + slug]);
        } else if (category === "category") {
          if (this.searchForm.controls['search'].status == "VALID") {
            const qp: any = {};
            qp.zipcode =
              this.currentUserLocation.zip ||
              this.globalSearchParams.zip ||
              op.get(formData, "search.zipcode");
            qp.category =
              query || slug || op.get(formData, "search.category._id");

            //make it same as magazine and conversation EWO-3955
            console.log(!(this.searchStr == ''),1230)
            if(!(this.searchStr == '') && searchResult.category){
              qp.subcategory = searchResult._id;
              if (searchResult.name){
                qp.searchString = str;
              }
              if (searchResult.name){
                qp.subcategory_name = searchResult.name;
              }
              if(searchResult.category_id){
                qp.category = searchResult.category_id;
              }
            }
            if (searchResult.industry) {
              qp.industryCategory = searchResult.industry.name || searchResult.industry;
            }
            // else{
            //   qp.industryCategory = searchResult.business.industry.name
            // }
            qp.radius = "50";
            // const queryParams: any = _.pickBy(qp, _.identity);
            if (qp.zipcode != "") {
              const queryParams: any = _.pickBy(qp, _.identity);
              if (!_.isEmpty(queryParams)) {
                // queryParams.category = slug;
                this.router.navigate(["/find-pros/details/"], { queryParams });
              }
            }
          } else {
            this.alertDialog.alert(
              "Please enter a valid 5-digit zipcode to get started.",
              "",
              "320px",
              "Zipcode  required"
            );
          }
        } else if (category === "services") {
          const qp: any = {};
          qp.zipcode =
            this.currentUserLocation.zip ||
            this.globalSearchParams.zip ||
            op.get(formData, "search.zipcode");
          // Used main category id to fill breadcrumb in search listing
          qp.category = (searchResult && searchResult.business && searchResult.business.category._id) || (searchResult && searchResult.category_id) || query || slug || op.get(formData, "search.category._id");
          if (searchResult.industry) {
            qp.industryCategory = searchResult.industry.name || searchResult.industry;
          } else {
            qp.industryCategory = searchResult.business.industry.name
          }
          qp.searchString = str;
          qp.radius = "50";
          // service add by nishant on 2/09/2022
          // subcategory add in category map by nishant on 7/09/2022.EWO-1984
          qp.service = query;
          if (searchResult.subcategory) {
            qp.subcategory = searchResult.subcategory_id
            qp.subcategory_name = searchResult.subcategory
          } else if (searchResult.category) {
            qp.category = searchResult.category_id
            qp.category_name = searchResult.category
          } else if (searchResult.business.subcategory) {
            qp.subcategory = searchResult.business.subcategory._id
            qp.subcategory_name = searchResult.business.subcategory.name
          } else if (searchResult.business.category) {
            qp.category = searchResult.business.category._id
            qp.category_name = searchResult.business.category.name
          }
          // qp.category = undefined;
          const queryParams: any = _.pickBy(qp, _.identity);
          if (qp.zipcode != "") {
            const queryParams: any = _.pickBy(qp, _.identity);
            if (!_.isEmpty(queryParams)) {
              this.router.navigate(["/find-pros/details/"], { queryParams });
            }
          }
        } else if (category === "conditions_treated") {
          const qp: any = {};
          qp.zipcode =
            this.currentUserLocation.zip ||
            this.globalSearchParams.zip ||
            op.get(formData, "search.zipcode");
          // Used main category id to fill breadcrumb in search listing
          qp.category = (searchResult && searchResult.business && searchResult.business.category._id) || (searchResult && searchResult.category_id) || query || slug || op.get(formData, "search.category._id");
          if (searchResult.industry) {
            qp.industryCategory = searchResult.industry.name || searchResult.industry;
          } else {
            qp.industryCategory = searchResult.business.industry.name
          }
          qp.searchString = str;
          qp.radius = "50";
          // condition_treated add by nishant on 2/09/2022
          // subcategory add in category map by nishant on 7/09/2022.EWO-1984
          qp.conditions_treated = query;
          if (searchResult.subcategory) {
            qp.subcategory = searchResult.subcategory_id
            qp.subcategory_name = searchResult.subcategory
          } else if (searchResult.category) {
            qp.category = searchResult.category_id
            qp.category_name = searchResult.category
          } else if (searchResult.business.subcategory) {
            qp.subcategory = searchResult.business.subcategory._id
            qp.subcategory_name = searchResult.business.subcategory.name
          } else if (searchResult.business.category) {
            qp.category = searchResult.business.category._id
            qp.category_name = searchResult.business.category.name
          }
          // qp.category = undefined;
          const queryParams: any = _.pickBy(qp, _.identity);
          if (qp.zipcode != "") {
            const queryParams: any = _.pickBy(qp, _.identity);
            if (!_.isEmpty(queryParams)) {
              this.router.navigate(["/find-pros/details/"], { queryParams });
            }
          }
        } else if (category === "subcategory") {
          const qp: any = {};
          qp.zipcode =
            this.currentUserLocation.zip ||
            this.globalSearchParams.zip ||
            op.get(formData, "search.zipcode");
          // Used main category id to fill breadcrumb in search listing
          qp.category = (searchResult && searchResult.business && searchResult.business.category._id) || (searchResult && searchResult.category_id) || query || slug || op.get(formData, "search.category._id");
          if (searchResult.industry) {
            qp.industryCategory = searchResult.industry.name || searchResult.industry;
          } else {
            qp.industryCategory = searchResult.business.industry.name
          }
          qp.searchString = str;
          // subcategory add by nishant on 2/09/2022
          qp.subcategory_name = searchResult.name ? searchResult.name : searchResult.text;
          qp.subcategory = searchResult._id ? searchResult._id : searchResult.param;
          qp.radius = "50";
          const queryParams: any = _.pickBy(qp, _.identity);
          if (qp.zipcode != "") {
            const queryParams: any = _.pickBy(qp, _.identity);
            if (!_.isEmpty(queryParams)) {
              this.router.navigate(["/find-pros/details/"], { queryParams });
            }
          }
        } else
          this.router.navigate(["/pro/user/" + slug], {
            queryParams: { locId: query },
          });
        this.showSearchList = false;
      }, 200);
    }
  }

  commonSearch(event) {
    const formData: any = this.searchForm.getRawValue();
    this.searchStrFind = op.get(formData, "search.name.name");
    let searchStr = this.searchStrFind;
    let searchString = searchStr;
    searchString = searchString.replace(/  +/g, " ");
    searchStr = this.searchStrFind = searchString;
    if (searchStr === "") {
      this.proTrendingSearch();
    }
    if (event && event.keyCode == 13 && searchStr !== "") {
      this.showFindProTrendingList = true;
      this.isUniversal = true
      this.isProvider = true
      this.goToFindProDetails(event);
    }
    if (searchStr === "" && event && event.keyCode == 13) {
      //press enter without search string then navigate to first item in dropdown
      this.showFindProTrendingList = true;
      let firstTrending = this.findProtrendingList[0].searches[0];
      this.openItemDetailsFindPros(
        event,
        firstTrending.text,
        this.trendingList[0].category,
        firstTrending.slug,
        firstTrending.param,
        firstTrending
      );
    } else {
      if (searchStr && searchStr.length >= 3 && event.key !== "Enter") {
        let zipcode = op.get(formData, "search.zipcode");
        this.proSearch(searchStr);
        this.showFindProTrendingList = false;
        this.showFindProsSearchList = true;
        this.isFindProSearchList = true;
      } else {
        this.showFindProTrendingList = false;
        this.showFindProsSearchList = false;
        this.isFindProSearchList = false;
      }
    }
  }

  async proSearch(searchStr: string) {
    const zipcode = this.getChangeLocation.zip || this.currentZip;
    let searchParams: any = {
      searchStr: searchStr,
      zip: zipcode,
      radius: 50,
      limit: 10,
      page: 1,
    };
    if (this.globalSearchParams && this.globalSearchParams.zip) {
      searchParams.zip = this.globalSearchParams.zip;
    }
    if (searchStr.length) {
      // this.http
        // .post<any>(`${environment.apiUrl}/user/universal-search`, searchParams).subscribe((resp: any) => {
          // this.predictiveSearchListFind.next(resp.results);
          //searchCategory
          if (this.searchTint.status === "success" && (this.searchTint.results.categories.length || this.searchTint.results.conditionsTreated || this.searchTint.results.services || this.searchTint.results.subcategories)) {
            const index = this.findProssearchList.findIndex(
              (x) => x.key === "procategory"
            );
            this.findProssearchList[index].result = [
              ...this.searchTint.results.categories,
              ...this.searchTint.results.subcategories
            ];
          } else {
            const index = this.searchList.findIndex(
              (x) => x.key === "procategory"
            );
            this.findProssearchList[index].result = [];
          }

          //serviceData
          if (
            this.searchTint.status === "success" &&
            this.searchTint.results.services.length
          ) {
            const index = this.findProssearchList.findIndex((x) => x.key == "recent");
            this.findProssearchList[index].result = this.searchTint.results.services;
          } else {
            const index = this.findProssearchList.findIndex((x) => x.key == "recent");
            this.findProssearchList[index].result = [];
          }

          //conditionData
          if (
            this.searchTint.status === "success" &&
            this.searchTint.results.conditionsTreated.length
          ) {
            const index = this.findProssearchList.findIndex((x) => x.key == "conditions_treated");
            this.findProssearchList[index].result = this.searchTint.results.conditionsTreated;
          } else {
            const index = this.findProssearchList.findIndex((x) => x.key == "conditions_treated");
            this.findProssearchList[index].result = [];
          }

          //searchPros
          if (this.searchTint.status === "success" && this.searchTint.results.providers.length) {
            const index = this.findProssearchList.findIndex(
              (x) => x.key === "prosicon"
            );
            this.findProssearchList[index].result = this.searchTint.results.providers;
          } else {
            const index = this.findProssearchList.findIndex(
              (x) => x.key === "prosicon"
            );
            this.findProssearchList[index].result = [];
          }
          this.checkResultLengthFindPros()
        // }
        // );

        // if(this.findProssearchList.length > 0){
        //   this.proCount = 0;
        //  for(let i = 0; i<this.findProssearchList.length; i++){
        //   const resultLength = this.findProssearchList[i].result.length > 5 ? 5 : this.findProssearchList[i].result.length;
        //   this.proCount = this.proCount + resultLength;
        // }
        // console.log(this.proCount);
        // this.searchTint.results.proCount = this.proCount;
        // }
    }
    // this.findProSearchList = await this.proUserService.prosSearch(searchStr, zipcode);
    // this.findProSearchList = this.findProSearchList.sort((a, b) => a.seq - b.seq);
    this.showFindProTrendingList = false;
    this.showFindProsSearchList = true;
    this.isFindProSearchList = true;
  }

  public checkResultLengthFindPros() {
    let nullResultCount: number = 0;
    let totalRecordCount: number = 0;
    this.findProssearchList.forEach((element) => {
      totalRecordCount++;
      if (element.result && element.result.length === 0) nullResultCount++;
    });
    if ((totalRecordCount === nullResultCount) && this.isProvider) {
      // this.showTrendingList = false;
      // this.isFindProSearchList = false;
      this.isNoResultProvider = true;
    } else {

      // this.isFindProSearchList = true;
      this.isNoResultProvider = false;
    }
    this.isSearchValueNull = false;
  }

  preventWhiteSpace(event: any) {
    const formData: any = this.searchForm.getRawValue();
    this.searchStrFind = op.get(formData, "search.name.name");
    let searchString = this.searchStrFind;
    searchString = searchString.replace(/ +(?= )/g, "");
    this.searchStrFind = searchString;
    if (event.target.selectionStart === 0 && event.code === "Space") {
      event.preventDefault();
    }
  }

  async numericOnly(event: any) {
    const formData: any = this.searchForm.getRawValue();
    const typoZipcode = op.get(formData, "search.zipcode");
    if (typoZipcode.length == 5) {
      const response: any = await this.configurationService.getUserCity(
        typoZipcode
      );
      const data = response.data[0];
      this.userLocation = `${data.city}, ${data.st}`;
    }

    let patt = /^([0-9])$/;
    let result = patt.test(event.key);
    return result;
  }

  async getCityName(event: any) {
    const formData: any = this.searchForm.getRawValue();
    const typoZipcode = op.get(formData, "search.zipcode");
    if (typoZipcode.length == 5) {
      const response: any = await this.configurationService.getUserCity(
        typoZipcode
      );
      const data = response.data[0];
      if (data) {
        this.userLocation = `${data.city}, ${data.st}`;
        this.isLocationChange = true
      } else {
        this.alertDialog.alert(
          "Please enter a valid 5-digit zipcode.",
          "",
          "320px",
          "Invalid Zipcode"
        );
      }
      return this.userLocation;
    }
  }


  goToFindProDetails(event, key?) {
    setTimeout(() => {
      document.body.classList.remove('add-tint-class')
      this.showDropDown = false
     }, 200);
    this.isEmptyStr = this.searchForm.value.search.name.name.length ? false : true;
    let is_userLogin = this.loginData();
    if (!is_userLogin) {
      this.signUpDialogService.openModal(true);
    } else {
      const formData: any = this.searchForm.getRawValue();
      // if (this.searchForm.controls.search.status != "INVALID") {
       
     
        
      if (op.get(formData, "search.name.name") !== '') {
        localStorage.setItem('showCategoryMaps', 'true');
        const qp: any = {};
        qp.zipcode = this.currentUserLocation.zip || this.globalSearchParams.zip || op.get(formData, "search.zipcode");
        qp.category = op.get(formData, "search.category._id");
        qp.searchString = op.get(formData, "search.name.name");
        qp.radius = '50';
        if (qp.zipcode != "") {
          let queryParams: any = _.pickBy(qp, _.identity);
          if (!_.isEmpty(queryParams) && qp.searchString) {
            this.proUserService.getCategoryList(qp.searchString).then((res: any[]) => {
              queryParams.category = res && res[0] && res[0].category_id;
              queryParams.industryCategory = res && res[0] && res[0].industry;
              // Enable view all button in universal search dropdown by nishant on 31/10/2022.EWO-2774.
              // queryParams.view_all = key == 'procategory' ? 'procategory' : 'view_all'
              console.log('tassu');
              console.log(key);
              switch (key) {
                case 'procategory':
                  queryParams.view_all = 'procategory';
                  const resultItem2 = this.findProssearchList.find((item: any) => item.key === 'procategory');
                  queryParams.category=resultItem2.result.length > 4 ? (resultItem2.result[4].category_id?resultItem2.result[4].category_id:resultItem2.result[4]._id) : null;
                  if(resultItem2.result.length > 4){
                    if(resultItem2.result[4].category_id!="" && resultItem2.result[4].category_id!=undefined){
                      console.log('into search');
                      console.log(resultItem2.result[4].category_id);
                      queryParams.subcategory= resultItem2.result[4]._id;
                    }
                    else
                    {
                      delete queryParams.subcategory;
                    }
                  }
                  
                   //queryParams.category= resultItem ? resultItem.category_id : null;
                  break;

                case 'recent':
                  queryParams.view_all = 'services';
                  const resultItem = this.findProssearchList.find((item: any) => item.key === 'recent');
                  queryParams.category=resultItem.result.length > 0 ? resultItem.result[0].category_id : null;
                   
                  break;
                
                case 'conditions_treated':
                  queryParams.view_all = 'conditions';
                  const resultItem1 = this.findProssearchList.find((item: any) => item.key === 'conditions_treated');
                  queryParams.category=resultItem1.result.length > 0 ? resultItem1.result[0].category_id : null;
                  break;
                
                default:
                  queryParams.view_all = 'view_all'
                  break;
              }
              this.customFilterService.categoryMapList = res;
              if (res.length === 1) delete queryParams.searchString;
              this.router.navigate(["/find-pros/details/"], { queryParams });
            }).catch(err => console.log('Error :: getCategoryList ==>', err));
          }
        }
      } else {
        this.alertDialog.alert(
          "Please enter a valid search term to get started.",
          "",
          "320px",
          "Search term required"
        );
      }
    }
  }

  async proTrendingSearch() {
    this.isTrendingSearch = true;
    let trendingList: any[];
    await this._mainService
      .universalSearchTrendingRecord()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (res && res.data) {
          this.predictiveSearchListFind.next(res.data)
          const allCategories = op.get(res, "data", []);
          this.findProtrendingList = [];
          this.findProsTrendingList.forEach((cat) => {
            const el = allCategories.find((c) => c.category === cat.category);
            if (cat.category === "category") {
              const categoryArr = ["subcategory"];
              categoryArr.forEach((str) => {
                const category = allCategories.find((c) => c.category === str);
                if (category && category.searches && category.searches.length) {
                  el.searches = [...el.searches, ...category.searches];
                }
              });
            }
            this.findProtrendingList.push({
              ...el,
              icon: cat.icon,
              name: cat.name,
              key: cat.key,
            });
          });
        }
        else{
          document.body.classList.remove('add-tint-class')
        }
      });
    // if(!this.findProsTrendingList.length){
    //   this.isNoResultProvider = true;
    // } else{
    //   this.isNoResultProvider = false;
    // }
    // await this.proUserService.prosTrendingSearch().then((result: any) => {
    //   if (result) {
    //     trendingList = result;
    //     this.findProtrendingList = [
    //       "category",
    //       "service",
    //       "solution",
    //       "business",
    //     ].reduce((ac, e, i) => {
    //       for (let x = 0; x < trendingList.length; x++) {
    //         if (trendingList[x].category && trendingList[x].category == e) {
    //           ac.push(trendingList[x]);
    //           break;
    //         }
    //       }
    //       return ac;
    //     }, []);
    //   }
    // });
    this.showFindProTrendingList = true;
    this.showFindProsSearchList = false;
  }

  //FIND PROS FORM

  createSearchForm() {
    const zip = /^(?:\d{5},\s?)*\d{5}$/;
    this.searchForm = this.formBuilder.group({
      searchString: new UntypedFormControl(""),
      search: new UntypedFormGroup({
        _id: new UntypedFormControl(""),
        zipcode: new UntypedFormControl("", [
          Validators.pattern(zip),
          SpaceValidator.cannotContainSpace,
        ]),
        category: new UntypedFormGroup({
          _id: new UntypedFormControl(""),
          name: new UntypedFormControl(""),
        }),
        location: new UntypedFormGroup({
          _id: new UntypedFormControl(""),
          name: new UntypedFormControl(""),
        }),
        name: new UntypedFormGroup({
          _id: new UntypedFormControl(""),
          name: new UntypedFormControl(""),
        }),
      }),
    });
  }

  updateSearchForm() {
    this.searchForm.patchValue({
      search: {
        _id: "",
        category: { _id: "", name: "" },
        location: { _id: "", name: "" },
        name: { _id: "" },
      },
    });
  }

  async Userzipcode() {
    const user: any = this.loginData();
    try {
      if (user.role == "pro-basic" || user.role == "pro-premium") {
        var userLocation = userLocation.business
          ? user.business.locations[0].location
          : undefined;
        if (userLocation && userLocation.zip) {
          this.zipcode = userLocation.zip;
          this.searchForm.value.search.zipcode = this.zipcode;
          // this.userLocation = `${
          //   userLocation.city.charAt(0).toUpperCase() +
          //   userLocation.city.slice(1).toLowerCase()
          // }, ${userLocation.st}`;
          this.zipcodeDialogService.sessionUserLocation.subscribe(
            (res: any) => {
              this.searchForm
                .get(["search", "zipcode"])
                .patchValue(
                  res.zip ? res.zip : this.zipcode
                );
            }
          );
          // this.searchForm.get(["search", "zipcode"]).patchValue(this.zipcode);
        } else {
          this.getProUser();
        }
      } else {
        // const response: any = await this.configurationService.getUserZipcode(
        //   user.city,
        //   user.state
        // );
        // this.zipcode = response.data && response.data.zip ? response.data.zip : user.zip;
        this.zipcode = user.zip;
        if (this.zipcode) {
          //   console.log("zipcode chal rha hai");

          this.searchForm.value.search.zipcode = this.zipcode;
          // this.userLocation = `${user.city.charAt(0).toUpperCase() + user.city.slice(1).toLowerCase()}, ${user.state}`;
          this.zipcodeDialogService.sessionUserLocation.subscribe((res: any) => {
            this.searchForm
              .get(["search", "zipcode"])
              .patchValue(res.zip ? res.zip : this.zipcode);
            this.isLocationChange = false;
          });
          // this.searchForm.get(["search", "zipcode"]).patchValue(this.zipcode);
        }
      }
    } catch (error) {
      this.getProUser();
    }
    if (user.zip) {
      const zipcode = localStorage.getItem("searchZipcode") || user.zip;
      this.zipcodeDialogService
        .getUserCity(zipcode)
        .then((response: any) => {
          this.userLocation = `${response.data[0].city}, ${response.data[0].st}`;
        })
        .catch((err) => console.error("getUserCity :===>", err));
    }
  }

  async getProAllData() {
    this.store
      .select("config")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.proAllData = op.get(res, "getProAllData", []);
        this.proAllDataService = [];
        this.proAllDataCategory = [];
        this.proAllData.forEach((val) => {
          if (val.categories && val.categories.length > 0) {
            this.proAllDataCategory.push(val);
          }
          if (val.services && val.services.length > 0) {
            this.proAllDataService.push(val);
          }
        });
        this.proAllData.forEach((proData) => {
          this.servicesListCount =
            proData.services &&
            this.servicesListCount + proData.services.length;
          this.proCategoryListCount =
            proData.categories &&
            this.proCategoryListCount + proData.categories.length;
        });
      });
    await this.configurationService.getProAllData();
    await this.configurationService.getProAllServices();
  }

  showRegisterNowModel(){
    this.onClickedOutside(undefined);
    this.signUpDialogService.openModal(true);
  }

  // FIND PROS SEARCH BAR ENDS

  testClick(event) {
    console.log('Search icon clicked!', event);
    this.headercommonSearch(event);
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
    this.cancel$.next();
    this.cancel$.complete();
  }
}
