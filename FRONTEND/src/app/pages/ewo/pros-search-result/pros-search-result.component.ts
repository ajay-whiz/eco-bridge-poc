import {Component, OnDestroy, OnInit, Inject, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {Store} from '@ngrx/store';
import {MatDialog} from '@angular/material/dialog';
import {Subject} from 'rxjs';
import {takeUntil} from 'rxjs/operators';
import * as _ from 'lodash';
import * as op from 'object-path';

import {AppState} from '../../../app.state';
import {ProUserService} from '../../../_services/pro-user/pro-user.service';

@Component({
  selector: 'app-pros-search-result',
  templateUrl: './pros-search-result.component.html',
  styleUrls: ['./pros-search-result.component.scss'],
  standalone:false
})
export class ProsSearchResultComponent implements OnInit, OnDestroy {
  public showContactInfo: number = -1;
  public loaded: any = false;
  public destroy$: any = new Subject<any>();
  public qp: any = {searchString: '', page_limit: 10, page: 1};
  public proData: any;
  public proMetaData: any;
  public carousel: any = [
    {path: 'assets/img/cover-img-gallery/1.jpg', isSelect: false},
    {path: 'assets/img/cover-img-gallery/2.jpg', isSelect: false},
    {path: 'assets/img/cover-img-gallery/3.jpg', isSelect: false}
  ];

  constructor(private store: Store<AppState>,
              public dialog: MatDialog,
              private route: ActivatedRoute,
              private proUserService: ProUserService,
              @Inject(PLATFORM_ID) private platformId: Object) {

  }

  ngOnInit() {
    let searchStr = '';
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        searchStr = params['search'];
        if (searchStr !== this.qp.searchString && searchStr) {
          this.qp.searchString = searchStr;
        } else {
          this.qp.searchString = '';
        }
        if(params['zip']){
          this.qp.zip = params['zip'];
        }
        this.proUsersData();
      });
  }

  getLocInfo(loc: any) {
    // const obj: any = {address: [], address1: []};
    // const ifAvailable: any = (mainKey, subKey) => {
    //   if (op.get(loc, subKey)) {
    //     obj[mainKey].push(op.get(loc, subKey));
    //   }
    // };
    // if (op.get(loc, 'address')) {
    //   obj.address.push(op.get(loc, 'address'));
    //   ifAvailable('address', 'city');
    //   ifAvailable('address', 'state');
    //   ifAvailable('address', 'country');
    //   ifAvailable('address', 'zip');
    // }
    // if (op.get(loc, 'address1')) {
    //   obj.address1.push(op.get(loc, 'address1'));
    //   ifAvailable('address1', 'city');
    //   ifAvailable('address1', 'state');
    //   ifAvailable('address1', 'country');
    //   ifAvailable('address1', 'zip');
    // }
    // obj.address = obj.address.join(', ');
    // obj.address1 = obj.address1.join(', ');
    // return obj;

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
      const formattedState = (op.get(loc, "state") && op.get(loc, "state").length >= 2) ? op.get(loc, "state").substr(0,2).toUpperCase() : op.get(loc, "state")
      obj.address1.push(formattedState);
    }
    obj.address = obj.address.join(" ");
    obj.address1 = obj.address1.join(", ");
    obj.address1 = [obj.address1, op.get(loc, "zip")].join(" ");
    return obj;
  }

  async proUsersData() {
    this.loaded = false;
    const queryParams: any = _.pickBy(this.qp, _.identity);
    if (!_.isEmpty(queryParams)) {
      if(queryParams.zip){
        queryParams.zipcode = queryParams.zip
        delete queryParams['zip']
      }
      if(!queryParams.radius)
      queryParams.radius = 50
      const proData: any = await this.proUserService.findProviders(queryParams);
      this.proData = op.get(proData, 'data.0.data', []);
      this.proMetaData = op.get(proData, 'data.0.metadata.0');
    }
    this.loaded = true;
  }
  // add pagination by nishant on 15/11/2022.EWO-2963
  public async pageChange(page: number) {
    this.qp.page = page;
    const queryParams: any = _.pickBy(this.qp, _.identity);
    if (!_.isEmpty(queryParams)) {
      if(queryParams.zip){
        queryParams.zipcode = queryParams.zip
        delete queryParams['zip']
      }
      if(!queryParams.radius)
      queryParams.radius = 50
      const proData: any = await this.proUserService.findProviders(queryParams);
      this.proData = op.get(proData, 'data.0.data', []);
      this.proMetaData = op.get(proData, 'data.0.metadata.0');
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo(0, 0);
      }
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  viewPhoneNumber(i:any){
    this.showContactInfo = i;
  }

  contact() {

  }

  redirectToLocation(address: any) {
    let url = "https://www.google.com/maps/search/?api=1&query=";
    let econdedUrl = encodeURI(address);
    url = url.concat(econdedUrl);
    if (isPlatformBrowser(this.platformId)) {
      window.open(url, "_blank");
    }
  }
}
