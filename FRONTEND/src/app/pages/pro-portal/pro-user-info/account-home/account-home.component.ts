import {Component, EventEmitter, Input, OnInit, OnDestroy, Output} from '@angular/core';
import {Store} from '@ngrx/store';
import {takeUntil} from 'rxjs/operators';
import {Subject} from 'rxjs';
import * as _ from 'lodash';
import * as op from 'object-path';

@Component({
  selector: 'app-account-home',
  templateUrl: './account-home.component.html',
  styleUrls: ['./account-home.component.scss'],
  standalone:false
})
export class AccountHomeComponent implements OnInit, OnDestroy {
  public proUser: any;
  public business: any;
  public destroy$: any = new Subject<any>();
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Input() newUser: any;
  @Input() editUser: any;
  
  constructor(private store: Store<any>) {
  }

  ngOnInit() {
    this.getProUser();
  }

  getProUser() {
    this.store.select('pro')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.proUser = op.get(res, 'proUser');
          this.business = op.get(res.proUser, 'business');
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

}