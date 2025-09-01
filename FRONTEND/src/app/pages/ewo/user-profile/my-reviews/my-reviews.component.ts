import {Component, OnDestroy, OnInit} from '@angular/core';
import {debounceTime, distinctUntilChanged, takeUntil} from 'rxjs/operators';
import {Store} from '@ngrx/store';
import {Subject} from 'rxjs';
import * as _ from 'lodash';
import * as op from 'object-path';

import {environment} from '../../../../../environments/environment';
import {UserService} from '../../../../_services/user/user.service';
import {ProReviewsService} from '../../../../_services/pro-reviews/pro-reviews.service';
import {FlagReviewService} from '../../../../modal/pro-modal/flag-review/flag-review.service';
// import {ScrollEvent} from 'ngx-scroll-event'; temp comment
import { AlertDialogService } from '../../../../modal/alert/alert-dialog.service';

@Component({
  selector: 'app-my-reviews',
  templateUrl: './my-reviews.component.html',
  styleUrls: ['./my-reviews.component.scss'],
  standalone:false
})
export class MyReviewsComponent implements OnInit, OnDestroy {

  public destroy$: any = new Subject<any>();
  public currentUser: any;
  public searchInput: any;
  public searchOutput: any = new Subject<string>();
  public reviews: any;
  public profileUrl: any;
  public sortArr = [{name: 'Date', value: 1}, {name: 'Ratings', value: 2}];
  public reviewParam: any = {s: 1, p: 1};
  public notfication_link = `${environment.notificationURL}`;
  public isScrollChange: any = false;
  public ffData: any;
  public nodeBBLoginUserSlug: any;
  public user:any;

  constructor(private store: Store<any>,
              private userService: UserService,
              private proReviewsService: ProReviewsService,
              private flagReviewDialogService: FlagReviewService,
              private alertDialog : AlertDialogService) {
    this.searchOutput.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value) {
          this.reviewParam.f = value;
        } else {
          delete this.reviewParam.f;
        }
        this.getMyReviews();
      });
  }

  ngOnInit() {
    this.getNodeBBLoginUserSlug();
    this.getUserByUserName();
    this.getMyReviews();
  }

  getUserByUserName() {
    this.store.select('user')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.user && res.user.data) {
          this.user = res.user.data;
          this.getFollowerFollowingCount(this.user.username);
          this.getLoginUser();
        }
      });
  }

  async getFollowerFollowingCount(slug) {
    try {
      const resp: any = await this.userService.getFollowerFollowingCount(slug);
      if (resp.status === 'success') {
        this.ffData = {};
        this.ffData.follower = resp.data && resp.data.follower ? resp.data.follower : 0;
        this.ffData.following = resp.data && resp.data.following ? resp.data.following : 0;
        this.ffData.isFollowing = resp.data && resp.data.isFollowing;
        this.ffData.isFollowingEachOther = resp.data && resp.data.isFollowingEachOther;
        this.ffData.allow_message = resp.data && resp.data.allow_message;

        const disableMessageButton = document.getElementById('disableMessageButton') 
        const disableMessageBtn = document.getElementById('disableMessageBtn') 

        if((disableMessageButton || disableMessageBtn)  && (!this.ffData.allow_message || (this.ffData.isFollowingEachOther && this.ffData.isFollowing))){
          disableMessageButton ? disableMessageButton.removeAttribute('disabled') : disableMessageBtn.removeAttribute('disabled')
          disableMessageButton ? disableMessageButton.style.background = '#3aa757' : disableMessageBtn.style.background = '#3aa757';
        }else{
          disableMessageButton ? disableMessageButton.setAttribute('disabled', 'true') : disableMessageBtn.setAttribute('disabled', 'true')
          disableMessageButton ? disableMessageButton.style.background = '#333' : disableMessageBtn.style.background = '#333'
        }
 
      }
    } catch (e) {
    }
  }

  getNodeBBLoginUserSlug() {
    this.store.select('nodeBB')
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res) => {
        if (res && res.loginUserSlug && res.loginUserSlug.data) {
          this.nodeBBLoginUserSlug = res.loginUserSlug.data;
        }
      });
  }

  async followerFollowing() {
    try {
      const body: any = {};
      body.uuid = this.nodeBBLoginUserSlug.uuid;
      // body.uuid = this.nodeBBLoginUserSlug._id;
      body.task = (this.ffData && this.ffData.isFollowing) ? 'unfollow' : 'follow';
     
      body.email = this.user.email;
      if (body.uuid && body.email) {
        await this.userService.followUnfollow(body);
        await this.getFollowerFollowingCount(this.user.username);
      }
    } catch (e) {
     
    }
  }

  getLoginUser() {
    this.store.select('loginUser')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        if (this.currentUser) {
          this.profileUrl = `${environment.DISSCUSSION_LINK}user/${res.data.username}`;
        }
        if (op.get(res, 'myReviews')) {
          this.reviews = op.get(res, 'myReviews');
        }
      });
  }

  async scrollHandler($event: any) {
    if ($event.isReachingBottom && !this.isScrollChange) {
      this.isScrollChange = true;
      this.reviewParam.p++;
      const resp: any = await this.userService.getMyReviews(op.get(this.currentUser, '_id'), this.reviewParam);
      if (resp && resp.data && !resp.data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
    }
  }

  async getMyReviews() {
    this.isScrollChange = false;
    this.reviewParam.p = 1;
    await this.userService.getMyReviews(op.get(this.currentUser, '_id'), this.reviewParam, true);
  }

  ngOnDestroy() {
    console.log('log')
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  async onCommentSubmit(review: any) {
    const data = {comment: review.comment};
    if (review.comment) {
      const res: any = await this.proReviewsService.addReviewComment(op.get(review, '_id'), data);
      review.submitted = false;
      review.comment = '';
      review.comments = op.get(res, 'data.comments');
    }
  }

  flagComment(reviewID, commentID) {
    this.flagReviewDialogService.openFlagReviewModal(reviewID, commentID);
  }

  editMyReviews(review) {
    this.alertDialog.openWriteAReview(review)
      .then(() => {
        this.getMyReviews();
      });
  }

}
