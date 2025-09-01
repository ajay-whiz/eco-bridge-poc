import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {takeUntil} from 'rxjs/operators';
import {Subject} from 'rxjs';
import * as op from 'object-path';
import { ConfigurationService } from '../../../app/_services/configuration/configuration.service';

@Component({
  selector: 'app-pro-portal',
  templateUrl: './pro-portal.component.html',
  styleUrls: ['./pro-portal.component.scss'],
  standalone:false
})
export class ProPortalComponent implements OnInit, OnDestroy {

  public isSiteMaintenanceMode:boolean = false;
  public mainTenanceDates:any;


  public username: any;
  public destroy$: any = new Subject<any>();
  public showProHeader: boolean;

  constructor(
    private store: Store<any>,
    public router: Router,
    private arouter: ActivatedRoute,
    private configurationService : ConfigurationService
  ) {}

  ngOnInit() {
    this.configurationService.isMaintenanceMode$.subscribe((mode:any)=>{
      this.isSiteMaintenanceMode = mode.mode;
      this.mainTenanceDates = mode;
    });
    this.getUserByUserName();
    this.store.select("loginUser").subscribe((res) => {
      this.showProHeader = res.data.role! !== 'user_basic' && (this.arouter.snapshot.children[0].children[0].params['username']! === undefined || this.arouter.snapshot.children[0].children[0].params['username']! === res.data.username);
    });
  }

  getUserByUserName() {
    try {
      this.store.select('user')
        .pipe(takeUntil(this.destroy$))
        .subscribe(async (res) => {
          const user: any = op.get(res, 'user.data');
          if (user) {
            this.username = op.get(user, 'username');
          }
        });
    } catch (e) {
      console.log('ProPortalComponent -> getUserByUserName :: ', e);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

}
