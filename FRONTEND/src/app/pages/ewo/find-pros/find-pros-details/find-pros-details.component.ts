import { FindProService } from './../services/find-pros.service';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { Observable, of, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  takeUntil,
} from "rxjs/operators";
// import { ScrollEvent } from "ngx-scroll-event"; //temp comment
import * as op from "object-path";
import * as _ from "lodash";
import { SpellCheckerService } from "ngx-spellchecker";

import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { ContactUsService } from "../../../../modal/pro-modal/contact-us/contact-us.service";
import { AppState } from "../../../../app.state";
import { ConfigurationService } from "../../../../_services/configuration/configuration.service";
import { MatDialog } from "@angular/material/dialog";
import { ProviderFilterComponent } from "../provider-filter/provider-filter.component";
import { SignUpDialogService } from '../../../../modal/sign-up-popup/sign-up-dialog.service';
import { UserService } from "../../../../_services/user/user.service";
import { NgxHmCarouselBreakPointUp } from "ngx-hm-carousel";
import { GetProsAction } from "../../../../store/actions/pro-actioin";
import { NgbDropdown } from "@ng-bootstrap/ng-bootstrap";
import { CustomFilterService } from "../../../../modules/shared/services/custom-filter.service";
import { ZipcodeDialogService } from "../../../../modal/change-zipcode/change-zipcode-dailog.service";

@Component({
  selector: "app-find-pros-details",
  templateUrl: "./find-pros-details.component.html",
  styleUrls: ["./find-pros-details.component.scss"],
  standalone:false
})

export class FindProsDetailsComponent implements OnInit, OnDestroy, AfterViewInit {
  isNumber(value: string): boolean {
    return !isNaN(Number(value)) && value.trim() !== '';
  }

  @ViewChild("locDropdown") locationDropdown: NgbDropdown;

  public oPath: any = op;
  public destroy$: any = new Subject<any>();
  public locationChange: any = new Subject<any>();
  public searchStrChange: any = new Subject<any>();
  showContactNum: boolean = false;
  selectedContactNum: number;
  public locations: any = [];

  public showCategoryMapSection = false;
  public showServiceCategoryMap = false;

  public ratings: any = [
    { name: "5 stars", value: 5, text: "" },
    { name: "4 stars", value: 4, text: "and higher" },
    { name: "3 stars", value: 3, text: "and higher" },
    { name: "2 stars", value: 2, text: "and higher" },
    { name: "1 stars", value: 1, text: "any rating" },
  ];
  public categories: any = [];
  public insurance: any = [{ name: "Any insurance" }];

  public carousel: any = [
    { path: "assets/img/cover-img-gallery/1.jpg", isSelect: false },
    { path: "assets/img/cover-img-gallery/2.jpg", isSelect: false },
    { path: "assets/img/cover-img-gallery/3.jpg", isSelect: false },
  ];

  public proData: any = [];
  public proMetaData: any;
  public qp: any = {
    searchLocation: "",
    searchString: "",
    rating: null,
    page_limit: 12,
    page: 1,
    searchTitle: "",
    zipcode: ''
  };
  public selected: any;
  public proCategories: any = [];
  public breadcrumb: any;
  public industryCategory;
  public searchTitle: any = "All Pros";
  public isScrollChange: any = false;
  public isLoading: boolean = false;
  public isFilterUpdated: boolean = false;
  modal = false;
  public currentUser: any;
  public dictionary: any;
  public newSearchString: any = [];
  isSearchString: boolean;
  selectedCategory: any;
  filterCount: number;
  locationSerachTitle: any;
  selectedUser: any;
  public numberOfPages: number = 1;
  public numberOfPagesArray: any[] = [];
  index = 0;
  public cardText: string =
    "XP description field goes here. XP description field goes here. XP description stops here... XP description field goes here. XP description field goes here. XP description stops here...XP description field goes here. XP description field goes here. XP description stops here...";
  currentIndex = 0;
  liveIndex = 0;
  speed = 5000;
  infinite = true;
  direction = "right";
  directionToggle = true;
  autoplay = true;
  avatars = "123456789123456".split("").map((x, i) => {
    const num = i;
    // const num = Math.floor(Math.random() * 1000);
    return {
      url: `https://picsum.photos/600/400/?${num}`,
      title: `${num}`,
    };
  });

  public filterCategories: any = [];

  officeType: "virtual" | "physical" | "all" = "all";

  isShowWarningPopup: boolean = false;
  warningPopup: {
    type: string | any;
    title: string;
    description: string;
    leftBtn: string;
    rightBtn: string;
  };

  public settingCategories: any = [
    { settingCategoriesName: "Kirkland, WA 50 mi" },
    { settingCategoriesName: "Medspas" },
    { settingCategoriesName: "Blue Cross" },
    { settingCategoriesName: "5 stars" },
    { settingCategoriesName: "Price: $" },
    { settingCategoriesName: "Female" },
    { settingCategoriesName: "Adult" },
    { settingCategoriesName: "Spanish" },
  ];
  public cardDetails: any = [
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
    {
      imgPath: "./assets/img/services-img.png",
      title: "Experience our outdoor protection",
      text: this.cardText,
    },
  ];

