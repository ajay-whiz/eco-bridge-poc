import { take, takeUntil, tap, filter } from 'rxjs/operators';
import { getCommaSeparetedConditions, getCommaSeparetedService } from './../../../../store/selector/user.selector';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { Store } from "@ngrx/store";
import { Observable, Subject } from "rxjs";
import * as _ from "lodash";
import * as op from "object-path";

import { MediaBookService } from "../../../../_services/media-book/media-book.service";
import { PRO_USER_ROLES } from "../../../../constant";
import { ActivatedRoute, Router } from "@angular/router";
import { DomSanitizer } from "@angular/platform-browser";
import { getConditionsTreated, getServices, showTitleForConditions, showTitleForservices } from "../../../../store/selector/user.selector";
import { TabsetComponent } from 'ngx-bootstrap/tabs';

@Component({
  selector: "app-pro-user-view-profile",
  templateUrl: "./pro-user-view-services.component.html",
  styleUrls: ["./pro-user-view-services.component.scss"],
  standalone:false
})

export class ProUserViewServicesComponent implements OnInit, OnDestroy {
  @ViewChild('serviceTable', { read: ElementRef }) public serviceTable: ElementRef<any>;
  @ViewChild('conditionTable', { read: ElementRef }) public conditionTable: ElementRef<any>;
  @ViewChild('problemTreatedTable', { read: ElementRef }) public problemTreatedTable: ElementRef<any>;

  disableSwitching: boolean;
  @ViewChild('tabset') tabset: TabsetComponent;

  ngAfterViewInit(){
    console.log(this.tabset?.tabs);
  }

  goto(id){
    this.tabset.tabs[id].active = true;
  }

  readonly DEFAULT_CONDITION_TITLE = "default@@condition@@Title@@";
  readonly DEFAULT_SERVICE_TITLE = "default@@service@@Title@@";

  public isReadMore: any = false;
  public currentUser: any;
  public user: any;
  public destroy$: any = new Subject<any>();
  public mediaBookList: any[];
  public proUser: any;
  public business: any;
  public location: any;
  public coverImage: any = "";
  public proUserRoles: any = PRO_USER_ROLES;
  public instructions =
    "Click on the above image to visit the About Us Mediabook and upload a new image (for e.g. your team).";
  public selectedLoc: any;
  public locationId: any;
  public aboutUs: any;
  public showMore = false;
  displayedServiceColumns = [];
  displayedConditionColumns = [];
  public Testimonial: any
  serviceDataSource: any = [];
  conditionDataSource: any = [];

  problemDataSource: any = [
    { faceSkin: 'IPL PHOTOFACIAL', injectables: 'BOTOX COSMETIC', bodyTreatment: 'NON-SURGICAL MOMMY MAKEOVER', spaWellness: 'DETOX SERVICES' },
    { faceSkin: 'MICRONEEDLING', injectables: 'JEUVEAU', bodyTreatment: 'FORMA SKIN TIGHTENING & CONDITIONING', spaWellness: 'VITAMIN INFUSION' },
    { faceSkin: 'IPL PHOTOFACIAL', injectables: 'DYSPORT', bodyTreatment: 'BODY FX, BODY SCULPTING AND SHAPING', spaWellness: 'FACIALS' },
    { faceSkin: 'IPL ACNE CLEARING', injectables: 'DERMAL FILLERS', bodyTreatment: 'LEG VEIN TREATMENT AND LEG BEAUTIFICATION', spaWellness: 'IPL PHOTOFACIAL' },
    { faceSkin: 'THREAD LIFT', injectables: 'PRP SKIN REJUVENATION', bodyTreatment: 'CELLULITE TREATMENT AND WRINKLE REMOVAL', spaWellness: 'HCG MEDICAL WEIGHT LOSS' },
    { faceSkin: 'SKINDUCTION FACIAL', injectables: 'PRP HAIR RESTORATION', bodyTreatment: 'LASER HAIR REMOVAL AND SMOOTHENING', spaWellness: 'WAXING' },
    { faceSkin: 'CHEMICAL PEELS', injectables: 'PRP HAIR RESTORATION', bodyTreatment: 'VAGINAL REJUVENATION AND YOUTH RESTORATION', spaWellness: 'INITIAL' },
    { faceSkin: 'MORPHEUS 8', injectables: 'SCALP MICROPIGMENTATION', bodyTreatment: 'EVOLVE TONE AND MUSCLE RESTORATION', spaWellness: '' },
  ];
  rightScrollServiceTable: number;
  leftScrollServiceTable: number = 0;
  rightScrollConditionTable: number;
  leftScrollConditionTable: number = 0;
  leftScrollProblemTable: number;
  rightScrollProblemTable: number;
  serviceHeaderList: any = [];
  selectedServiceType: any = '';
  selectedConditionType: any = '';

