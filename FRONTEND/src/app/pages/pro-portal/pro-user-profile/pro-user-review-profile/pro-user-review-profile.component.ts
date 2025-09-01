import { ChatService } from './../../../../_services/chat/chat.service';
import { AlertDialogService } from './../../../../modal/alert/alert-dialog.service';
import { FlagReviewCommentComponent } from './../../../../modal/pro-modal/flag-review-comment/flag-review-comment.component';
import { EditReviewCommentComponent } from './../../../../modal/pro-modal/edit-review-comment/edit-review-comment.component';
import {AfterContentInit, AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import { Subject } from 'rxjs';
import {Store} from '@ngrx/store';
import {ActivatedRoute} from '@angular/router';
// import {ScrollEvent} from 'ngx-scroll-event';
import * as op from 'object-path';
import * as _ from 'lodash';

import {AuthService} from '../../../../_services/auth/auth.service';
import {FlagReviewService} from '../../../../modal/pro-modal/flag-review/flag-review.service';
import {ProReviewsService} from '../../../../_services/pro-reviews/pro-reviews.service';
import {PRO_USER_ROLES, USER_ROLES} from '../../../../constant';
import { MatDialog } from '@angular/material/dialog';
import { RatingCalculatedComponent } from '../../../../modal/pro-modal/rating-calculated/rating-calculated.component';
import { debounceTime, distinctUntilChanged, takeUntil, map, last } from 'rxjs/operators';

@Component({
  selector: "app-pro-user-view-profile",
  templateUrl: "./pro-user-review-profile.component.html",
  styleUrls: ["./pro-user-review-profile.component.scss"],
  standalone:false
})
export class ProUserReviewProfileComponent implements OnInit, OnDestroy, AfterViewInit {
  public business: any;
  public proUser: any;
  public username: any;
  public user_name: any;
  public currentUser: any;
  public user: any;
  public flagArr: any;
  public flagCommentArr:any;
  public isSubmit: boolean = false;
  public isActive: boolean = false;
  public editCommentText!: string;
  public sortArr = [
    { name: "Recent reviews", value: 1 },
    { name: "Best reviews", value: 2 },
  ];
  public reviewerArr = [
    { name: "All reviewers", value: 1 },
  //  { name: "Verified only", value: 2 },
  ];
  public revieweArr = [
    { name: "All reviews", value: 1 },
    { name: "Most recent", value: 2 },
  ];
  public ratesArr = [
    { name: "All", value: -1 },
    { name: "1 star", value: 1 },
    { name: "2 stars", value: 2 },
    { name: "3 stars", value: 3 },
    { name: "4 stars", value: 4 },
    { name: "5 stars", value: 5 },
  ];
  public reviewParam: any = { s: 1, p: 1, rw: 1, r: -1 };
  public reviews: any=[];
  public destroy$: any = new Subject<any>();
  public searchInput: any;
  public searchOutput: any = new Subject<string>();
  public proUserRoles: any = PRO_USER_ROLES;
  public userRoles: any = USER_ROLES;
  public keywordRatings: any=[
    {name:"Meaningful communication",value:0},
    {name:"Care & compassion",value:0},
    {name:"Establishes trust",value:0},
    {name:"Punctual, minimal wait",value:0},
    {name:"Knowledgeable",value:0},
    {name:"Followup care, attention",value:0},
    {name:"Explains service options",value:0},
    {name:"Office and staff",value:0},
    {name:"Personal attention",value:0},
    {name:"General satisfaction",value:0},
  ];
  public reviewPercentage: any=[
    {name:1,value:0},
    {name:2,value:0},
    {name:3,value:0},
    {name:4,value:0},
    {name:5,value:0}
  ];
  public avgRatings: any = 0;
  public totRatings: any = 0;
  public selectedLoc: any;
  public locationId: any;
  public location: any;
  public isEdit: boolean = false;
  public isScrollChange: any = false;
  public keywords: any = {
    RKEY0: "Meaningful communication",
    RKEY1: "Care & compassion",
    RKEY2: "Establishes trust",
    RKEY3: "Punctual, minimal wait",
    RKEY4: "Knowledgeable",
    RKEY5: "Followup care, attention",
    RKEY6: "Explains service options",
    RKEY7: "Office and staff",
    RKEY8: "Personal attention",
    RKEY9: "General satisfaction",
  };
  proUsername: any;
  commentedUserIds: any[] = [];
  public isContentInit = false;

  constructor(
    private store: Store<any>,
    private auth: AuthService,
    private activatedRoute: ActivatedRoute,
    private flagReviewDialogService: FlagReviewService,
    private proReviewsService: ProReviewsService,
    private dialog: MatDialog,
    private alertDialogService: AlertDialogService,
    private chatService: ChatService,
  ) {
    this.activatedRoute.params
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.username = params.username;
      });
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params: any) => {
        this.locationId = op.get(params, "locId");
        if (this.business) {
          this.updateLocationData();
        }
      });
    this.searchOutput
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value) {
          this.reviewParam.f = value;
        } else {
          delete this.reviewParam.f;
        }
        this.listReviews();
      });
  }

  ngOnInit() {
    this.getLoginUser();
    this.getProUser();
    this.reviewOverview();
    // this.listReviews();
    this.proReviewsService.isFlagReview
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: boolean) => {
        if (res === true) this.listReviews();
      });
  }

  ngAfterViewInit(){
    setTimeout(() => {
      this.isContentInit = true;
    }, 2000);
  }

  getUserByUserName() {
    try {
      this.store
        .select("user")
        .pipe(takeUntil(this.destroy$))
        .subscribe((res: any) => {
          if (res && res.user && res.user.data) {
            this.user = res.user.data;
            console.log(this.user.username, 'store called')
            this.user_name = `${this.user.first_name} ${this.user.last_name}`;
          }
        });
    } catch (e) {
      console.log("ProUserProfileComponent -> getUserByUserName :: ", e);
    }
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        console.log(res,'called getprouser')
        if (res && res.proUser) {
          
          this.proUser = res.proUser;
          console.log(this.proUser.username, 'store called proUser')
          this.business = op.get(res.proUser, "business");
          this.proUsername = op.get(res.proUser, "username");
          this.updateLocationData();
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
          console.log(this.currentUser.username, 'store called currentUser')

        this.getUserByUserName();
      });
  }

  updateLocationData() {
    const bLocation: any = op.get(this.business, "locations", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.location = op.get(this.selectedLoc, "location");
    this.listReviews();
  }

  async scrollHandler($event: any) {
    if ($event.isReachingBottom && !this.isScrollChange) {
      this.isScrollChange = true;
      this.reviewParam.p++;
      const resp: any = await this.proReviewsService.listReviews(
        op.get(this.business, "_id"),
        op.get(this.location, "_id"),
        this.reviewParam
      );
      if (resp && resp.data && !resp.data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
    }
  }

  async listReviews() {
    this.isScrollChange = false;
    this.reviewParam.p = 1;
    console.log('listReviews', op.get(this.business, "_id"), op.get(this.location, "_id"), this.reviewParam);
    await this.proReviewsService.listReviews(
      op.get(this.business, "_id"),
      op.get(this.location, "_id"),
      this.reviewParam,
      true
    );
    // this.store
    //   .select("reviews")
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe(async (res) => {
    //     console.log(res, 'reviews store')
    //     this.keywordRatings =[
    //       {name:"Meaningful communication",value:0},
    //       {name:"Care & compassion",value:0},
    //       {name:"Establishes trust",value:0},
    //       {name:"Punctual, minimal wait",value:0},
    //       {name:"Knowledgeable",value:0},
    //       {name:"Followup care, attention",value:0},
    //       {name:"Explains service options",value:0},
    //       {name:"Office, staff",value:0},
    //       {name:"Personal attention",value:0},
    //       {name:"General satisfaction",value:0},
    //     ];
    //     const reviewPercentage: any = op.get(
    //       overview,
    //       "0.reviewPercentage",
    //       []
    //     );
    //     this.reviewPercentage = Object.keys(reviewPercentage)
    //       .sort((a: any, b: any) => b - a)
    //       .map((key: any) => {
    //         return { name: key, value: reviewPercentage[key] };
    //       });

    //       this.avgRatings = op.get(overview, "0.avgRatings", 0);
    //       this.totRatings = op.get(overview, "0.total", 0);
    //     if (op.get(res, "reviews")) {
    //       this.reviews = op.get(res, "reviews", []);
    //       this.flagArr = Array(this.reviews.length).fill(false);
    //       this.flagCommentArr = Array(
    //         this.reviews.map((e) => e.comments.length)
    //       ).fill(false);
    //     } else {
    //       this.reviews = [];
    //     }
    //   });
  }

  async onCommentSubmit(review: any, index: number) {
    const data = {
      comment: review.comment,
      business: op.get(this.business, "_id"),
      location: op.get(this.location, "_id"),
    };
    if (review.comment) {
      const res: any = await this.proReviewsService.addReviewComment(
        op.get(review, "_id"),
        data
      );
      review.submitted = false;
      review.comment = "";
      review.comments = op.get(res, "data.comments");
      if (this.reviews.length) {
        this.reviews.forEach((ele: any) => {
          if (ele.showCommentSection && this.reviews.indexOf(ele) === index) {
            ele.showCommentSection = false;
          }
        });
        this.updateFlagbyUser();
        this.canEditCommentUserList();
        this.canAddComment();
      }
    }
  }

  async onCommentUpdate(review: any) {
    const data = {
      comment: review.comment,
      business: op.get(this.business, "_id"),
      location: op.get(this.location, "_id"),
    };
    if (review.comment) {
      const res = {};
      // const res: any = await this.proReviewsService.addReviewComment(
      //   op.get(review, "_id"),
      //   data
      // );
      review.submitted = false;
      review.comment = "";
      review.comments = op.get(res, "data.comments");
    }
    await console.log("review :>> ", review, data);
  }

  flagReview(reviewID, flag: boolean) {
    // this.flagReviewDialogService.openFlagReviewModal(reviewID);
    if(flag){
      const data = {
        flag_rsn: '',
        is_flagged: false,
        flag_note: null,
        user_id: this.currentUser._id
      }
      this.proReviewsService.flagReview(reviewID, data).then((res: any) => {
        this.proReviewsService.isFlagReview.next(true);
      })
    } else {
      this.dialog.open(FlagReviewCommentComponent, {
        width: '510px',
        height: '',
        disableClose: true,
        panelClass: 'alert-dialog',
        data: {reviewID: reviewID, currentUser: this.currentUser}
      })
    }
  }

  closeCommentBox(index: number) {
    this.reviews.forEach((ele: any) => {
      if (ele.showCommentSection && this.reviews.indexOf(ele) === index) {
        ele.showCommentSection = false;
      }
    });
  }

  flagComment(reviewID: any, commentID: any, flag: boolean) {
    if(flag){
      const data = {
        flag_rsn: '',
        is_flagged: false,
        flag_note: null,
        user_id: this.currentUser._id
      }
      this.proReviewsService.flagComment(reviewID, commentID, data).then((res: any) => {
        this.proReviewsService.isFlagReview.next(true);
      })
    } else {
    this.dialog.open(FlagReviewCommentComponent, {
      width: '510px',
      height: '',
      disableClose: true,
      panelClass: 'alert-dialog',
      data: {reviewID, commentID, flag, currentUser: this.currentUser}
    })
   }
    // this.flagReviewDialogService.openFlagReviewModal(reviewID, commentID);

  }

  editComment(reviewID, commentID, index, review) {
    console.log(index, 'index')
    const data = {
      comment: review.comments[index],
      business: op.get(this.business, "_id"),
      location: op.get(this.location, "_id"),
      reviewID: reviewID,
      commentID: commentID,
    };
    this.dialog.open(EditReviewCommentComponent,{
        disableClose: true,
        height: '320px',
        width: '400px',
        panelClass: 'edit-comment-dialog',
        data: data
      }).afterClosed().subscribe((res: any) => {
        this.proReviewsService.isFlagReview.next(true);
    })
  //   this.reviews.filter(async (res: any) => {
  //     if (this.reviews.indexOf(res) === index) {
  //       console.log('this.reviews.indexOf(res) === index :>> ', this.reviews.indexOf(res) === index);
  //       await (this.isEdit = true);
  //     } else {
  //     //  this.isEdit = false;
  //     }
  //     if (res._id === reviewID ) {
  //       res.comments.forEach((ele: any) => {
  //         if (ele._id === commentID) {
  //           this.editCommentText = ele.comment;
  //         }
  //       });
  //     }
  //   });
  }

  // filterStart(index: any, name: string) {
  //   this.listReviews();
  // }

  // if(PRO_USER_ROLES.includes(this.user.role)){
  //   this.flagCommentArr[index] = false;
  // } else {
  //   this.flagCommentArr[index] = true;
  // }

  checkComment(comment: any, index: number) {
    let commentedUserIds = [];
    // this.commentedUserIds = [];
    if (comment.comments.length) {
      commentedUserIds.push(comment.user._id)
      comment.comments.forEach((element: any) => {
        if (!commentedUserIds.includes(element?.user?._id)) {
          console.log(element.user._id , element.user.username)
          commentedUserIds.push(element.user._id);
          // this.commentedUserIds = [...commentedUserIds];
        }
        if (
          (this.proUserRoles.includes(this.currentUser.role) && this.currentUser._id != this.user._id ? commentedUserIds.includes(this.currentUser._id) : true) &&
          comment.comments[comment.comments.length - 1].user._id !== this.currentUser._id
        ) {
          // this.flagArr[index] = true;
          this.flagCommentArr[index] = true;
        } else {
            this.flagCommentArr[index] = false;
        }
      });
    } else if (
      !comment.comments.length &&
      this.currentUser._id !== comment.user._id
    ) {
      // this.flagArr[index] = true;
      if(PRO_USER_ROLES.includes(this.currentUser.role) && this.currentUser._id != this.user._id){
        this.flagCommentArr[index] = false;
      } else {
        this.flagCommentArr[index] = true;
      }
    } else {
      // this.flagArr[index] = false;
      this.flagCommentArr[index] = false;
    }
    let filteredArr;
    filteredArr = _.filter(
      comment.comments,
      // (e) => e.user._id === this.user._id
      (e) => e.user._id === this.currentUser._id
    );
    if (filteredArr.length > 0) {
      this.flagArr[index] = false;
    } else {
      this.flagArr[index] = true;
    }
  }

  reviewOverview() {
    this.store
      .select("reviews")
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res) => {
        console.log(res, '384')
        const overview: any = op.get(res, "overview");
        if (overview) {
          const keywordRatings: any = op.get(overview, "0.keywords", []);
           if(Object.keys(keywordRatings).length>0){
          this.keywordRatings = Object.keys(keywordRatings).map((key: any) => {
            return { name: this.keywords[key], value: keywordRatings[key] };
          });
           }
          const reviewPercentage: any = op.get(
            overview,
            "0.reviewPercentage",
            []
          );
          this.reviewPercentage = Object.keys(reviewPercentage)
            .sort((a: any, b: any) => b - a)
            .map((key: any) => {
              return { name: key, value: reviewPercentage[key] };
            });
          if(this.reviewPercentage.length==0){
              this.reviewPercentage=[
                {name:1,value:0},
                {name:2,value:0},
                {name:3,value:0},
                {name:4,value:0},
                {name:5,value:0}
              ];
            }
          this.avgRatings = op.get(overview, "0.avgRatings", 0);
          this.totRatings = op.get(overview, "0.total", 0);

          if (op.get(res, "reviews")) {
            this.reviews = op.get(res, "reviews", []);
            this.flagArr = Array(this.reviews.length).fill(false);
            this.flagCommentArr = Array(
              this.reviews.map((e) => e.comments.length)
            ).fill(false);
            this.reviews = this.reviews.map((data: any) => (
              { ...data, showComments : false }
            ));
            for(let reviews of this.reviews){
              // Manage Like array by user
              reviews.like_by = [];
              for(let likeby of reviews.review_like){
                reviews.like_by.push(likeby.user_id);
              }

              // Manage Flag review array by user
              reviews.reviewFlagBy = [];
              for(let reviewFlagBy of reviews.review_flag){
                reviews.reviewFlagBy.push(reviewFlagBy.user_id);
              }

              // Manage Flag comment array by user
              for(let comment of reviews.comments){
                  comment.commentFlagBy = [];
                for(let commentFlagBy of comment.comment_flag){
                  comment.commentFlagBy.push(commentFlagBy.user_id);
                }
              }
            }
            this.canEditCommentUserList();
            this.canAddComment();
          } else {
          this.reviews = [];
          }
        }
      });
  }

  howRatingCalculateModel(){
    this.dialog.open(RatingCalculatedComponent, {
      width: "565px",
      height: "",
      disableClose: true,
    });
  }

  canEditCommentUserList(){
    this.commentedUserIds = [];
    this.reviews.forEach((data: any, index: number) => {
      this.commentedUserIds[index] = [];
      data.comments.forEach((comment: any, i: number) => {
        if(data.comments.length){
          if(!this.commentedUserIds[index].includes(comment?.user?._id)){
            this.commentedUserIds[index].push(comment?.user?._id);  
          }
        }
      });
    });
 }

  canAddComment(){
    this.reviews.forEach((element, index) => {
      const commentedUserIds = [];
      if(element.comments.length == 0){
        element.addComment = true;
        if(PRO_USER_ROLES.includes(this.currentUser?.role) && this.currentUser._id !== this.user?._id){
          element.addComment = false;
        } else if(this.currentUser._id !== element?.user?._id) {
          element.addComment = true;
        } else {
          element.addComment = false;
        }
      } else if(element.comments.length > 0) {
        element.comments.forEach(element => {
          if(!commentedUserIds.includes(element?.user?._id)){
           commentedUserIds.push(element?.user?._id);
          }
        })
        if((this.proUserRoles.includes(this.currentUser?.role) && this.currentUser._id != this.user._id ? commentedUserIds.includes(this.currentUser._id) : true) && 
        element.comments[element.comments.length -1]?.user?._id !== this.currentUser._id
        ) {
          element.addComment = true;
        } else {
          element.addComment = false;
        }
          // if(element.comments[element.comments.length -1]?.user?._id == this.currentUser._id){
          //   element.addComment = false;
          // } else {
          //   element.addComment = true;
          // }
      }
  });
  }

  likeReview(review: any, is_like: boolean = true, event: any){
    const data = {
      is_like: is_like,
      review_id: review._id,
      user_id: this.currentUser._id
    };
    console.log(event, 'event')
    if(event.detail == 1){
      console.log('API called')
      this.proReviewsService.likeReview(data).then((res: any) => {
        if(res.status){
          if(is_like){
            review.like_by.push(this.currentUser._id);
            review.total_like = review.total_like + 1;
            review = {...review};
          } else {
            let index = review.like_by.indexOf(this.currentUser._id);
            review.like_by.splice(index, 1);
            review.total_like = review.total_like - 1;
            review = {...review};
          }
        }
        // this.proReviewsService.isFlagReview.next(true);
      })
    }
  }

  updateFlagbyUser(){
    for(let reviews of this.reviews){
      // Manage Like array by user
      reviews.like_by = [];
      for(let likeby of reviews.review_like){
        reviews.like_by.push(likeby.user_id);
      }

      // Manage Flag review array by user
      reviews.reviewFlagBy = [];
      for(let reviewFlagBy of reviews.review_flag){
        reviews.reviewFlagBy.push(reviewFlagBy.user_id);
      }

      // Manage Flag comment array by user
      for(let comment of reviews.comments){
          comment.commentFlagBy = [];
        for(let commentFlagBy of comment.comment_flag){
          comment.commentFlagBy.push(commentFlagBy.user_id);
        }
      }
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