  breakpoint: NgxHmCarouselBreakPointUp[] = [
    {
      width: 500,
      number: 3,
    },
    {
      width: 800,
      number: 5,
    },
    {
      width: 1024,
      number: 8,
    },
  ];
  // Location search dropdown variables
  public selectedLocation: any;
  // public selectedData: any = {};
  public searchRadius: any;
  public searchKeyword: any;
  public categoriesList: any;
  // pro-specialty-filte popup
  public selectedCommonSearch: any = "";
  public checkbox;
  public category: Observable<any>;
  public searchInput: any;
  public tabname = "location";
  public serviceCheckbox: any;
  public tabnames = "tops";
  public conditionCheckbox: any;
  public trendingSearchStr!: string
  public zipcodeInCoverage: boolean;
  public showResult:boolean = false;
  public showCategoryMaps: boolean = true;
  private isSelectedItem = false;

  // insurance filter popup
  public selectedInsurance: any;

  // rating filter popup
  public ratingCheckbox: any;
  public priceCheckbox: any;

  constructor(
    public router: Router,
    public dialog: MatDialog,
    private activatedRoute: ActivatedRoute,
    private proUserService: ProUserService,
    private store: Store<AppState>,
    private configurationService: ConfigurationService,
    private contactUsDialogService: ContactUsService,
    private SignUpDialogService: SignUpDialogService,
    private spellCheckerService: SpellCheckerService,
    private findProsService: FindProService,
    private _userService: UserService,
    public filterService: CustomFilterService,
    public zipcodeDialogService: ZipcodeDialogService,
    private cdr: ChangeDetectorRef
  ) {
    console.log('called find details')
    const showCategoryMaps = localStorage.getItem('showCategoryMaps');
    if(showCategoryMaps != null ){
      if(showCategoryMaps == 'true'){
        this.showCategoryMaps = true;
      } else if(showCategoryMaps == 'false'){
        this.showCategoryMaps = false;
      }
    }
    const zip = this.activatedRoute.snapshot.queryParams['zipcode'];
    if (!!zip) {
      this.configurationService.getUserCity(zip).then( (res: any) => {
        this.zipcodeInCoverage  = res.data && !!res.data.length;
      });
    }
    this.activatedRoute.data.subscribe((response: any) => {
      if (response && response.category && response.category.length) {
        this.proCategories = response.category;
        localStorage.setItem(
          "findProCategories",
          JSON.stringify(this.proCategories)
        );
        this.makeBreadcrumb();
      } else {
        this.proCategories = JSON.parse(localStorage.getItem("findProCategories"));
      }
    });
    // this.getProCategories();
    this.findCategories();
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.qp.subcategory = op.get(params, "subcategory");
        this.isSelectedItem = op.get(params, "isClicks");
        // subcategory add in category map by nishant on 7/09/2022.EWO-1984
        this.qp.category_name = op.get(params, "category_name");
        //variable changed from conditionTreated_id to conditions_treated by Abid on 22/07/2022.EWO-2226
        if (op.get(params, "conditions_treated"))
          this.qp.conditions_treated = op.get(params, "conditions_treated");
        if (op.get(params, "service"))
          this.qp.service = op.get(params, "service");
          // change servicegroup to service_group by nishant on 10/04/2022.EWO-1984
          if (op.get(params, "service_group")){
            this.qp.service_group = op.get(params, "service_group");
          }
          if (op.get(params, "view_all"))
          this.qp.view_all = op.get(params, "view_all");
          if (op.get(params, "searchString"))
          this.qp.service_name = op.get(params, "searchString");
        // if (!this.qp.subcategory)
        this.qp.category = op.get(params, "category");
        this.qp.category = op.get(params, "category");
        this.qp.zipcode = op.get(params, "zipcode");
        if (
          this.selectedCategory == undefined ||
          this.selectedCategory._id != this.qp.category
        ) {
          this.selectedCategory =
            this.getCategory(this.qp.category) &&
            this.getCategory(this.qp.category).name;
            if(this.selectedCategory == undefined){
              this.getCategoryById(this.qp.category);
            }
        }

        this.qp.searchLocation = op.get(params, "zipcode");
        this.qp.searchString = op.get(params, "searchString");
        this.searchTitle = this.selectedCategory
          ? this.selectedCategory
          : op.get(params, "searchString");

        const searchString = op.get(params, "searchString");
        const oldSearchString = op.get(params, "oldSearchString");
        if (searchString || oldSearchString) {
          this.showCategoryMapSection = true;
        }

        this.qp.ageType = op.get(params, "ageType");
        this.qp.customerGender = op.get(params, "customerGender");
        this.qp.language = op.get(params, "language");
        this.qp.providerGender = op.get(params, "providerGender");
        this.qp.insurance = op.get(params, "insurance");
        this.qp.radius = op.get(params, "radius");
        this.qp.location = op.get(params, "zipcode");
        // this.qp.location = op.get(params, "location");
        this.qp.price = op.get(params, "price");
        this.qp.oldSearchString = op.get(params, "oldSearchString");
        this.qp.office_type = op.get(params, "office_type", "all") || "all";

        this.filterService.officeType = op.get(params, "office_type") || "all";

        // if(op.get(params, "location") && this.qp.zipcode) {
        //   delete this.qp.zipcode
        // }

        // if(!this.qp.location) {
        //   this.qp.searchLocation = op.get(params, "zipcode");
        // }

        const rating = op.get(params, "rating")
          ? op.get(params, "rating")
          : null;
        if (rating) {
          this.qp.rating = this.ratings.find((r) => r.value === +rating);
        }

        //implmented for breadcrumb
        // this.configurationService
        //   .getProAllData()
        //   .then((res: any) => {
        //     if (res.data) {
        //       res.data.forEach((element: any) => {
        //         if (element) {
        //           element.categories.forEach((res: any) => {
        //             if (res._id === params.category) {
        //               this.industryCategory =
        //                 op.get(params, "industryCategory") ||
        //                 element.industry_name;
        //             }
        //           });
        //         }
        //       });
        //     }
        //   })
        //   .catch((err) => console.error(err));

        this.industryCategory = op.get(params, "industryCategory");
        var searchedString = op.get(params, "searchString");
        if (searchedString == "" || searchedString == undefined) {
          this.isSearchString = false;
        } else {
          this.isSearchString = true;
        }
      });
    var count = 0;
    Object.entries(this.qp).forEach((val) => {
      if (val.length > 0) {
        if (val[1] != undefined && val[0] != "page" && val[1] != "") {
          count++;
        }
      }
    });

    this.filterCount = count;
    if (this.searchTitle)
      // this.proUserService.proCategoryMap(this.searchTitle).then((res: any) => {
      //   this.categories = res;
      // })
      this.zipcodeDialogService.sessionUserLocation
        .pipe(takeUntil(this.destroy$))
        .subscribe((loc) => {
          if (
            loc &&
            loc.searchCity &&
            loc.searchZipcode &&
            this.qp.location !== loc.searchZipcode
          ) {
            const locData = {
              city: loc.searchCity,
              zip: loc.searchZipcode,
            };
            this.selectLocation(locData);
          }
        });
  }

  openDialog(val) {
    this.qp.searchTitle = this.searchTitle;
    this.qp.customisedSearch = val;
    const dialogRef = this.dialog.open(ProviderFilterComponent, {
      data: {...this.qp},
      width: "768px",
      minHeight: "560px",
      height: "560px",
    });
    this.filterService.location.zip = this.qp['zipcode']
    dialogRef.afterClosed().subscribe((result) => {
      console.log(result, 'aftercolse')
      if (result != undefined) {
        this.isFilterUpdated = true;
        this.qp.searchLocation = result.zipcode;
        this.qp.category = result.categories;
        this.qp.ageType = result.ageType;
        this.qp.customerGender = result.customerGender;
        this.qp.insurance = result.insurance;
        this.qp.language = result.language;
        this.qp.office_type = result.office_type;
        this.qp.price = result.price;
        this.qp.providerGender = result.providerGender;
        this.qp.rating = result.rating;
        this.qp.radius = result.radius;
        this.qp.subcategory = result.subcategory;
        this.qp.subcategory_name = result.subcategory_name;
        this.qp = {...this.qp, ...result }
        if(result.searchString){
          this.qp.searchString = result.searchString;
        }
        console.log(this.qp)
        // if(this.filterService.isProSpecialityValid.value){
          this.findProviders();
        // } else {
        //   this.proData = [];
        //   this.filterCount = 0;
        // }
        this.filterService.location.zip = result.zipcode;
      } else {
        this.filterService.location.zip = this.qp['zipcode']
      }
    });
  }

  async ngOnInit() {
    this.locationChangeEvent();
    this.searchStrEvent();
    this.makeBreadcrumb();
    // this.findResult();
    // this.getPros();
    this.loginData();
    this.loadDictionary();
    // change servicegroup to service_group by nishant on 10/04/2022.EWO-1984
    if(this.qp.service_group){
      this.proUserService
        .getServiceCategoryMap(this.qp.service_group)
        .then((res: any[]) => {
          this.filterService.categoryMapList = res;
          const category = res.filter(x => x.category_id == this.qp.category)
          const notCategory = res.filter(x => x.category_id != this.qp.category)
          console.log('filterCategories 502')
          this.filterCategories = [...category, ...notCategory];
          this.showServiceCategoryMap = true;
        });
    } else {
      if (this.qp.searchString || this.qp.oldSearchString) {
        // if (
        //   this.filterService.categoryMapList &&
        //   this.filterService.categoryMapList.length
        // ) {
        //   this.filterCategories = this.filterService.categoryMapList;
        // } else {

          //  view all enable by nishant on 3/10/2022.EWO-2774
          const urlString = !!this.qp.view_all ? `&searchType=${this.qp.view_all}` : '';
          if(!!this.qp.view_all){
          await this.proUserService
            .getCategoryList((this.qp.searchString || this.qp.oldSearchString) + urlString)
            .then((res: any[]) => {
              // subcategory add in category map by nishant on 7/09/2022.EWO-1984
              if(this.qp.category_name){
                this.filterService.categoryMapList = res;
                console.log('filterCategories, called')
                const category = res.filter(x => !x.subcategory)
                if(category.length > 1){
                  this.filterCategories = category;
                }else{
                  this.showCategoryMapSection = false
                }
              }
              // category map issue resolve by nishant on 13/09/2022.EWO-1984 & Enable view all button in universal search dropdown by nishant on 31/10/2022.EWO-2774.
              else if(this.qp.subcategory && (this.qp.conditions_treated || this.qp.service || this.qp.oldSearchString) && !this.qp.view_all){
                this.filterService.categoryMapList = res;

                // EWO-4685 disabled code
                // const subcategory = res.filter(x => x.subcategory);
                // console.log('filterCategories 534')
                // if(subcategory.length > 1){
                //   this.filterCategories = subcategory;
                // }else{
                //   this.showCategoryMapSection = false
                // }

                const subcategory = res.filter(x => x.subcategory)
                const category = res.filter(x => !x.subcategory)
                this.filterCategories = [...category, ...subcategory];
                console.log(category, 'category', subcategory, 'subcategory')
                if(category.length > 1 || subcategory.length > 1){
                  this.filterCategories = [...category, ...subcategory];
                } else {
                  this.showCategoryMapSection = false;
                }

              } else if((this.qp.category && this.qp.subcategory && (this.qp.conditions_treated == undefined && this.qp.service == undefined)) || (this.qp.category && (this.qp.conditions_treated == undefined && this.qp.service == undefined))){
                  console.log('filterCategories 541')
                if(res.length > 1){
                  this.filterService.categoryMapList = res;
                  this.filterCategories = res;
                }else{
                  this.showCategoryMapSection = false
                }
              }
              if(this.filterCategories.length > 0 && !this.isSelectedItem){
                if(this.filterCategories[0].subcategory_id){
                  this.qp.subcategory = this.filterCategories[0].subcategory_id;
                  this.qp.subcategory_name = this.filterCategories[0].subcategory;

                } else{
                  this.qp.category = this.filterCategories[0].category_id;
                  this.qp.category_name = this.filterCategories[0].category;
                }
                this.getLocations();
                this.makeSearchTitle()
              }


              // show first selected categories
              // if(this.filterCategories.length > 1 && this.showCategoryMaps){
              //   const index = this.filterCategories.findIndex((data: any) => this.qp?.subcategory ? this.qp?.subcategory === data?.subcategory_id : this.qp?.category === data?.category_id && this.qp?.subcategory === data.subcategory_id
              //   )
              //   console.log('filterCategories 554')
              //   if(index > 0){
              //     const value = this.filterCategories.splice(index, 1);
              //     this.filterCategories.unshift(value[0]);
              //     this.filterCategories = [...this.filterCategories];
              //   }
              // }
              // category map maintain their order by nishant on 5/09/2022
              // const category = res.filter(x => x.category_id == this.qp.category)
              // const notCategory = res.filter(x => x.category_id != this.qp.category)
              // this.filterCategories = [...category, ...notCategory];
            });
        // }
        } else {
            this.showCategoryMapSection = false;
        }

      }
    }
    if(!this.filterCategories?.length || this.isSelectedItem){
      await this.getLocations();
    }

    this.findProsService.clickString.subscribe(res => this.trendingSearchStr = res,
      err => console.error(err));
    // setTimeout(() => {
    //   this.isMisspelled(this.qp.searchString || this.qp.oldSearchString);
    // }, 1000);
  }

  loginData() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
  }

  async loadDictionary() {
    let dictRes = await this.configurationService.loadDictionary();
    this.dictionary = this.spellCheckerService.getDictionary(dictRes);
    await this.configurationService.loadDictionary().then((res: any) => {
      if (res) this.dictionary = this.spellCheckerService.getDictionary(res);
    }).catch(err => console.error(err));
  }

  // getPriceRange(value: any) {
  //   return this.priceRange.find((o: any) => o.value === value);
  // }

  getCategory(category: any) {
    // return this.proCategories.find((o: any) => o._id === category);
    const findProCategories =
      this.proCategories ||
      JSON.parse(localStorage.getItem("findProCategories"));
    if (findProCategories && findProCategories.length) {
      let catName = findProCategories.find((o: any) => o._id === category);
      if (catName) {
        return catName;
      } else {
        return findProCategories.find((o: any) => o.name === category);
      }
    } else {
      console.error("Pro Categories not found!");
    }
  }

  getLocInfo(loc: any) {
    const obj: any = { address: [], address1: [] };
    const ifAvailable: any = (mainKey, subKey) => {
      if (op.get(loc, subKey)) {
        obj[mainKey].push(op.get(loc, subKey));
      }
    };
    if (op.get(loc, "address")) {
      obj.address.push(op.get(loc, "address"));
      ifAvailable("address", "address1");
    }
    obj.address1.push(op.get(loc, "city"));
    if (op.get(loc, "st")) {
      obj.address1.push(op.get(loc, "st"));
    } else {
      obj.address1.push(op.get(loc, "state"));
    }
    obj.address = obj.address.join(" ");
    obj.address1 = obj.address1.join(", ");
    obj.address1 = [obj.address1, op.get(loc, "zip")].join(" ");
    return obj;
  }

  selectCategory(cat) {
    this.qp.searchString = undefined
    this.qp.conditions_treated = cat.conditions_treated
    this.qp.service = cat.service
    if (this.selectedCategory == cat.text) {
      this.selectedCategory = undefined;
      this.qp.category = undefined;
    } else {
      if (this.selectedCategory != null && cat.text) {
        this.qp.subcategory = cat.param;
        this.qp.subcategory_name = cat.text;
        this.qp.category = cat.category_id || cat.param;
      } else {
        this.qp.category = cat.category_id || cat.param;
        this.qp.category_name = cat.text;
        this.qp.subcategory = undefined;
        this.qp.subcategory_name = undefined;
        this.qp.conditions_treated = undefined;
        this.qp.service = undefined;
      }

      if (this.selectedCategory != null && (cat.text && cat.isCondition == undefined) && (cat.text && cat.isService == undefined) && cat.param && cat.category_id) {
        // this.qp.category = cat.category_id || cat.param;
        this.qp.subcategory = cat.param;
        this.qp.subcategory_name = cat.text;
        this.qp.conditions_treated = undefined;
        this.qp.service = undefined;
      } else {
        if (cat.category_id || cat.param) {
          this.qp.category = cat.category_id || cat.param
          this.qp.subcategory = undefined;
          this.qp.subcategory_name = undefined;
        }
      }
      if (cat.isCondition == true) {
        this.qp.conditions_treated = cat.conditions_treated;
        this.qp.subcategory_name = cat.text;
        this.qp.service = undefined;
      }
      if (cat.iservice == true) {
        this.qp.service = cat.service;
        this.qp.subcategory_name = cat.text;
        this.qp.conditions_treated = undefined;
      }
    }
    // change servicegroup to service_group by nishant on 10/04/2022.EWO-1984
    this.showCategoryMapSection = false;
    delete this.qp.service_group;
    delete this.qp.service_name;
    this.findProviders();
  }

  // subcategory add in category map by nishant on 7/09/2022.EWO-1984
  makeSearchTitle() {
    const subcategory_name = op.get(this.qp, "subcategory_name");
    const category_name = op.get(this.qp, "category_name");
    const service_name = op.get(this.qp, "service_name")
    this.searchTitle = subcategory_name
      ? subcategory_name
      : category_name
      ? category_name
      : service_name
      ? service_name
        : "All Pros";
    const category: any = op.get(this.qp, "category");
    const location: any = op.get(this.qp, "location");
    const searchString: any = op.get(this.qp, "searchString");

    if (category && location && !service_name) {
      const getCat: any = this.selectedCategory;
      const city: any = op.get(location, "city")
        ? op.get(location, "city")
        : location;
      if (getCat && city && subcategory_name) {
        this.searchTitle = this.searchTitle || getCat;
        this.locationSerachTitle = city;
      }
      else {
        this.searchTitle = getCat || this.searchTitle;
        this.locationSerachTitle = city;
      }
      // Enable view all button in universal search dropdown by nishant on 31/10/2022.EWO-2774.
    } else if (this.qp.view_all) {
      const getCat: any = this.selectedCategory;
      const city: any = op.get(location, "city")
        ? op.get(location, "city")
        : location;

        this.searchTitle = this.searchTitle || getCat;
        this.locationSerachTitle = city;

    }
    else if (category && !service_name) {
      const getCat: any = this.selectedCategory;
      if (getCat) {
        this.searchTitle = getCat || this.searchTitle;
      }
    } else if (location) {
      const loc: any = [];
      const city: any = op.get(location, "city");
      const st: any = op.get(location, "st");
      const zip: any = op.get(location, "zip");
      if (city) {
        loc.push(city);
      }
      // if (st && zip) {
      //   loc.push(`${st}`);
      // }
      this.locationSerachTitle = loc.join(", ");
      this.searchTitle = this.searchTitle || searchString;
    } else if (searchString) {
      this.searchTitle = this.selectedCategory;
    }
  }
  // var filteredData = {
  //   searchKeyword: this.data.searchKeyword,
  //   categories: this.searchItems,
  // };
  makeBreadcrumb() {
    this.breadcrumb = [""];

    if(this.proData.length>0){
    if(this.proData[0].industry.name){
      this.industryCategory=this.proData[0].industry.name;
    }
  }
    if (this.industryCategory) {
      this.breadcrumb.push(this.industryCategory);
    }
    if (op.get(this.qp, "category")) {
      const getCat: any =
        (this.selectedCategory && this.selectedCategory.name) ||
        this.selectedCategory;
      if (getCat) {
        this.breadcrumb.push(getCat);
      }
      const zipCode = op.get(this.qp, "zipcode");
      if (getCat && zipCode && !op.get(this.qp, "location.zip")) {
        this.breadcrumb.push(zipCode);
      }
    }
    // if (op.get(this.qp, "category")) {
    //   const getCat: any = this.selectedCategory;
    //   if (getCat) {
    //     this.breadcrumb.push(getCat.name);
    //     if (getCat) {
    //       this.breadcrumb.push(getCat.zipCode)
    //     }
    //   }
    // }

    if (op.get(this.qp, "location")) {
      if (op.get(this.qp, "location.city")) {
        let loc = op.get(this.qp, "location.city");
        if (op.get(this.qp, "location.st")) {
          loc += "-" + op.get(this.qp, "location.st");
        }

        if (loc != "" && loc != null) {
          this.breadcrumb.push(loc);
        }
      }
      if (
        op.get(this.qp, "location.zip") &&
        op.get(this.qp, "location.zip") != "" &&
        op.get(this.qp, "location.zip") != null
      ) {
        this.breadcrumb.push(op.get(this.qp, "location.zip"));
      }
    }
    this.makeSearchTitle();
  }

  public searchStrEvent() {
    this.searchStrChange
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => {
        this.findProviders();
      });
  }

  public locationChangeEvent() {
    this.locationChange
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((value) => {
        this.qp.searchLocation = value;
        this.getLocations();
      });
  }
  async getLocations() {
    try {
      if (this.qp.searchLocation || this.qp.location) {
        this.locations = await this.proUserService.getLocations({
          searchStr: this.qp.location
            ? this.qp.location
            : this.qp.searchLocation,
        });
      }
      if (this.locations) {
        this.qp.location = op.get(this.locations, "0");
        // this.makeBreadcrumb();
      }
      console.log(784);
      this.showResult = false;
      const proData: any = await this.proUserService.findProviders(
        this.getQP(),
        true
      );
      this.showResult = true;
      this.proData = op.get(proData, "data.0.data", []);
      this.proMetaData = op.get(proData, "data.0.metadata.0");
      // this.getFollowingFollowers();
      this.numberOfPages = Math.ceil(
        this.proMetaData ? this.proMetaData.total : 0 / 12
      );
      this.numberOfPagesArray = [];
      for (let i = 0; i < this.numberOfPages; i++) {
        this.numberOfPagesArray.push(i + 1);
      }
    } catch (e) {
      this.locations = [];
      console.error("FindProsDetailsComponent -> getLocations", e);
    }
  }

  updateActivatedRoute(queryParams: any) {
    delete queryParams.page;
    if (this.industryCategory) {
      queryParams.industryCategory = this.industryCategory;
    }
    if (queryParams.insurance) {
      if (queryParams.insurance.name) {
        queryParams.insurance = queryParams.insurance.name;
      }
    }
    if (queryParams.rating) {
      if (queryParams.rating.name) {
        queryParams.rating = queryParams.rating.value;
      }
    }
    if (queryParams.category) {
      if (queryParams.category._id) {
        queryParams.category = queryParams.category._id;
      }
    }
    if (queryParams.location && queryParams.location.city) {
      queryParams.location = queryParams.location.city;
    }
    if (queryParams.location && queryParams.location.zipcode) {
      queryParams.zipcode = queryParams.location.zipcode;
    }
    if (queryParams.office_type && queryParams.office_type === "all") {
      queryParams.office_type = undefined;
      this.qp.office_type = undefined;
    }
    const url: any = this.router.createUrlTree([], {
      relativeTo: this.activatedRoute,
      queryParams,
    });
    this.router.navigateByUrl(url.toString());
  }

  // getPros() {
  //   this.store
  //     .select("pro")
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe(async (res) => {
  //       if (
  //         op.get(res, "pros") &&
  //         this.selectedCategory == undefined &&
  //         this.qp.searchString == undefined
  //       ) {
  //         this.proData = op.get(res, "pros");
  //         // this.getFollowingFollowers();
  //       }
  //       this.proData = op.get(res, "pros");
  //     });

  // }

  async findResult() {
    // this.qp.page++;
    console.log(862)
    const resp: any = await this.proUserService.findProviders(this.getQP());
    const data: any = op.get(resp, "data.0.data", []);
  }

  async scrollHandler($event: any) {
    if ($event.isReachingBottom && !this.isScrollChange) {
      this.isScrollChange = true;
      this.qp.page++;
      console.log(871)
      const resp: any = await this.proUserService.findProviders(this.getQP());
      const data: any = op.get(resp, "data.0.data", []);
      if (!data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
    }
  }

  private getQP() {
    // this.qp.city = op.get(this.qp, "location.city");
    // this.qp.state = op.get(this.qp, "location.state");
    if (op.get(this.qp, "category._id")) {
      this.selectedCategory = this.qp.category;
      this.qp.category = op.get(this.qp, "category._id");
    }
    this.qp.zipcode = op.get(this.qp, 'searchLocation') ||
      op.get(this.qp, "location.zipCode") ||
      op.get(this.qp, "location.zip") ||
      this.qp.zipcode;
    // this.qp.zipcode ? '' : this.qp.zipcode = this.qp.searchLocation;
    this.makeBreadcrumb();
    if (this.isFilterUpdated) {
      var count = 0;
      Object.entries(this.qp).forEach((val) => {
        if (val.length > 0) {
          if (val[1] != undefined && val[0] != "page" && val[1] != "") {
            count++;
          }
        }
      });
      this.filterCount = count;
    }
    const queryParams: any = _.pickBy(this.qp, _.identity);
    if (queryParams.office_type && queryParams.office_type === "all") {
      queryParams.office_type = undefined;
      this.qp.office_type = undefined;
    }
    // change servicegroup category map by nishant on 5/10/2022.EWO-1984.
    delete queryParams.location;
    delete queryParams.searchTitle;
    delete queryParams.customisedSearch;
    delete queryParams.searchLocation;
    // delete queryParams.oldSearchString;
    return queryParams;
  }

  async findCategories() {
    try {
      const response: any = await this.proUserService.getCategories();
      if (response) {
        this.categoriesList = response;
      }
    } catch (e) {
      console.error("ProviderFilterComponent -> getCategories", e);
    }
  }

  async findProviders() {
    this.isLoading = true;
    this.showResult = false;
    try {
      this.isScrollChange = false;
      this.qp.page = 1;
      const proData: any = await this.proUserService.findProviders(
        this.getQP(),
        true
      );
      this.showResult = true;
      this.proData = op.get(proData, "data.0.data", []);
      this.proMetaData = op.get(proData, "data.0.metadata.0");
      this.numberOfPages = Math.ceil(
        this.proMetaData ? this.proMetaData.total : 0 / 12
      );
      this.numberOfPagesArray = [];
      for (let i = 0; i < this.numberOfPages; i++) {
        this.numberOfPagesArray.push(i + 1);
      }
      if ( this.selectedCategory == undefined || this.selectedCategory._id != this.qp.category) {
          this.selectedCategory = this.getCategory(this.qp.category) && this.getCategory(this.qp.category).name;
        }
      this.isLoading = false;
      this.updateActivatedRoute(this.getQP());
    } catch (e) {
      console.error("FindProsDetailsComponent -> findProviders", e);
      this.isLoading = false;
    }
  }
  public removeQP(key: string) {
    console.log(key, 'key')
    if (key === "category") {
      this.warningPopup = {
        type: key,
        title: "Start a new search?",
        description: "Go to the Find Pros home page",
        leftBtn: "Cancel",
        rightBtn: "Continue",
      };
      this.isShowWarningPopup = true;
      return;
    }

    if (key === "location") {
      this.openDialog(key);
      return;
    }

    if (key === "location") {
      delete this.qp["radius"];
    }
    if (key === "searchString") {
      delete this.qp["oldSearchString"];
    }
    delete this.qp[key];
    this.findProviders();
  }

  public suggestValue: any = [];

  isMisspelled(str: any) {
    if (!str) return true;
    this.newSearchString = [];
    this.newSearchString.push(str);
    if (this.dictionary) {
      let wordResp = this.dictionary.checkAndSuggest(str);
      this.suggestValue = wordResp.suggestions;
      // this.proUserService.prosSearch(wordResp.suggestions[0], this.qp.zipcode).then((res:any) => {
      //   res.map((ele:any) => {
      //     // const categoriesArr = ['category','business','service','solution']
      //     const categoriesArr = ['category']
      //     if(categoriesArr.includes(ele.category)){
      //       ele.results.map((resp:any) => {
      //         let predictiveResult = []
      //         if(!this.suggestValue.includes(resp.name)){
      //           predictiveResult.push(resp.name)
      //           this.suggestValue = [ wordResp.suggestions[0],...predictiveResult ]
      //         }
      //       })
      //     }
      //   });
      // });
      if (wordResp.suggestions.length > 0) {
        // wordResp.suggestions.sort();
        // this.proUserService.prosSearch(str,this.qp.zipcode).then((val : any)=>{
        //   val.forEach((res) => {
        //     if(res.category == "category"){
        //      this.newSearchString = res.results;
        //     }
        //   })
        // });
        if (this.newSearchString.length < 2) {
          this.newSearchString = [];
          // this.newSearchString = wordResp.suggestions;
          // this.proUserService.prosSearch(wordResp.suggestions[0],this.qp.zipcode).then((val : any)=>{
          //   val.forEach((res) => {
          //     if(res.category == "category"){
          //      this.newSearchString = res.results;
          //     }
          //   })
          // })
        }
      }
      return wordResp.misspelled;
    }
    return false;
  }

  BackToFindPros() {
    this.filterService.location = {};
    this.router.navigate(["/find-pros"]);
  }

  onBreadCrumbClick(evt) { }
  loadNewSearch(category) {
    let queryParams = this.getQP();
    queryParams.searchString = this.newSearchString
      ? this.newSearchString
      : this.proCategories.find((o: any) => o._id === category).name;
    this.updateActivatedRoute(queryParams);
  }
  loadNewSearchFromSuggestion(category) {
    let queryParams = this.getQP();
    // queryParams.searchString = category;
    queryParams.category = category.param;
    this.updateActivatedRoute(queryParams);
  }
  ngOnDestroy() {
    console.log('ngOnDestroy called')
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
    // clear pros list from store
    this.store.dispatch(
      new GetProsAction({
        resetState: true,
      })
    );
    localStorage.removeItem("changedFilterZip");
  }
  async getSelectedUserName(username) {
    this.selectedUser = await this._userService.getUserByUserName(username);
  }
  contact() {
    if (!this.currentUser) {
      this.SignUpDialogService.openModal(true);
    } else {
      this.currentUser["receiverUser"] = this.selectedUser;
      this.contactUsDialogService.openContactUsModal(this.currentUser);
    }
  }
  userdata = {
    zipcode: "",
  };

  getNextMediaBookImageData(ind) {
    const nextItem = this.carousel.length === ind + 1 ? 0 : ind + 1;
  }

  public showPrevImage(): void {
    this.index += 1;
  }
  public showNextImage(): void {
    this.index -= 1;
  }

  public showNextSlides(index: number, slide: number): void {
    this.currentIndex = index + slide;
  }
  public showPreviousSlides(index: number, slide: number): void {
    this.currentIndex = index - slide;
  }

  public showLivePrevSlides(index: number, slide: number): void {
    this.liveIndex = index - slide;
  }
  public showLiveNextSlides(index: number, slide: number): void {
    this.liveIndex = index + slide;
  }

  public async pageChange(page: number) {
    this.qp.page = page;
    this.checkPaginationLength();
    console.log(1112)
    const resp: any = await this.proUserService.findProviders(
      this.getQP(),
      true
    );
    // window.scrollTo({top: 0, left: 0, behavior: 'instant'});
    const options: any = {
      top: 0,
      left: 0,
      behavior: 'smooth'
    }
    //window.scrollTo(options);
    window.scroll(options);
    this.proData = op.get(resp, "data.0.data", []);
    // window.scrollTo(0, 0);
    // this.getFollowingFollowers(); //remove if already calling from this.getPros();
  }

  public checkPaginationLength() {
    //   if(this.numberOfPagesArray.length > 7){
    //     this.numberOfPagesArray=[];
    //     this.numberOfPagesArray.push(1,2,3,4,5,'...',this.numberOfPages);
    //   }else{
    //     // if(this.qp.page<=5){
    //       this.numberOfPagesArray=[];
    //       for(let i=0;i<this.numberOfPages;i++){
    //         this.numberOfPagesArray.push(i+1);
    //       }
    //       // this.numberOfPagesArray=[1,2,3,4,5,6,7,8,9,10,11,12];
    //       return this.numberOfPagesArray;
    //     }
    //   // }
  }

  changekeyword(value) {
    if (value == "") {
      this.selectedCommonSearch = "";
      this.checkbox = "check4";
      this.selectedCategory = undefined;
    } else {
      this.category = new Observable((observer: any) => {
        observer.next(value);
      }).pipe(
        switchMap((query: string) => {
          if (query) {
            // using github public api to get users by name
            return this.proUserService.prosSearch(value, "");
          }
          return of([]);
        })
      );
      this.category.subscribe((val) => {
        val.forEach((item) => {
          this.categoriesList = [];
          if (item.category != "Business") {
            item.results.forEach((val) => {
              this.categoriesList.push({
                name: val.name,
                _id: val.slug,
              });
            });
          }
        });
      });
    }
  }

  onSelectMb(event: any): void {
    this.selectedCategory = event.name;
  }

  onOfficeTypeChange(type) {
    if (this.officeType === type) {
      this.qp.office_type = undefined;
      this.officeType = undefined;
    } else {
      this.qp.office_type = type;
      this.officeType = type;
    }
    this.findProviders();
  }

  selectLocation(val) {
    if (this.selectedLocation == val.city) {
      this.selectedLocation = undefined;
      this.qp.location = undefined;
    } else {
      this.selectedLocation = val.city;
      this.qp.location = val.city;
      this.qp.zipcode = val.zip;
    }
    this.findProviders();
  }

  setSearchRadius(val: string) {
    if (this.searchRadius == val) {
      this.searchRadius = undefined;
      // this.selectedData['radius'] = undefined;
      this.qp.radius = undefined;
    } else {
      this.searchRadius = val;
      this.qp.radius = val;
    }
    // this.findProviders();
  }

  selectInsurancePlan(val) {
    if (this.selectedInsurance) {
      if (this.selectedInsurance == val.name) {
        this.selectedInsurance = undefined;
        this.qp.insurance = undefined;
      } else {
        this.selectedInsurance = val.name;
        this.qp.insurance = val.name;
      }
    } else {
      this.selectedInsurance = val.name;
      this.qp.insurance = val.name;
    }
    this.findProviders();
  }

  selectRating(rating) {
    if (this.ratingCheckbox) {
      if (this.ratingCheckbox.value == rating.value) {
        this.ratingCheckbox = undefined;
        this.qp.rating = undefined;
      } else {
        this.ratingCheckbox = rating;
        this.qp.rating = rating;
      }
    } else {
      this.ratingCheckbox = rating;
      this.qp.rating = rating;
      // this.selectedData['rating'] = rating;
    }
    this.findProviders();
  }

  selectPrice(price) {
    // if (!price) return;
    if (this.priceCheckbox == price.value) {
      this.priceCheckbox = undefined;
      this.qp.price = undefined;
    } else {
      this.priceCheckbox = price.value;
      this.qp.price = price.value;
    }
    this.findProviders();
  }

  // onProviderTypeChange(event) {
  //   if(this.priceCheckbox == event.value) {
  //     this.priceCheckbox = undefined;
  //     this.qp.providerType = undefined;
  //   } else {
  //     this.priceCheckbox = event;
  //     this.qp.providerType = event
  //   }
  //   this.findProviders();
  // }

  // public getFollowingFollowers(): void {
  //   this.proData.map(async (element) => {
  //     let response: any = await this._userService.getFollowerFollowingCount(element.user.username)
  //     element.user.followers = response && response.data && response.data.follower;
  //     element.user.following = response && response.data && response.data.following;
  //     return element;
  //   })
  // }

  onPopupAction(key: "location" | "category") {
    if (key === "category") {
      this.router.navigate(["/find-pros"]);
    } else {
      this.locationDropdown.open();
    }
    this.isShowWarningPopup = false;
  }

  async getCategoryById(category: any) {
    try {
      const response: any = await this.proUserService.getCategories();
      if (response && response.length > 0) {
        // console.log(response);
        this.categoriesList = response;
        let catName = this.categoriesList.find((o: any) => o._id === category);
        if (catName) {
          this.selectedCategory = catName;
          // return catName.name;
        } else {
          let cat = this.categoriesList.find((o: any) => o.name === category);
          if (cat) {
            this.selectedCategory = cat;
            // return cat;
          } else {
            const trandingSearch = JSON.parse(localStorage.getItem('trandingSearch'));
            this.selectedCategory = trandingSearch.find((o: any) => o.param == category).text;
            console.log(this.selectedCategory , 'selectedCategory')
            // return category;
          }
        }
      }
    } catch (e) {
      console.error("ProviderFilterComponent -> getCategories", e);
    }
  }

  showCategoryMapsfn() {
    localStorage.setItem('showCategoryMaps', 'false');
  }

  ngAfterViewInit(): void {
    this.cdr.detectChanges();
  }

  disableTooltip(index, elementRef){
    const element = elementRef.children[index].children[0];
    return element.offsetWidth >= element.scrollWidth;
  }
}
