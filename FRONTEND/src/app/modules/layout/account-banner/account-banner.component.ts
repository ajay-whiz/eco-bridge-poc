import { environment } from './../../../../environments/environment';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntil, filter, take } from 'rxjs/operators';
import { Subject } from 'rxjs';
import * as op from 'object-path';
import * as _ from 'lodash';

import { AppState } from '../../../app.state';

@Component({
  selector: 'app-account-banner',
  templateUrl: './account-banner.component.html',
  styleUrls: ['./account-banner.component.scss'],
  standalone:false
})

export class AccountBannerComponent implements OnInit, OnDestroy {
  @Input() isSignUp: any;
  public destroy$: any = new Subject<any>();
  public user: any;
  public username: any;
  public business: any;
  public location: any;
  public locationId: any;
  public currentUser: any;
  public communityUrl: any;
  isNumberShown: any = false;
  selectedUser: any;

  constructor(private activatedRoute: ActivatedRoute,
    public router: Router,
    private store: Store<AppState>) {
      console.log(router.url, 'router.url')
      this.activatedRoute.queryParams.pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.locationId = op.get(params, 'locId');
        this.updateLocationData();
      });

      this.activatedRoute.params.pipe(takeUntil(this.destroy$)).subscribe((params: any) => {
        this.username = op.get(params, "username")
      })
  }

  async ngOnInit() {
    await this.getUserByUserName();
    await this.displayNumber();
    if(this.currentUser.username!=this.username){
      this.communityUrl = `${environment.DISSCUSSION_LINK}user/${this.username}/activity`;
    }
    else
    {
      this.communityUrl = `${environment.DISSCUSSION_LINK}notifications`;
    }
  }

  async getUserByUserName() {
    try {
      this.store.select('pro')
        .pipe(
          take(1),
          takeUntil(this.destroy$),
          filter((res: any) => {
            return res.proUser.role === "pro-basic" || res.proUser.role === "pro-premium" 
          })
        )
        .subscribe(async (res) => {
          this.user = op.get(res, 'proUser');
          if(this.username == undefined){
            this.username = this.user?.username;
          }
          this.business = op.get(this.user, 'business');
          this.updateLocationData();
        });
    } catch (e) {
      console.log('AccountBannerComponent -> getUserByUserName :: ', e);
    }
  }

  updateLocationData() {
    const bLocation: any = op.get(this.business, 'locations', []);
    const selectedLoc = bLocation.find((o: any) => {
      return this.locationId ? this.locationId === op.get(o, 'location._id') : o.is_default;
    });
    this.location = op.get(selectedLoc, 'location');
    if (this.location) {
      const address: string = op.get(this.location, 'address', '');
      const city: string = op.get(this.location, 'city', '');
      const state: string = op.get(this.location, 'state', '');
      // Pro profile banner show city, state issue by nishnat on 10/9/2022.EWO-2683
      const stateCode: string = op.get(this.location, 'state_code', '');
      const zip: string = op.get(this.location, 'zip', '');
      this.location.locFormat1 = [city, stateCode || state].filter((o) => o).join(', ').trim();
      this.location.locFormat2 = [address, city].filter((o) => o).join(', ').trim();
      this.location.locFormat3 = [stateCode, zip].filter((o) => o).join(', ').trim();
    }
  }

  async displayNumber() {
    this.store.select("loginUser").subscribe((res) => {
      console.log(res, 'res');
      this.currentUser =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      if (this.currentUser) {
        this.isNumberShown = true
      }
    })
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
