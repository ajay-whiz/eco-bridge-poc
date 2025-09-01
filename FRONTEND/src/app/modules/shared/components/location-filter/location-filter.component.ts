import { map, debounceTime } from 'rxjs/operators';
import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AppState } from '../../../../app.state';
import { CustomFilterService } from '../../services/custom-filter.service';
import { LocationFiltertOptionModal } from '../../services/custom-filter.service';
import * as _ from "lodash";
import * as op from "object-path";
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-location-filter',
  templateUrl: './location-filter.component.html',
  styleUrls: ['../filter.style.scss', './location-filter.component.scss'],
  standalone:false
})
export class LocationFilterComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('scrollOptionsDiv', { static: true }) private myScrollContainer: ElementRef;
  @ViewChild('searchInput', {static: true}) private locationSearchInput: ElementRef;

  @Input() searchRadius: string;
  @Input() selectedLocation: any;

  @Output() selectLocation = new EventEmitter();
  @Output() setSearchRadius = new EventEmitter();
  @Output() detailsPage = new EventEmitter();

  public locationList: any[] = [];
  public destroy$: any = new Subject<any>();

  lastAddedListIndex = 0;
  optionsSubArray = [];

  // location: { zip: string, state: string, city: string } = { zip: '', state: '', city: '' };

  filterOptions: LocationFiltertOptionModal = {
    searchStr: '',
    radius: "5",
    sort_by: 'area_land',
    sort_order: 'desc',
  }

  // allOptions: any[] = [];

  public searchKeyword: string = '';

  locationSearchList$: Observable<any> = of([]);
  public currentUser: any;

  public userZipcode: any;

  private flagToPreventDuplicateApiCall: boolean = false;
  public outSideArea: boolean = false;
  public invalidZip: boolean = false;
  searchText = new Subject<any>();
  public $searchText = this.searchText.asObservable();
  public cancel$: any = new Subject<any>();
  showResult: boolean = true;
  


  constructor(
    public filterService: CustomFilterService,
    private store: Store<AppState>,
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit() {
    this.getProUser();
    this.$searchText.subscribe((res) => {
      this.cancel$.next();
      this.cancel$.complete();
      this.cancel$ = new Subject();
      this.startSearchingLocation(res)
    })
  }

  async getCityList() {
    try{
      if (this.searchRadius) {
        if(this.searchRadius === 'Anywhere') {
          this.filterOptions.limit = '1000';
          this.filterOptions.sort_by = 'population';
          this.filterOptions.page = '1';
          this.filterOptions.group_by = 'city';
          delete this.filterOptions.searchStr;
          delete this.filterOptions.radius;
        } else {
          delete this.filterOptions.sort_by;
          delete this.filterOptions.group_by;
          delete this.filterOptions.page;
          delete this.filterOptions.limit;
          this.filterOptions.sort_by = 'population';
          this.filterOptions.searchStr = this.searchKeyword;
          this.filterOptions.radius = this.searchRadius;
        }
      }
      this.locationList = await this.filterService.getCityList(this.filterOptions);
      this.changeOrderOfCities();
    }
    catch(err) {
      console.log('Error:: ==>', err)
    }
  }

  async getProUser() {
    console.log(this.filterService.location.zip, 'this.filterService.location.zip')
    if(this.filterService.location.zip) {
      const changedZip = localStorage.getItem("changedFilterZip");
      // display state code in location filter by nishant on 12/09/2022.EWO-2690
      this.searchKeyword = this.filterService.location.zip || changedZip || this.route.snapshot.queryParams['zipcode'];
      this.outSideArea = false;
      this.getCityList();
    } else {
      this.store
        .select("pro")
        .pipe(takeUntil(this.destroy$))
        .subscribe((res) => {
          if (res && res.proUser) {
            const location = op.get(res.proUser, "business.locations.0.location");
            if (location) {
              this.searchKeyword = location.zip;
              this.filterService.location.zip = location.zip;
              this.filterService.location.city = location.city;
              this.filterService.location.state = location.st;
              // display state code in location filter by nishant on 12/09/2022.EWO-2690
              this.filterService.location.state_code = location.state_code;
              this.outSideArea = false;
              this.invalidZip = false;
              if (!this.flagToPreventDuplicateApiCall) {
                this.getCityList();
              }
              this.flagToPreventDuplicateApiCall = true;
            } else if (!this.flagToPreventDuplicateApiCall) {
              this.flagToPreventDuplicateApiCall = true;
              this.getLocationFromUserInfo();
            }
          }
        });
    }
  }

  getLocationFromUserInfo() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
          if(this.currentUser) {
            this.searchKeyword = this.currentUser.zip;
            this.filterService.location.zip = this.currentUser.zip;
            this.filterService.location.city = this.currentUser.city;
            this.filterService.location.state = this.currentUser.st ? this.currentUser.st : (this.currentUser.state ? this.currentUser.state.substr(0, 2).toUpperCase() : '');
            // display state code in location filter by nishant on 12/09/2022.EWO-2690
            this.filterService.location.state_code = this.currentUser.state_code;
            this.getCityList();
          }
      })
  }

  ngOnChanges(changes: SimpleChanges): void {
    const location = changes['selectedLocation'] && changes['selectedLocation'].currentValue;
    if (location && location.zip) {
      localStorage.setItem("changedFilterZip", location.zip);
      this.searchKeyword = location.zip;
      this.filterService.setLocationPreference(location.zip, location.city, location.st);
    }
  }

  goToMap(event: any) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    window.open(`https://www.google.com/maps/search/?api=1&query=${event.city}+${event.st}`, "_blank");
  }

  public onSelect(item: any) {
    this.selectLocation.emit(item)
  }

  updateFilterZipcode(){
    console.log('called');
    if((this.searchKeyword != this.filterService.location.zip) && this.searchKeyword.match(/[0-9]/g) != null){
      localStorage.setItem('changedFilterZip', this.searchKeyword);
      console.log('if');
    }
  }

  async onChangeRadius(range: string) {
    this.searchRadius = range;
    this.getCityList();
    this.setSearchRadius.emit(range);
  }

  singleResultGet(item: any){
    this.searchKeyword = item.zip;
    console.log(item, 'item')
    if(item.zip_status != 'valid'){
      this.filterService.location.city = undefined;
      this.filterService.location.state_code = undefined;
      this.filterService.location.state = undefined;
      this.locationList = [];

      if(item.zip_status == "outside"){
        this.outSideArea = true;
        this.invalidZip = false;
        this.locationSearchInput.nativeElement.blur();
        this.onSelect({city: undefined, zip: this.searchKeyword});
      } else {
        this.outSideArea = false;
        this.invalidZip = true;
      }
    } else {
      this.locationSearchInput.nativeElement.blur();
      this.locationSearchList$ = of([])
      this.filterService.location.zip = item.zip;
      this.filterService.location.city = item.city;
      this.filterService.location.state = item.st;
      item = {...item, searchType: 'search'};
      this.onSelect(item);
      this.getCityList();
    }
  }

  onSelectSearchOption(event?: any) {
    this.searchKeyword = event.item.zip;
    this.locationSearchInput.nativeElement.blur();
    if(event.item.zip_status != "valid"){
      this.filterService.location.city = undefined;
      this.filterService.location.state_code = undefined;
      this.filterService.location.state = undefined;
      this.locationList = [];

      if(event.item.zip_status == "outside"){
        // this.filterService.location.zip = this.searchKeyword;
        this.outSideArea = true;
        this.invalidZip = false;
        this.onSelect({city: undefined, zip: this.searchKeyword});
      } else {
        // this.filterService.location.zip = this.searchKeyword;
        this.outSideArea = false;
        this.invalidZip = true;
      }
    } else {
      this.outSideArea = false;
      this.invalidZip = false;
      // this.searchKeyword = event.item.zip;
      this.filterService.location.zip = event.item.zip;
      this.filterService.location.city = event.item.city;
      this.filterService.location.state = event.item.st;
      event.item['searchType'] = 'search';
      this.onSelect(event.item);
      this.getCityList();
    }
  }

  async startSearchingLocation(str) {
    console.log('strstrstrstrstrstr ==>', str)
    console.log(this.searchRadius, 'searchRadius')
    this.showResult = false;
    this.outSideArea = false;
    this.invalidZip = false;
    this.locationList = [];
      const params: LocationFiltertOptionModal = {
        searchStr: str,
        sort_by: 'area_land',
        sort_order: 'desc',
        // radius: this.searchRadius
      }
      this.locationSearchList$ = await this.filterService.getCityObservable(params).pipe(takeUntil(this.cancel$)).pipe(
            map(resp => {
              console.log(resp, 'resp')
              resp['data'] = resp['data'].filter((v) => v.zip_status == 'valid' && v.st == 'WA' );
              resp['data'].sort((a, b) => (a.st < b.st) ? 1 : -1);
                return resp['data'].filter((v, i, a) => {
                    v['name'] = v.city;
                    // a = a.sort((a, b) => (a.st > b.st) ? 1 : -1);
                    const item = a.find(city => city.city === v.city)
                    return a.indexOf(item) === i
                }
                );
            })
      ).pipe(map((res: any) => {
        console.log(res, 'after filter')
        if(res && res.length > 1 && str != ''){
          return res;
        }
      }));

      const locationData = await this.filterService.getCityObservable(params).pipe(takeUntil(this.cancel$));
      locationData.subscribe((res) => {
        console.log(res, 'locationdata sub')
        // this.outSideArea = res.length > 0 ? false : true;
      const isNumber = str.match(/[0-9]/g);
      if(str.length == 0){
        this.locationList = [];
        this.locationSearchList$ = of([]);
        this.filterService.location.zip = this.searchKeyword;
        this.filterService.location.city = undefined;
        this.filterService.location.state_code = undefined;
        this.filterService.location.state = undefined;
        this.outSideArea = false;
        this.invalidZip = false;
        this.onSelect({city: undefined, zip: this.searchKeyword});
        return
      }
      if(isNumber && isNumber.length > 0){
        if(str.length == 5){
          console.log(217)
          if(res.zip_status == 'valid'){
            this.locationList = this.setResponseData(res);
            this.outSideArea = false;
            this.invalidZip = false;
            if(this.locationList.length == 1){
              this.filterService.location.zip = this.locationList && this.locationList[0].zip ? this.locationList[0].zip : str ;
              this.filterService.location.city = this.locationList && this.locationList[0].city ? this.locationList[0].city : undefined;
              this.filterService.location.state_code = this.locationList && this.locationList[0].st ? this.locationList[0].st : undefined;
              this.filterService.location.state = this.locationList && this.locationList[0].state ? this.locationList[0].state : undefined;
              this.singleResultGet(res.data[0]);
            }
          } else if( res.zip_status == 'outside'){
            // this.locationList = res.data;
            if(this.setResponseData(res).length == 1 && this.setResponseData(res)[0].zip_status == 'valid'){
              this.singleResultGet(res.data[0]);
              this.outSideArea = false;
              return;
            } else if(this.setResponseData(res).length > 1) {
              this.outSideArea = true;
            } else {
              this.outSideArea = false;
            }
            this.locationList = [];
            this.filterService.location.zip = this.searchKeyword;
            this.filterService.location.city = undefined;
            this.filterService.location.state_code = undefined;
            this.filterService.location.state = undefined;
            this.invalidZip = false;
            this.setResponseData(res).length == 1 || this.setResponseData(res).length == 0 ? this.outSideArea = true : this.outSideArea = false;
            this.onSelect({city: undefined, zip: this.searchKeyword, searchButtonDisable: this.outSideArea});
            this.getCityList();
          } else if(res.zip_status == 'invalid'){
            // this.locationList = res.data;
            this.locationList = [];

            this.setResponseData(res).length == 1 || this.setResponseData(res).length == 0 ? this.invalidZip = true : this.invalidZip = false;
            this.filterService.location.zip = this.searchKeyword;
            this.filterService.location.city = undefined;
            this.filterService.location.state_code = undefined;
            this.filterService.location.state = undefined;
            this.outSideArea = false;
            this.onSelect({city: undefined, zip: this.searchKeyword, searchButtonDisable: this.invalidZip});
          }
        } else if(res.zip_status != 'valid') {
            // this.locationList = res.data;
            this.filterService.location.zip = this.searchKeyword;
            this.filterService.location.city = undefined;
            this.filterService.location.state_code = undefined;
            this.filterService.location.state = undefined;
            this.outSideArea = false;
            if(res.zip_status == "invalid"){
              this.invalidZip = true
              this.outSideArea = false;
            } else if(res.zip_status == 'outside') {
              this.invalidZip = false;
              if(this.setResponseData(res).length == 1 && this.setResponseData(res)[0].zip_status == 'valid'){
                this.singleResultGet(res.data[0]);
                this.outSideArea = false;
                return;
              } else if(this.setResponseData(res).length > 1) {
                this.outSideArea = true;
              } else {
                this.outSideArea = false;
              }
              this.setResponseData(res).length == 1 || this.setResponseData(res).length == 0 ? this.outSideArea = true : this.outSideArea = false;
              this.getCityList();
            }
            // str.length > 5 ? this.invalidZip = true: this.invalidZip;
            // this.setResponseData(res).length > 1 ? this.invalidZip = true : this.invalidZip = false;
            this.onSelect({city: undefined, zip: this.searchKeyword});
          } else {
            this.locationList = this.setResponseData(res);
            this.outSideArea = false;
            this.invalidZip = false;
          }
        } 
      else {
            if(res.zip_status == 'valid'){
              this.locationList = this.setResponseData(res);
              this.outSideArea = false;
              this.invalidZip = false;
              this.filterService.location.city = undefined;
              this.filterService.location.state_code = undefined;
              this.filterService.location.state = undefined;
              if(this.locationList.length == 1){
                this.filterService.location.zip = res.data && res.data[0].zip ? res.data[0].zip : str ;
                this.filterService.location.city = res.data && res.data[0].city ? res.data[0].city : undefined;
                this.filterService.location.state_code = res.data && res.data[0].st ? res.data[0].st : undefined;
                this.filterService.location.state = res.data && res.data[0].state ? res.data[0].state : undefined;
                this.singleResultGet(res.data[0]);
              }
            } else if( res.zip_status == 'outside'){
                if(this.setResponseData(res).length == 1 && this.setResponseData(res)[0].zip_status == 'valid'){
                  this.singleResultGet(res.data[0]);
                  this.outSideArea = false;
                  return;
                } else if(this.setResponseData(res).length > 1) {
                  this.outSideArea = true;
                } else {
                  this.outSideArea = false;
                }
                this.setResponseData(res).length == 1 || this.setResponseData(res).length == 0 ? this.outSideArea = true : this.outSideArea = false;
                this.locationList = [];
                this.filterService.location.zip = this.searchKeyword;
                this.filterService.location.city = undefined;
                this.filterService.location.state_code = undefined;
                this.filterService.location.state = undefined;
                this.invalidZip = false;
                this.onSelect({city: undefined, zip: this.searchKeyword, searchButtonDisable: this.outSideArea});
                this.getCityList();
            } else if(res.zip_status == 'invalid'){
              this.locationList = [];
              this.setResponseData(res).length == 1 || this.setResponseData(res).length == 0 ? this.invalidZip = true : this.invalidZip = false;
              this.filterService.location.zip = this.searchKeyword;
              this.filterService.location.city = undefined;
              this.filterService.location.state_code = undefined;
              this.filterService.location.state = undefined;
              this.outSideArea = false;
              this.onSelect({city: undefined, zip: this.searchKeyword, searchButtonDisable: this.invalidZip});
            }
        }
      })
  }

  setResponseData(res: any){
    res['data'] = res['data'].filter((v) => v.zip_status == 'valid' && v.st == 'WA' );
    console.log(res['data'], 'data res')
    res['data'].sort((a, b) => (a.st < b.st) ? 1 : -1);
    return res['data'].filter((v, i, a) => {
        v['name'] = v.city;
        // a = a.sort((a, b) => (a.st > b.st) ? 1 : -1);
        const item = a.find(city => city.city === v.city)
        return a.indexOf(item) === i
        }
      );
  }

  changeOrderOfCities() {
     const selectedLocIndex: number = this.locationList.findIndex(el => el.zip === this.selectedLocation ||
      this.filterService.location.zip === el.zip ||
      (this.selectedLocation && this.selectedLocation.zip === el.zip));
      console.log(selectedLocIndex, 'selectedLocIndex')
    if (selectedLocIndex !== -1) {
      this.outSideArea = false;
      this.invalidZip = false;
      const selectedLoc = this.locationList[selectedLocIndex]
      if(selectedLoc.zip_status == 'valid'){
        this.locationList.splice(selectedLocIndex, 1);
        this.locationList.unshift(selectedLoc);
        this.filterService.location.zip = selectedLoc.zip;
        this.filterService.location.state = selectedLoc.st;
        this.filterService.location.city = selectedLoc.city;
      }
      this.locationList = [...this.locationList];
    } else if(this.filterService.location.zip) {
      this.filterService.getCityByName(this.filterService.location.zip).subscribe((res) => {
        let max = -Infinity;
        let index = 0
        res && res.data.forEach((a, i) => {
          if(max < a.population || 0) {
            max = a.population
            index = i
          }
        });
        const duplicateEl = this.locationList.findIndex((el) => el.city === res.data[index].city);
        console.log(duplicateEl, 'duplicateEl')
        if(duplicateEl !== -1){
          const selectedLoc = this.locationList.splice(duplicateEl, 1);
          this.locationList.unshift(selectedLoc[0]);
          this.filterService.location.zip = selectedLoc[0].zip;
          this.filterService.location.state = selectedLoc[0].st;
          this.filterService.location.city = selectedLoc[0].city;
        }
        // this.locationList.unshift(res.data[index]);
      })
    }
    this.showResult = true;
  }

  showDetailsPage(event: any){
    this.detailsPage.emit({zipcode: event});
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.cancel$.next();
    this.cancel$.complete();

  }

}
