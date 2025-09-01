import { map } from 'rxjs/operators';
import { FindProService } from "./services/find-pros.service";
import { ZipcodeDialogService } from "./../../../modal/change-zipcode/change-zipcode-dailog.service";
import {
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  QueryList,
  ViewChild,
  ViewChildren,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { Store } from "@ngrx/store";
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from "@angular/forms";
import { Router } from "@angular/router";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import * as op from "object-path";
import * as _ from "lodash";

import { ProUserService } from "../../../_services/pro-user/pro-user.service";
import { ConfigurationService } from "../../../_services/configuration/configuration.service";
import { AppState } from "../../../app.state";
import { SignUpDialogService } from "../../../modal/sign-up-popup/sign-up-dialog.service";
// import { wrapListenerWithPreventDefault } from "@angular/core/src/render3/instructions";
import { AlertDialogService } from "../../../modal/alert/alert-dialog.service";
import { SpaceValidator } from "../../../constant";
import { AuthService } from "../../../_services/auth/auth.service";
import { CustomFilterService } from "../../../modules/shared/services/custom-filter.service";

@Component({
  selector: "app-find-pros",
  templateUrl: "./find-pros.component.html",
  styleUrls: ["./find-pros.component.scss"],
  standalone:false
})
export class FindProsComponent implements OnInit, OnDestroy {
  @ViewChildren("dragScroll") dragScroll: QueryList<any>;
  public destroy$: any = new Subject<any>();
  selectedSearchType: string = 'Pro categories'
  categoryVal: boolean = false
  public industries = [
    { id: 1, name: "Personal Wellness" },
    { id: 2, name: "Home and Living" },
    { id: 3, name: "Work & Travel" },
    { id: 4, name: "Working remotely" },
    { id: 5, name: "Travel" },
    { id: 6, name: "Looking Beyond" },
  ];
  public searchListCodes = {
    category: { icon: "fa-database", name: "Pro Categories" },
    business: { icon: "fa-briefcase", name: "Providers" },
    solution: { icon: "fa-exclamation-circle", name: "Conditions treated" },
    service: { icon: "fa-cogs", name: "Services" },
    image: { icon: "fa-photo", name: "Pro Experiences (images)" },
  };
  public actions: any = [{ name: 'Pro Categories' }, { name: 'Services' }];

  public servicesListCount: number = 0;
  public proCategoryListCount: number = 0;
  @ViewChild("anchor", { static: true }) public anchor: ElementRef;
  @ViewChild("popup", { read: ElementRef, static: true }) public popup: ElementRef;

  public currentUser: any;
  public proAllData: any[] = [];
  public proAllDataService: any[] = [];
  public proAllDataCategory: any[] = [];
  public proDetail: any = [];
  public searchForm: UntypedFormGroup;
  public oPath: any = op;
  public viewing: any = "categories";
  public trendingList: any;
  public searchList: any;
  public showTrendingList: boolean = false;
  public showSearchList: boolean = false;
  public searchStrFind: any = "";
  public zipcode: any;
  public userLocation: string = "";
  public business: any;
  public currentUserLocation: any;
  public isEmptyStr: boolean = false;
  public isLocationChange: boolean = false;
  public selectAction: any = "Pro Categories"
  public showLoader: boolean = false;


  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    public router: Router,
    private formBuilder: UntypedFormBuilder,
    private store: Store<AppState>,
    public configurationService: ConfigurationService,
    private proUserService: ProUserService,
    public signUpDialogService: SignUpDialogService,
    private alertDialog: AlertDialogService,
    public zipcodeDialogService: ZipcodeDialogService,
    private _auth: AuthService,
    private findProsService: FindProService,
    private filterService: CustomFilterService
  ) { }

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('showCategoryMaps', 'true');
      localStorage.setItem('universalSearchValue', JSON.stringify({}));
    }
    await this.configurationService.getProCategories().pipe(
      map((res: any) => {
        return res && res.length ? res.filter((o) => o.name) : []
      })
    )
    .subscribe((res: any) => {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem("findProCategories",JSON.stringify(res));
      }
    })
    this.createSearchForm();
    // this.searchPro();
    this.getProAllData();
    this.Userzipcode();
    this.zipcodeDialogService.sessionUserLocation
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUserLocation = res;
      });
      if (isPlatformBrowser(this.platformId)) {
        sessionStorage.removeItem("customFilterOfficeType");
      }
    this.filterService.categorySearchChange.next({
      searchKey: "",
      catList: undefined,
      searchCat: undefined,
    });
  }

  checkLogin(event: any, category, service_group, industryCategory, searchString) {
    console.log('called checkLogin')
    let is_userLogin = this.loginData();
    let zipcode;
    let city;
    const zipOnHeader = isPlatformBrowser(this.platformId) ? localStorage.getItem("searchZipcode") : null;
    const cityOnHeader = isPlatformBrowser(this.platformId) ? localStorage.getItem("searchCity") : null;
    if (zipOnHeader && cityOnHeader) {
      zipcode = zipOnHeader;
      city = cityOnHeader;
    }
    else if (this.currentUserLocation.zip) {
      zipcode = this.currentUserLocation.zip;
      city = this.currentUserLocation.city;
    } else {
      let location =
        this.business &&
        this.business.locations[0] &&
        this.business.locations[0].location;
      if (!location) {
        // for normal user's city and zipcode
        location = this.currentUser;
      }
      zipcode = location && location.zip;
      city = location && location.city;
    }
    if (is_userLogin) {
      this.filterService.location.zip = zipcode;
      this.filterService.location.city = undefined;
      this.filterService.location.state_code = undefined;
      this.filterService.location.state = undefined;
      if (searchString) {
        this.showLoader = true;
        this.proUserService.getServiceCategoryMap(service_group).then((res: any[]) => {
          category = res[0].category_id;
          this.router.navigate(["//find-pros/details"], {
            queryParams: {
              category,
              industryCategory,
              searchString,
              location: city,
              zipcode,
              radius: "50",
              service_group
            },
          });
        })
      } else {
        this.showLoader = true;
        this.router.navigate(["//find-pros/details"], {
          queryParams: {
            category,
            industryCategory,
            location: city,
            zipcode: zipcode,
            radius: "50",
          },
        });
      }
    }
  }

  async Userzipcode() {
    const user = this.loginData();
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
                .patchValue(res.zip ? res.zip : this.zipcode);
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

          this.searchForm.value.search.zipcode = this.zipcode;
          this.zipcodeDialogService.sessionUserLocation.subscribe(
            (res: any) => {
              this.searchForm
                .get(["search", "zipcode"])
                .patchValue(res.zip ? res.zip : this.zipcode);
              this.isLocationChange = false;
            }
          );
          // this.searchForm.get(["search", "zipcode"]).patchValue(this.zipcode);
        }
      }
    } catch (error) {
      this.getProUser();
    }
    if (user?.zip) {
      const zipcode = (isPlatformBrowser(this.platformId) ? localStorage.getItem("searchZipcode") : null) || user.zip;
      this.zipcodeDialogService
        .getUserCity(zipcode)
        .then((response: any) => {
          this.userLocation = `${response.data[0].city}, ${response.data[0].st}`;
        })
        .catch((err) => console.error("getUserCity :===>", err));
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
          var userLocation = this.business.locations[0].location;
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
                .patchValue(res.zip ? res.zip : this.zipcode);
              this.isLocationChange = false;
            }
          );
          // this.searchForm.get(["search", "zipcode"]).patchValue(this.zipcode);
        }
        if (this.business?.locations[0].location.zip) {
          const zipcode =
            (isPlatformBrowser(this.platformId) ? localStorage.getItem("searchZipcode") : null) ||
            this.business.locations[0].location.zip;
          this.zipcodeDialogService
            .getUserCity(zipcode)
            .then((response: any) => {
              this.userLocation = `${response.data[0].city}, ${response.data[0].st}`;
            })
            .catch((err) => console.error("getUserCity :===>", err));
        }
      });
  }
  loginData() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
    return this.currentUser;
  }
  // Phone: ['',[Validators.required,Validators.minLength(10), Validators.maxLength(10),],],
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

  // onSelectProResult(event: any): void {
  //   const item: any = op.get(event, 'item');
  //   if (item) {
  //     this.searchForm.patchValue({search: event.item});
  //   }
  // }

  random() {
    return Math.random().toString(36).substring(2, 15);
  }

  moveRight(intIndex: any) {
    const data: any[] = this.dragScroll.toArray();
    for (var i = 0; i < 1; i++) {
      data[intIndex] ? data[intIndex].moveRight() : "";
    }
  }

  moveLeft(intIndex) {
    const data: any[] = this.dragScroll.toArray();
    for (var i = 0; i < 1; i++) {
      data[intIndex] ? data[intIndex].moveLeft() : "";
    }
  }

  // add dropdown by nishant on 15/11/2022.EWO-2915
  actionChange(selectAction) {
    switch (selectAction) {
      case 'Pro Categories':
        this.viewing = "categories"
        this.getProAllData()
        break;
      case 'Services':
        this.viewing = "services"
        this.getProAllData()
        break;
    }
  }

  categoryChange() {
    if (this.selectedSearchType == "Pro categories") {
      this.selectedSearchType = "Pro services"
    } else {
      this.selectedSearchType = "Pro categories"
    }
    switch (this.selectedSearchType) {
      case 'Pro categories':
        this.viewing = "categories"
        this.getProAllData()
        break;
      case 'Pro services':
        this.viewing = "services"
        this.getProAllData()
        break;
    }
  }


  async getProAllData() {
    this.store
      .select("config")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.proAllData = op.get(res, "getProAllData", []);
        const getProAllServices = op.get(res, "getProAllServices", []);
        this.proAllDataService = [];
        if (getProAllServices && getProAllServices.length) {
          this.proAllDataService = getProAllServices;
        }
        this.proAllDataCategory = [];
        this.viewing == "categories" ? this.proAllData.forEach((val) => {
          if (val.categories && val.categories.length > 0) {
            this.proAllDataCategory.push(val);
          }
          if (val.services && val.services.length > 0) {
            this.proAllDataService.push(val);
          }
        }) :
          getProAllServices.forEach((val) => {
            if (val.categories && val.categories.length > 0) {
              this.proAllDataCategory.push(val);
            }
            if (val.services && val.services.length > 0) {
              this.proAllDataService.push(val);
            }
          })

        this.proAllData.forEach((proData) => {
          this.servicesListCount =
            proData.services &&
            this.servicesListCount + proData.services.length;
          this.proCategoryListCount =
            proData.categories &&
            this.proCategoryListCount + proData.categories.length;
        });
      });
    await this.configurationService.getProAllServices();
    await this.configurationService.getProAllData();
  }

  getIndustryCategory(serviceid) {
    const data = [...this.proAllData];
    const services = data.find((item) => {
      const industries = item.categories.filter((service: any) => {
        return service._id === serviceid;
      });
      return industries;
    });

    return services.name;
  }
  // searchPro() {
  //   this.proDetail = new Observable((observer: Observer<string>) => {
  //     observer.next(this.searchForm.get('search').get('name').get('name').value);
  //   }).pipe(
  //     switchMap((query: string) => {
  //       if (query) {
  //         this.searchForm.patchValue({searchString: query});
  //         // using github public api to get users by name
  //         return this.proUserService.searchProviders({searchString: query});
  //       }
  //       return of([]);
  //     })
  //   );
  // }

  openItemDetails(event, str, category, slug, query) {
    this.findProsService.clickString.next(str);
    this.showTrendingList = false;
    const data = {
      search_str: str,
      category: category,
      slug: slug,
      param: query,
    };
    this.proUserService.saveProSearchLog(data);

    // let is_userLogin = this.loginData();
    //Auth removed from search
    // if (!is_userLogin) {
    //   event.preventDefault();
    // this.signUpDialogService.openModal(true);
    // } else {
    setTimeout(() => {
      if (category === "Pro Experiences (images)") {
        this.router.navigate(["/image-gallery/" + slug]);
      } else if (category === "category") {
        // const industryCategory = slug? this.getIndustryCategory(slug):null;
        const formData: any = this.searchForm.getRawValue();
        if (this.searchForm.controls['search'].status != "INVALID") {
          const qp: any = {};
          qp.zipcode = op.get(formData, "search.zipcode");
          qp.category = op.get(formData, "search.category._id");
          qp.radius = "50";
          // qp.searchString = op.get(formData, 'searchString');
          // qp.searchString = op.get(formData, "search.name.name");
          const queryParams: any = _.pickBy(qp, _.identity);
          //  qp.searchString = op.get(formData, "search.name.name");
          if (qp.zipcode != "") {
            const queryParams: any = _.pickBy(qp, _.identity);
            // this.router.navigate(["/find-pros"])
            if (!_.isEmpty(queryParams)) {
              queryParams.category = slug;
              // queryParams.industryCategory= industryCategory;
              this.router.navigate(["/find-pros/details/"], { queryParams });
              // this.router.navigate(["/find-pros/details"], {
              //   queryParams: {
              //     category: slug,
              //     industryCategory: industryCategory,
              //   },
              // });
            }
            // this.alertDialog.alert('Invalid Zipcode')
          }
          //  const queryParams: any = _.pickBy(qp, _.identity);
        } else {
          // alert("hello")
          //  this.router.navigate(["/find-/find-pros/details"])
          this.alertDialog.alert(
            "Please enter a valid 5-digit zipcode to get started.",
            "",
            "320px",
            "Zipcode  required"
          );
        }
      } else
        this.router.navigate(["/pro/user/" + slug], {
          queryParams: { locId: query },
        });
      this.showSearchList = false;
    }, 200);
    // }
  }

  async proTrendingSearch() {
    let trendingList: any[];
    await this.proUserService.prosTrendingSearch().then((result: any) => {
      if (result) {
        trendingList = result;
        this.trendingList = [
          "category",
          "service",
          "solution",
          "business",
        ].reduce((ac, e, i) => {
          for (let x = 0; x < trendingList.length; x++) {
            if (trendingList[x].category && trendingList[x].category == e) {
              ac.push(trendingList[x]);
              break;
            }
          }
          return ac;
        }, []);
      }
    });
    this.showTrendingList = true;
    this.showSearchList = false;
  }

  async proSearch(searchStr: string, zipcode: string) {
    this.searchList = await this.proUserService.prosSearch(searchStr, zipcode);
    this.searchList = this.searchList.sort((a, b) => a.seq - b.seq);
    this.showTrendingList = false;
    this.showSearchList = true;
  }

  closeSearch() {
    this.showTrendingList = false;
    this.showSearchList = false;
  }
  // commonSearch(event) {

  //    const formData: any = this.searchForm.getRawValue();
  //    let searchStr = op.get(formData, "search.name.name");
  //    let zipcode = op.get(formData, "search.zipcode");
  //    if (searchStr === "") {
  //    this.proTrendingSearch();
  //    }
  //    else {

  //      if (searchStr && searchStr.length >= 3) {
  //        this.proSearch(searchStr, zipcode);
  //        this.showTrendingList = false;
  //        this.showSearchList = true;
  //      }
  //      else {
  //        this.showTrendingList = false;
  //        this.showSearchList = false;
  //      }
  //    }
  //  }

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
      this.showTrendingList = true;
      this.goToFindProDetails(event);
    }
    if (searchStr === "" && event && event.keyCode == 13) {
      //press enter without search string then navigate to first item in dropdown
      this.showTrendingList = true;
      let firstTrending = this.trendingList[0].searches[0];
      this.openItemDetails(
        event,
        firstTrending.text,
        this.trendingList[0].category,
        firstTrending.slug,
        firstTrending.param
      );
    } else {
      if (searchStr && searchStr.length >= 3 && event.key !== "Enter") {
        let zipcode = op.get(formData, "search.zipcode");
        this.proSearch(searchStr, zipcode);
        this.showTrendingList = false;
        this.showSearchList = true;
      } else {
        this.showTrendingList = false;
        this.showSearchList = false;
      }
    }
  }

  reachesRightBound(e: any, data: any) {
    data.isReachesRightBound = e;
  }

  reachesLeftBound(e: any, data: any) {
    data.isReachesLeftBound = e;
  }
  goToFindProDetails(event) {
    this.isEmptyStr = this.searchForm.value.search.name.name.length
      ? false
      : true;
    let is_userLogin = this.loginData();
    if (!is_userLogin) {
      //alert("hello")
      //  event.preventDefault();
      this.signUpDialogService.openModal(true);
    } else {
      //  alert("Please enter valid zipcode")
      const formData: any = this.searchForm.getRawValue();
      if (this.searchForm.controls['search'].status != "INVALID") {
        const qp: any = {};
        qp.zipcode = op.get(formData, "search.zipcode");
        qp.category = op.get(formData, "search.category._id");
        // qp.searchString = op.get(formData, 'searchString');
        qp.searchString = op.get(formData, "search.name.name");
        qp.radius = "50";
        //  const queryParams: any = _.pickBy(qp, _.identity);
        //  qp.searchString = op.get(formData, "search.name.name");
        if (qp.zipcode != "") {
          let queryParams: any = _.pickBy(qp, _.identity);
          // this.router.navigate(["/find-pros"])
          if (!_.isEmpty(queryParams) && qp.searchString) {
            this.proUserService
              .getCategoryList(qp.searchString)
              .then((res: any[]) => {
                queryParams.category = res && res[0] && res[0].category_id;
                queryParams.industryCategory = res && res[0] && res[0].industry;
                this.filterService.categoryMapList = res;
                if (res.length === 1) delete queryParams.searchString;
                this.router.navigate(["/find-pros/details/"], { queryParams });
              })
              .catch((err) => console.log("Error :: getCategoryList ==>", err));
          }
          // this.alertDialog.alert('Invalid Zipcode')
        }
        //  const queryParams: any = _.pickBy(qp, _.identity);
      } else {
        // alert("hello")
        //  this.router.navigate(["/find-/find-pros/details"])
        this.alertDialog.alert(
          "Please enter a valid 5-digit zipcode to get started.",
          "",
          "320px",
          "Zipcode  required"
        );
      }
    }
  }
  charOnly(event: any) {
    let patt = /^[a-zA-Z\s-]*$/; // Allows alphabets and "-(hyphen)"
    let result = patt.test(event.key);
    return result;
  }
  @HostListener("document:click", ["$event"])
  public documentClick(event: any): void {
    if (!this.isPopup(event.target)) {
      this.closeSearch();
    }
  }
  private isPopup(target: any): boolean {
    return (
      this.anchor?.nativeElement?.contains(target) &&
      (this.popup ? this.popup?.nativeElement?.contains(target) : false)
    );
  }
  ngOnDestroy() {
    this.showLoader = false;
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
  ///For preventing WhiteSpace in text field.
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
  // enter only number
  async getCityName(event: any) {
    const formData: any = this.searchForm.getRawValue();
    const typoZipcode = op.get(formData, "search.zipcode");
    if (typoZipcode.length == 5) {
      const response: any = await this.configurationService.getUserCity(
        typoZipcode
      );
      const data = response.data[0];
      if (data) {
        // this.userLocation = `${_.capitalize(data.city)}, ${data.st}`;
        this.userLocation = `${data.city}, ${data.st}`;
        this.isLocationChange = true;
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

  async numericOnly(event: any) {
    const formData: any = this.searchForm.getRawValue();
    const typoZipcode = op.get(formData, "search.zipcode");
    if (typoZipcode.length == 5) {
      const response: any = await this.configurationService.getUserCity(
        typoZipcode
      );
      const data = response.data[0];
      this.userLocation = `${data.city}, ${data.st}`;
      // this.userLocation = `${
      //   data.city.charAt(0).toUpperCase() + data.city.slice(1).toLowerCase()
      // },${data.state}`;
    }

    let patt = /^([0-9])$/;
    let result = patt.test(event.key);
    return result;
  }
}