  // Declare properties with definite assignment assertions
  services$!: Observable<any>;
  isShowTitleForConditions$!: Observable<any>;
  isShowTitleForservices$!: Observable<any>;
  conditionsTreated$!: Observable<any>;
  getCommaService$!: Observable<any>;
  getCommaConditions$!: Observable<any>;

  constructor(
    private activatedRoute: ActivatedRoute,
    private store: Store<any>,
    private router: Router,
    private mediaBookService: MediaBookService,
    public sanitizer: DomSanitizer,
  ) {
    // Initialize store-dependent properties after store is injected
    this.services$ = this.store.select(getServices).pipe(
      takeUntil(this.destroy$),
      tap((data) => {
        data = data.filter((res: any) => {
          return res?.service?.commaValue == false
        });
        const headersData = data.filter((v, i, a) => a.indexOf(v) === i && v.header)

        let totalRows = data.filter((s) => s.col === 0);

        headersData.forEach((col, i) => {
          const row = data.filter((s) => s.col === i);
          if (row.length > totalRows.length) totalRows = row;
        });

        const arr = [];
        const obj = headersData.reduce((accumulator, value) => {
          return { ...accumulator, [value.service.name || this.DEFAULT_SERVICE_TITLE + value.col]: { col: value.col } };
        }, {});
        let headerArr: any[] = headersData.map(ele => ele.service.name || this.DEFAULT_SERVICE_TITLE + ele.col)
        this.displayedServiceColumns = headerArr;
        totalRows.forEach((r, i) => {
          if (i === 0) return;
          const singleRow = data.filter((s) => s.row === i);
          const temp = { ...obj };
          Object.keys(obj).forEach((key) => {
            const cellValue = singleRow.find(
              (value) => value.col === obj[key].col
            );
            temp[key] = cellValue ? cellValue.service.name : "";
          });
          arr.push(temp);
        });
        this.serviceDataSource = arr;
      })
    );

    this.isShowTitleForConditions$ = this.store.select(showTitleForConditions).pipe(takeUntil(this.destroy$));
    this.isShowTitleForservices$ = this.store.select(showTitleForservices).pipe(takeUntil(this.destroy$));

    this.conditionsTreated$ = this.store.select(getConditionsTreated).pipe(
      takeUntil(this.destroy$),
      tap((data) => {
        data = data.filter((res: any) => {
          return res?.solution?.commaValue == false
        });
        const headersData = data.filter((v, i, a) => a.indexOf(v) === i && v.header);

        let totalRows = data.filter((s) => s.col === 0);

        headersData.forEach((col, i) => {
          const row = data.filter((s) => s.col === i);
          if (row.length > totalRows.length) totalRows = row;
        });

        const arr = [];
        const obj = headersData.reduce((accumulator, value) => {
          return { ...accumulator, [value.solution.name || this.DEFAULT_CONDITION_TITLE + value.col]: { col: value.col } };
        }, {});
        let headerArr: any[] = headersData.map(ele => ele.solution.name || this.DEFAULT_CONDITION_TITLE + ele.col)
        this.displayedConditionColumns = headerArr;
        totalRows.forEach((r, i) => {
          if (i === 0) return;
          const singleRow = data.filter((s) => s.row === i);
          const temp = { ...obj };
          Object.keys(obj).forEach((key) => {
            const cellValue = singleRow.find(
              (value) => value.col === obj[key].col
            );
            temp[key] = cellValue ? cellValue.solution.name : "";
          });
          arr.push(temp);
        });
        this.conditionDataSource = arr;
      })
    );

    this.getCommaService$ = this.store.select(getCommaSeparetedService).pipe(takeUntil(this.destroy$));
    this.getCommaConditions$ = this.store.select(getCommaSeparetedConditions).pipe(takeUntil(this.destroy$));

    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (params: any) => {
        this.locationId = op.get(params, "locId");
        await this.updateLocationData();
      });
  }

  servicetable() {
    this.router.navigate(['/pro/account/business-profile'], { fragment: "servicetable" });
  }

  conditiontable(){
    this.router.navigate(['/pro/account/business-profile'], { fragment: "conditiontable" });
  }
  
  ngOnInit() {
    console.log('ProUserViewProfileModule')
    this.getUserByUserName();

    // setTimeout(() => {
    //   this.leftScrollServiceTable = this.serviceTable.nativeElement.scrollLeft;
    //   this.rightScrollServiceTable = this.serviceTable.nativeElement.scrollWidth - this.serviceTable.nativeElement.scrollLeft - this.serviceTable.nativeElement.offsetWidth;

    //   this.leftScrollProblemTable = this.problemTreatedTable && this.problemTreatedTable.nativeElement ? this.problemTreatedTable.nativeElement.scrollLeft : 0;
    //   this.rightScrollProblemTable = (this.problemTreatedTable && this.problemTreatedTable.nativeElement ? this.problemTreatedTable.nativeElement.scrollWidth : 0) - (this.problemTreatedTable && this.problemTreatedTable.nativeElement ? this.problemTreatedTable.nativeElement.scrollLeft : 0) - (this.serviceTable && this.serviceTable.nativeElement ? this.serviceTable.nativeElement.offsetWidth : 0);
    // }, 0)
  }

  readMore() {
    // this.isReadMore = !this.isReadMore;
    this.isReadMore = this.showMore = !this.isReadMore;
    if (this.isReadMore) {
      setTimeout(() => {
        this.handleTableArrows();
      }, 2000);
    }
  }
  getUserByUserName() {
    this.store
      .select("user")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.user && res.user.data) {
          this.user = res.user.data;
          this.coverImage = op.get(this.user, "about_us_image")
            ? op.get(this.user, "about_us_image")
            : this.getImgForEmptyMB("About Us");
          this.getLoginUser();
          this.getProUser();
        }
      });
  }

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        this.getMediaBooks();
      });
  }

  getProUser() {

    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$), take(1))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.business = op.get(res.proUser, "business");
          this.showCommaOrTable(this.business);
          this.updateLocationData();
        }
      });
  }

  showCommaOrTable(business: any){
    if( !business ) return;
    this.selectedServiceType = business?.locations?.[0]?.location?.csv_services_option;
    this.selectedConditionType = business?.locations?.[0]?.location?.csv_conditions_option;

    // checking for old user
    if(this.selectedServiceType == undefined) {
      this.selectedServiceType = business?.locations[0]?.location?.csv_services?.length > 0 ? 'csv' : (business?.locations?.[0]?.location?.services?.length > 0 ? 'table' : '');
    }
    if(this.selectedConditionType == undefined){
      this.selectedConditionType = business?.locations[0]?.location?.csv_conditions?.length > 0 ? 'csv' : (business?.locations?.[0]?.location?.conditions_treated?.length > 0 ? 'table' : '');
    }
  }

  updateLocationData() {
    const bLocation: any = op.get(this.business, "locations", []);
    this.Testimonial = op.get(this.business, "testimonials", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.location = op.get(this.selectedLoc, "location");
    if(this.location){
      // white space issue by nishant on 13/09/2022.EWO-2676 
      this.location.description = this.location?.description?.replaceAll('\n', '<div class="desc_space"></div>')
      this.location.history  = this.location?.history?.replaceAll('\n', '<div class="desc_space"></div>')
      this.location.about_services  = this.location?.about_services?.replaceAll('\n', '<div class="desc_space"></div>')
      this.location.diff_services  = this.location?.diff_services?.replaceAll('\n', '<div class="desc_space"></div>')
      this.location.about_solutions = this.location?.about_solutions?.replaceAll('\n', '<div class="desc_space"></div>')
      this.location.hours = this.location?.hours?.replaceAll('\n', '<div class="desc_space"></div>')
    }
    if(this.Testimonial != undefined && this.Testimonial.length > 0){
      this.Testimonial[0].testimonial = this.Testimonial && this.Testimonial[0].testimonial.replaceAll('\n', '<div class="desc_space"></div>')
    }
  }

  handleTableArrows() {
    setTimeout(() => {
      this.rightScrollServiceTable = this.serviceTable.nativeElement.scrollWidth - this.serviceTable.nativeElement.scrollLeft - this.serviceTable.nativeElement.offsetWidth;
      this.leftScrollServiceTable = this.serviceTable.nativeElement.scrollLeft;
    }, 200);
    setTimeout(() => {
      this.rightScrollConditionTable = this.conditionTable.nativeElement.scrollWidth - this.conditionTable.nativeElement.scrollLeft - this.conditionTable.nativeElement.offsetWidth;
      this.leftScrollConditionTable = this.conditionTable.nativeElement.scrollLeft;
    }, 200);
  }
  navigateToAboutUs() {
    //console.log("this is anup")
    // console.log(this);
    console.log(this.user.username);
    if (op.get(this.aboutUs, "_id")) {
      this.router.navigate([
        `/pro/manage-media/${this.user.username}/mediabooks/${op.get(
          this.aboutUs,
          "_id"
        )}/items`,
      ]);
    }
  }

  async getMediaBooks() {
    const userID: any =
      this.currentUser &&
      this.user &&
      this.currentUser.username !== this.user.username &&
      this.user._id;
    await this.mediaBookService.getMediaBookList(1, userID, true);
    this.store
      .select("mediaBook")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.list) {
          this.aboutUs = _.find(res.list, function (resp) {
            return resp.name === "About Us";
          });
          const sortedItems = _.sortBy(res.list, function (resp) {
            return resp.default ? 0 : 1;
          });
          this.mediaBookList = sortedItems.map((o: any) => {
            if (_.isObject(o.created_by)) {
              o.shared = o.created_by._id !== (this.user && this.user._id);
            } else {
              o.shared = o.created_by !== (this.user && this.user._id);
            }
            return o;
          });
        }
      });
  }

  getImgForEmptyMB(name?: string) {
    let URL: string;
    switch (name) {
      case "Saved Items":
        URL = "assets/img/mediabook/saved-items-mediabook.png";
        break;
      case "Uploaded Items":
        URL = "assets/img/mediabook/uploaded-items-mediabook.png";
        break;
      case "About Us":
        URL = "assets/img/mediabook/about-us.png";
        break;
      default:
        URL = "assets/img/mediabook/new-mediabook.png";
    }
    return `${URL}`;
  }

  leftClick(tableName: 'service' | 'condition' | 'problem') {
    if (tableName == 'service') {
      this.serviceTable.nativeElement.scrollTo({ left: (this.serviceTable.nativeElement.scrollLeft - 150), behavior: 'smooth' });
      setTimeout(() => {
        this.rightScrollServiceTable = this.serviceTable.nativeElement.scrollWidth - this.serviceTable.nativeElement.scrollLeft - this.serviceTable.nativeElement.offsetWidth;
        this.leftScrollServiceTable = this.serviceTable.nativeElement.scrollLeft;
      }, 200)
    } else if (tableName === 'condition') {
      this.conditionTable.nativeElement.scrollTo({ left: (this.conditionTable.nativeElement.scrollLeft - 150), behavior: 'smooth' });
      setTimeout(() => {
        this.rightScrollConditionTable = this.conditionTable.nativeElement.scrollWidth - this.conditionTable.nativeElement.scrollLeft - this.conditionTable.nativeElement.offsetWidth;
        this.leftScrollConditionTable = this.conditionTable.nativeElement.scrollLeft;
      }, 200)
    } else {
      this.problemTreatedTable.nativeElement.scrollTo({ left: (this.problemTreatedTable.nativeElement.scrollLeft - 150), behavior: 'smooth' });
      this.rightScrollProblemTable = this.problemTreatedTable.nativeElement.scrollWidth - this.problemTreatedTable.nativeElement.scrollLeft - this.problemTreatedTable.nativeElement.offsetWidth;
      this.leftScrollProblemTable = this.problemTreatedTable.nativeElement.scrollLeft;
    }
  }

  rightClick(tableName: 'service' | 'condition' | 'problem') {
    if (tableName == 'service') {
      this.serviceTable.nativeElement.scrollTo({ left: (this.serviceTable.nativeElement.scrollLeft + 150), behavior: 'smooth' });
      setTimeout(() => {
        this.rightScrollServiceTable = this.serviceTable.nativeElement.scrollWidth - this.serviceTable.nativeElement.scrollLeft - this.serviceTable.nativeElement.offsetWidth;
        this.leftScrollServiceTable = this.serviceTable.nativeElement.scrollLeft;
      }, 200);
    } else if(tableName === 'condition') {
      this.conditionTable.nativeElement.scrollTo({ left: (this.conditionTable.nativeElement.scrollLeft + 150), behavior: 'smooth' });
      setTimeout(() => {
        this.rightScrollConditionTable = this.conditionTable.nativeElement.scrollWidth - this.conditionTable.nativeElement.scrollLeft - this.conditionTable.nativeElement.offsetWidth;
        this.leftScrollConditionTable = this.conditionTable.nativeElement.scrollLeft;
      }, 200);

    } else {
      this.problemTreatedTable.nativeElement.scrollTo({ left: (this.problemTreatedTable.nativeElement.scrollLeft + 150), behavior: 'smooth' });
      this.rightScrollProblemTable = this.problemTreatedTable.nativeElement.scrollWidth - this.problemTreatedTable.nativeElement.scrollLeft - this.problemTreatedTable.nativeElement.offsetWidth;
      this.leftScrollProblemTable = this.problemTreatedTable.nativeElement.scrollLeft;
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
  showme: boolean = false;
  button1: boolean;
  button2: boolean;
  showMoreText() {
    this.showMore = true;
  }
  showMoreTextLess() {
    this.showMore = false;
  }

  onWindowScroll(tableName: 'service' | 'condition' | 'problem'){
    if(tableName == 'service'){
      const scrollLeft = this.serviceTable.nativeElement.scrollLeft;
      const scrollWidth = this.serviceTable.nativeElement.scrollWidth;
      const offsetWidth = this.serviceTable.nativeElement.offsetWidth;

      this.leftScrollServiceTable = scrollLeft;
      this.rightScrollServiceTable = scrollWidth - scrollLeft - offsetWidth;
    }
    if(tableName == 'condition'){
      const scrollLeft = this.conditionTable.nativeElement.scrollLeft;
      const scrollWidth = this.conditionTable.nativeElement.scrollWidth;
      const offsetWidth = this.conditionTable.nativeElement.offsetWidth;

      this.leftScrollConditionTable = scrollLeft;
      this.rightScrollConditionTable = scrollWidth - scrollLeft - offsetWidth;
    }
    if(tableName == 'problem'){
      const scrollLeft = this.problemTreatedTable.nativeElement.scrollLeft;
      const scrollWidth = this.problemTreatedTable.nativeElement.scrollWidth;
      const offsetWidth = this.problemTreatedTable.nativeElement.offsetWidth;
      
      this.leftScrollProblemTable = scrollLeft;
      this.rightScrollProblemTable = scrollWidth - scrollLeft - offsetWidth;
    }
  }
  // toggleme(){
  //   this.showme=!this.showme;
  // }
}
