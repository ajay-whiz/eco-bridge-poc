import {ChangeDetectorRef, Component, OnDestroy, OnInit, Inject, PLATFORM_ID} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {ActivatedRoute, NavigationEnd, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {filter, map, mergeMap, pluck, takeUntil, tap} from 'rxjs/operators';
import {Subject} from 'rxjs';
import {DomSanitizer} from '@angular/platform-browser';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {Location} from '@angular/common';
import * as _ from 'lodash';
import * as op from 'object-path';

import {AppState} from '../../../app.state';
import {ImageGalleryService} from '../../../_services/image-gallery/image-gallery.service';
import {MainService} from '../../../_services/main.service';
import {environment} from '../../../../environments/environment';
import {UserService} from '../../../_services/user/user.service';
import {EditCommentComponent} from './edit-comment/edit-comment.component';
import {SignUpDialogService} from '../../../modal/sign-up-popup/sign-up-dialog.service';
import {SaveInMediabookDialogService} from '../../../modal/save-in-mediabook/save-in-mediabook-dialog.service';
import {DeleteDialogService} from '../../../modal/delete/delete-dialog.service';
import {ShareViaEmailDialogService} from '../../../modal/share-via-email/share-via-email-dialog.service';
import {AlertDialogService} from '../../../modal/alert/alert-dialog.service';
import {PRO_USER_ROLES, SpaceValidator} from '../../../constant';
import {ProReviewsService} from '../../../_services/pro-reviews/pro-reviews.service';
import { Meta } from '@angular/platform-browser'; 
import { ZipcodeDialogService } from '../../../modal/change-zipcode/change-zipcode-dailog.service';

@Component({
  selector: 'app-image-gallery',
  templateUrl: './image-gallery.component.html',
  styleUrls: ['./image-gallery.component.scss'],
  standalone:false
})
export class ImageGalleryComponent implements OnInit, OnDestroy {
  public actionMenu: any = [{name: 'Flag'}];
  public myCommentActionMenu: any = [{name: 'Edit'}, {name: 'Delete'}];
  public commentActionMenu: any = [{name: 'Flag'}];
  public destroy$: any = new Subject<any>();
  public imgID: any;
  public submitted: any = false;
  public imgCarouselIndex: any = 0;
  public carouselArr: any = [];
  public imgObj: any;
  public commentList: any = [];
  public total_comments: any = 0;
  public imageData: any = [];
  public editDialogRef: MatDialogRef<EditCommentComponent>;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}`;
  public isDefaultImgView: any = true;
  public isURLCopied: any = false;
  public isFollowing: any = false;
  public nodeBBLoginUserSlug: any;
  public currentUser: any;
  public showMoreText: any = false;
  public selectedAction: any = {name: ''};
  public commentAction: any = {name: ''};
  public commentForm: UntypedFormGroup;
  public commentID: any;
  public description : any
  public proUserRoles: any = PRO_USER_ROLES;
  public socialShare: any[] = [
    {url: '', type: 'COPY', name: 'Copy link', icon: 'copy-url'},   
    // {url: '', type: 'EMAIL', name: 'Email', icon: 'email'},   
    {url: 'https://www.facebook.com/sharer/sharer.php', type: 'FACEBOOK', name: 'Facebook', icon: 'facebook-f'},
    {url: 'https://twitter.com/intent/tweet', type: 'TWEET', name: 'X', icon: 'twitter'},
    {url: 'https://www.linkedin.com/shareArticle', type: 'LINKEDIN', name: 'LinkedIn', icon: 'linkedin-in'},
    {url: 'https://api.whatsapp.com/send', type: 'WHATSAPP', name: 'Whatsapp', icon: 'whats-app'},
    {url: 'https://t.me/share/url', type: 'TELEGRAM', name: 'Telegram', icon: 'telegram'},
    {url: 'https://www.pinterest.com/', type: 'Pinterest', name: 'Pinterest', icon: 'pinterest'},
    {url: 'https://www.reddit.com/submit', type: 'REDDIT', name: 'Reddit', icon: 'reddit'},    
  ];
  public selectedSocialShare: any = {name: ''};
  public equalComments: any = false;
  public disable = false;
  public mediabookid: any;
  public story_url: any;
  public business: any;
  public proUser: any;
  public followDetails: any = {};
  public fromMediabook: boolean = false; 

  public proCardAuthor : any =[];
  public proCardAuthorBusiness : any = null;
  public itemType: any;
  public sessionUserLocation: any;
  public imageRefId: any;
  public SITE_URL = environment.SITE_URL;
  public fromMbSearchPage: boolean = false;
  public queryParams: any;

  constructor(private store: Store<AppState>, private mainService: MainService,
              public dialog: MatDialog, public location: Location,
              public alertDialogService: AlertDialogService,
              public router: Router, private formBuilder: UntypedFormBuilder,
              private readonly route: ActivatedRoute,
              private activatedRoute: ActivatedRoute,
              public sanitizer: DomSanitizer,
              private imgGalleryService: ImageGalleryService,
              private _userService: UserService,
              public signUpDialogService: SignUpDialogService,
              public saveInMediabookDialog: SaveInMediabookDialogService,
              private deleteDialog: DeleteDialogService,
              private shareViaEmailDialogService: ShareViaEmailDialogService,
              private meta: Meta,
              private proReviewsService: ProReviewsService,
              private cdRef: ChangeDetectorRef,
              private zipcodeDialogService: ZipcodeDialogService,
              @Inject(PLATFORM_ID) private platformId: Object
              ) {
    console.log('IMAGE GALLERY CONSTRUCTOR ===============');

    this.createForm();
    this.activatedRoute.params.subscribe((params) => {
      // checking if its media book slideshow or gallary
      if (this.router.url.includes('mediabook/slideshow')) {
        this.mediabookid = params['id'];
      } else if (this.router.url.includes('story/slideshow')) {
        this.story_url = params['story_url'];
      } else {
        this.imgID = params['id'];
      }
    });
    this.activatedRoute.queryParams.subscribe(params => {
      this.imageRefId = params['ref_id'];  
      
      // If we come from the MB search page
            if(params['mbSearch'] == 'true'){
console.log(params, 'params')
        this.fromMbSearchPage = params['mbSearch'];
        this.queryParams = {
          mbSearch: params['mbSearch'],
          searchInput: params['searchInput'],
          isCheckBoxChecked: params['checkboxValue'],
          ssa: params['ssa']
        }
        console.log(this.queryParams,'this.queryParams')
      }
  });

    this.zipcodeDialogService.sessionUserLocation
    .pipe(takeUntil(this.destroy$))
    .subscribe(
      (res: any) => {
        if (res && res.zip) {
          this.sessionUserLocation = res;
        } else if (!!this.currentUser?.business?.locations?.length!) {
          this.sessionUserLocation = {
            zip: this.currentUser.business.locations[0].location.zip,
            city: this.currentUser.business.locations[0].location.city
          }
        }
      },
      (err) => console.error("sessionUserLocation Error ==>", err)
    );
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo(0, 0);
    }
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if(params['from'] === "mediabook") {
        this.fromMediabook = true;
      }
    })
    this.getLoginUser();
    this.getProUser();
    this.getNodeBBLoginUserSlug();

    console.log('IMAGE GALLERY COMP ===============');
    this.meta.updateTag({property: 'og:title', content:'CUSTOM IMAGE META TITLE'})
    this.meta.updateTag({property: 'og:description', content:'IMAGE META DESCRIPTION'})
    

    if (this.mediabookid) {
      this.getImageListMediabook();
      //below code line was out of the condition and was put by ABid due to task 5341
      this.getSingleImageMediaBook();
    } else if (this.story_url) {
      this.getStoryImages();
    } else {
      this.getSingleImage();
      this.getSimilarImages();
      this.getComments();
    }
  }

  goTOBack() {
    if (this.story_url) {
      if (isPlatformBrowser(this.platformId)) {
        window.location.href = `${this.WP_STORIES_LINK}stories/${this.story_url}`;
      }
    } else if(this.fromMbSearchPage) {
      const urlPrefix: any = PRO_USER_ROLES.indexOf(this.currentUser.role) > -1 ? '/pro/manage-media' : '/user';
      this.router.navigate([`${urlPrefix}/${this.currentUser.username}/mediabooks`], {queryParams: this.queryParams});
     } else {
      this.location.back();
    }
  }

  // formateing xps description by nishant on 8/09/2022.EWO-2676 
  async getAuthorInfo(author: any) {
    // white space issue by nishant on 14/09/2022.EWO-2676
    this.description = this.imgObj.description.split('\n').map(x => !x ? '<div class="desc_space"></div>' : `<div>${x}</div><div class="desc_space"></div>`).join('')
    if (this.proUserRoles.indexOf(op.get(author, 'role')) > -1) {
      author.name = op.get(author, 'business.name.name');
      const locations: any = op.get(author, 'business.locations');
      const loc = locations && op.get(locations.find((o) => o.is_default), 'location');
      author.about_me = loc && op.get(loc, 'description');
      author.tagline = op.get(author, 'business.tagline');
      author.testimonials = op.get(author, 'business.testimonials');
      try {
        if(author && loc) {
          const res: any = await this.proReviewsService.reviewOverview(op.get(author, 'business.name._id'), op.get(loc, '_id'));
          author.avgRatings = op.get(res, 'data.0.avgRatings') ? op.get(res, 'data.0.avgRatings') : 0;
        } else {
          author.avgRatings = 0;
        }
      } catch(err) {
        author.avgRatings = 0;
      }
    } else {
      author.name = op.get(author, 'name');
      author.about_me = op.get(author, 'about_me');
    }
  }

  public getProcardAuthor(userId:string){
    this._userService.getProcardAuthor(userId)
    .then((res:any) => {
      this.proCardAuthor = res.data;
      this.proCardAuthorBusiness = res.data.business;
    }).catch((e) => {
    })
  }

  createForm() {
    this.commentForm = this.formBuilder.group({
      comment: ['', [Validators.required, SpaceValidator.cannotContainSpace]],
    });
  }

  get f() {
    return this.commentForm.controls;
  }

  updateActionMenu(isFlag: any) {
    this.actionMenu = [{name: (isFlag ? 'UnFlag' : 'Flag')}];
  }

  async menuChange(action) {
    this.selectedAction = {...this.selectedAction, name: ''};
    switch (action) {
      case 'Flag':
      case 'UnFlag':
        this.toggleFlag();
        this.updateActionMenu(action === 'Flag');
        break;
    }
  }

  getLoginUser() {
    this.store.select('loginUser')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
              });
  }


  getProUser() {
    this.store.select('pro')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.business = op.get(res.proUser, 'business');
        }
      });
  }

  checkUserLogin() {
    if (this.currentUser) {
      return true;
    } else {
      this.signUpDialogService.openModal(true);
      return false;
    }
  }

  async toggleFlag() {
    if (this.checkUserLogin()) {
      this.imgObj.like.is_flag = !this.imgObj.like.is_flag;
      this.likeOrFlagImage();
    }
  }

  async toggleLike(elem: any, rec: any) {
    if (this.currentUser) {
      this.disable = true;
      try {
        if (op.get(this.imgObj, 'like.is_like')) {
          const res = await this.imgGalleryService.likeOrFlagImage({
            user_id: op.get(this.currentUser, '_id'),
            image_id: rec._id,
            is_like: false,
            is_flag: false,
            api_type: 'like'
          });
          rec.total_like--;
          if (res) {
            this.imgObj.like.is_like = false;
            this.disable = false;
          }
        } else {
          const res = await this.imgGalleryService.likeOrFlagImage({
            user_id: op.get(this.currentUser, '_id'),
            image_id: rec._id,
            is_like: true,
            is_flag: false,
            api_type: 'like'
          });
          if (res) {
            this.imgObj.like.is_like = true;
            this.disable = false;
          }
          rec.total_like++;
        }
      } catch (e) {
        this.disable = false;
      }
    }
  }

  async likeOrFlagImage() {
    try {
      await this.imgGalleryService.likeOrFlagImage({
        user_id: this.currentUser._id,
        image_id: this.imgObj._id,
        is_like: this.imgObj.like.is_like,
        is_flag: this.imgObj.like.is_flag,
        api_type: 'flag'
      });
    } catch (e) {
    }
  }

  async getComments() {
    const resp: any = await this.imgGalleryService.getComments(this.imgID, false, true);
    this.total_comments = resp.data ? resp.data.total_comment : null;
    this.store.select('imageGallery')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && (res as any).commentsList) {
          this.commentList = (res as any).commentsList;
        }
      });
  }

  async readAllComment() {
    const resp: any = await this.imgGalleryService.getComments(this.imgID, true);
    if (resp.data.total_comment === resp.data.commentCount) {
      this.equalComments = true;
    }
  }

  async getSingleImage() {
    await this.imgGalleryService.getSingleImage(this.imgID);
    this.getImageGalleryList();
    this.store.select('imageGallery')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if ((res as any).image) {
          this.imgObj = (res as any).image;
          this.imgObj.description = this.imgObj.description.split('\n').map(x => !x ? '<div class="desc_space"></div>' : `<div>${x}</div><div class="desc_space"></div>`).join('')

          const like: any = (res as any).image.exp_like.find((o: any) => o.user_id === op.get(this.currentUser, '_id'));
          if (like) {
            this.imgObj.like = like;
            this.updateActionMenu(like.is_flag);
          } else {
            this.imgObj.like = {is_like: false, is_flag: false};
          }
          if (op.get(this.imgObj, 'author_id.username')) {
            this.getFollowerFollowingCount(op.get(this.imgObj, 'author_id.username'));
            this.getProcardAuthor(op.get(this.imgObj, 'author_id._id'));
            this.getAuthorInfo(this.imgObj.author_id);
          }
        }
      });
  }

  async getSingleImageMediaBook() {
    const res: any = await this.imgGalleryService.getSingleImage(this.imgID);
    this.imgObj = {};
    if (!!res.data && !!res.data._id!) {
      this.imgObj = res.data;
      console.log('IMAGE OBJECT ==========>' , this.imgObj);
      this.imgObj.description = this.imgObj.description.split('\n').map(x => !x ? '<div class="desc_space"></div>' : `<div>${x}</div><div class="desc_space"></div>`).join('')

      this.imgGalleryService.setMetatag$.next([
        // { name: 'og:description', content: this.imgObj.description},
        { property: 'og:description', content: this.imgObj.description},
        { property: 'og:title', content: (this.imgObj.subject ? this.imgObj.subject : this.imgObj.title)},
        { name: 'og:author', content:(this.imgObj.author_id.first_name + this.imgObj.author_id.last_name)},
        { property: 'og:image', content:this.imgObj.picture_1500_url}
      ]);
      const index = this.carouselArr.findIndex((o: any) => o._id === this.imgObj._id);
      if (index === -1) {
        this.carouselArr.unshift(this.imgObj);
      }
      this.imgObj.is_gallery = true;
      const like: any = res.data.exp_like.find((o: any) => o.user_id === this.currentUser && this.currentUser._id);
      if (like) {
        this.imgObj.like = like;
        this.updateActionMenu(like.is_flag);
      } else {
        this.imgObj.like = {is_like: false, is_flag: false};
      }
      if (this.imgObj && this.imgObj.author_id && this.imgObj.author_id.username) {
        this.getFollowerFollowingCount(this.imgObj.author_id.username);
      } else {
        this.followDetails['follower'] = 0
        this.followDetails['following'] = 0
      }
    }
    // added content to ImgObj
    this.imgObj.content = this.carouselArr.find(item => item._id === this.imgObj._id)?.content;
  }

  async getSimilarImages() {
    try {
      const res: any = await this.imgGalleryService.getSimilarImages(this.imgID);
      if (res && res.status === 'success') {
        this.imageData = res.imageData;
      }
    } catch(e) {
      console.log('timeout ....');
    }
  }

  async getImageGalleryList() {
    await this.imgGalleryService.getImageGalleryList(this.imgID);
    this.store.select('imageGallery')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (!!res.imgGalleryList) {
          this.carouselArr = res.imgGalleryList;
          const index = this.carouselArr.findIndex((o: any) => o._id === this.imgObj._id);
          if (index === -1) {
            this.carouselArr.unshift(this.imgObj);
          }
        }
      });
  }

  async getImageListMediabook() {
    const list: any = await this.imgGalleryService.getImageListMediabook(this.mediabookid);
    if (list && list.length) {
      this.carouselArr = list;
      this.imgID = op.get(list, '0._id');
      this.getSimilarImages();
      this.itemType = op.get(list, '0.type'); 
      const type = op.get(list, '0.type');
      // if (!['IMG', 'ST'].includes(type)) {
      //   this.getSingleImageMediaBook();
      // } else {
      //   this.imgObj = this.carouselArr.find(item => item._id == this.imgID);
      //   this.imgObj.is_gallery = true;
      //   if(this.imgObj && !!this.imgObj.exp_like){
      //   const like: any =  this.imgObj.exp_like.find((o: any) => o.user_id === this.currentUser && this.currentUser._id);
      //   if (like) {
      //     this.imgObj.like = like;
      //     this.updateActionMenu(like.is_flag);
      //   } else {
      //     this.imgObj.like = {is_like: false, is_flag: false};
      //   }
      // }
      //   if (this.imgObj && this.imgObj.author_id && this.imgObj.author_id.username) {
      //     this.getFollowerFollowingCount(this.imgObj.author_id.username);
      //     this.getProcardAuthor(this.imgObj.author_id._id);
      //   } else {
      //     this.followDetails['follower'] = 0
      //     this.followDetails['following'] = 0
      //   }
      //   this.cdRef.detectChanges();
      // }
      
      await this.getSingleImageMediaBook();
      await this.getProcardAuthor(this.imgObj.author_id._id);
      this.getComments();
    } else {
      if (op.get(this.currentUser, 'username')) {
        const PREFIX_URL: any = PRO_USER_ROLES.indexOf(op.get(this.currentUser, 'role')) > -1 ? '/pro/manage-media/' : '/user/';
        this.router.navigate([`${PREFIX_URL}${op.get(this.currentUser, 'username')}/mediabooks/${this.mediabookid}/items`]);
      }
    }
  }

  async getStoryImages() {
    console.log('STORY IMAGES');
    
    const list: any = await this.imgGalleryService.getStoryImages(this.story_url);
    if (list && list.length) {
      if(this.imageRefId){
        const index = list.findIndex((res) => res._id == this.imageRefId);
        this.imgCarouselIndex = index;
      }
      // if(index > 0) {
      //   const removeFrist = list.splice(0, index);
      //   list = list.concat(removeFrist); 
      // }
      this.carouselArr = list;
      this.imgID = op.get(list, '0._id');
      this.getSimilarImages();
      this.getSingleImageMediaBook();
      this.getComments();
    } else {
      this.router.navigate(['/']);
    }
  }

  openMenu($event: any) {
    $event.stopPropagation();
  }

  shareViaEmail() {
    if (this.currentUser) {
      this.shareViaEmailDialogService.share(this.imgObj).then(async (res) => {
        try {
          await this.imgGalleryService.shareViaEmail(this.imgObj._id, res);
          this.alertDialogService.alert('The email was sent.', '', '270px','Success');
        } catch (e) {
          this.alertDialogService.alert('Email not sent.', '', '320px', 'Email alert');
        }
      });
    }
  }

  openSaveImageModal() {
    this.saveInMediabookDialog.openModal(this.imgObj);
  }

  toggleImgView() {
    this.isDefaultImgView = !this.isDefaultImgView;
  }

  copyURL(event?:boolean) {
    if (isPlatformBrowser(this.platformId)) {
      const selBox: any = document.createElement('textarea');
      selBox.style.position = 'fixed';
      selBox.style.left = '0';
      selBox.style.top = '0';
      selBox.style.opacity = '0';
      selBox.value = `${environment.SITE_URL}${this.router.url}`;
      document.body.appendChild(selBox);
      selBox.focus();
      selBox.select();
      document.execCommand('copy');
      document.body.removeChild(selBox);
      if(!event) this.isURLCopied = true;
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

  async getFollowerFollowingCount(slug) {
    try {
      const resp: any = this.currentUser ? 
                          await this._userService.getFollowerFollowingCount(slug) :
                          await this._userService.publicFollowersInfo(slug);
      if (resp.status === 'success') {
        this.followDetails = resp.data;
        this.isFollowing = resp.data && resp.data.isFollowing;
      }
    } catch (e) {
    }
  }

  async followerFollowing(email) {
    try {
      const body: any = {};
      body.uuid = this.nodeBBLoginUserSlug.uuid;
      body.task = this.isFollowing ? 'unfollow' : 'follow';
      body.email = email;
      if (body.uuid && body.email) {
        await this._userService.followUnfollow(body);
        this.isFollowing = !this.isFollowing;
        if(body.task === 'follow') {
          this.followDetails.follower += 1; //update count without refresh
        }else{
          this.followDetails.follower -= 1; //update count without refresh
        }
      }
    } catch (e) {
    }
  }

  async onSubmit() {
    if (!this.submitted) {
      this.submitted = true;
    }
    if (this.commentForm.invalid) {
      return;
    }
    await this.imgGalleryService.saveComment({
      user_id: this.currentUser._id,
      image_id: this.imgObj._id,
      currentUser: this.currentUser,
      comment: this.commentForm.getRawValue().comment
    });
    this.imgObj.total_comment += 1;
    this.commentForm.reset();
    this.submitted = false;
  }

  updateCommentActionMenu(flagged_by: any) {
    if (_.isArray(flagged_by)) {
      const index = _.findIndex(flagged_by, (o) => o === this.currentUser._id);
      this.commentActionMenu = [{name: (index === -1 ? 'Flag' : 'UnFlag')}];
    } else {
      this.commentActionMenu = [{name: 'Flag'}];
    }
  }

  commentActionChange(action: any, commentObj: any) {
    this.commentAction = {...this.commentAction, name: ''};
    switch (action) {
      case 'Delete':
        this.deleteComment(commentObj._id);
        break;
      case 'Flag':
      case 'UnFlag':
        this.flagComment(commentObj);
        break;
      case 'Edit':
        this.editComment(commentObj);
        break;
    }
  }

  async deleteComment(commentID) {
    this.deleteDialog.delete('Are you sure you want to delete this comment?')
      .then(async () => {
        try {
          await this.imgGalleryService.deleteComment(this.imgID, commentID);
          await this.imgGalleryService.getComments(this.imgID);
        } catch (e) {
        }
      });
  }

  async flagComment(commentObj: any) {
    try {
      await this.imgGalleryService.flagComment(this.imgID, commentObj._id);
      if (_.isObject(commentObj) && _.isArray((commentObj as any).flagged_by)) {
        const index = _.findIndex((commentObj as any).flagged_by, (o) => o === this.currentUser._id);
        if (index === -1) {
          (commentObj as any).flags++;
          (commentObj as any).flagged_by.push(this.currentUser._id);
        } else {
          (commentObj as any).flags--;
          (commentObj as any).flagged_by.splice(index, 1);
        }
      } else {
        commentObj.flags++;
        commentObj.flagged_by.push(this.currentUser._id);
      }
    } catch (e) {
    }
  }

  async likeComment(commentObj: any) {
    try {
      await this.imgGalleryService.likeComment(this.imgID, commentObj._id);
      if (_.isObject(commentObj) && _.isArray((commentObj as any).liked_by)) {
        const index = _.findIndex((commentObj as any).liked_by, (o) => o === this.currentUser._id);
        if (index === -1) {
          (commentObj as any).likes++;
          (commentObj as any).liked_by.push(this.currentUser._id);
        } else {
          (commentObj as any).likes--;
          (commentObj as any).liked_by.splice(index, 1);
        }
      } else {
        (commentObj as any).likes++;
        (commentObj as any).liked_by.push(this.currentUser._id);
      }
    } catch (e) {
    }
  }

  editComment(commentObj) {
    commentObj.imgID = this.imgID;
    this.editDialogRef = this.dialog.open(EditCommentComponent, {
      disableClose: true,
      height: '320px',
      width: '400px',
      panelClass: 'edit-comment-dialog',
      data: commentObj
    });
  }


  resetForm() {
    this.commentForm.reset();
    this.submitted = false;
  }

  changeSocialShare(shareObj: any) {
    this.selectedSocialShare = {...this.selectedSocialShare, name: ''};
    let url = '';
    const title = this.imgObj.subject ? this.imgObj.subject : this.imgObj.title;
    switch (shareObj.type) {
      case 'FACEBOOK':
        url = `${shareObj.url}?u=${environment.SITE_URL}${this.router.url}&t=${title}`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(url, shareObj.type, 'height=500,width=500');
        }
        break;
      case 'TWEET':
        url = `${shareObj.url}?url=${environment.SITE_URL}${this.router.url}&text=${title}`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(url, shareObj.type, 'height=500,width=500');
        }
        break;
      case 'LINKEDIN':
        url = `${shareObj.url}?url=${environment.SITE_URL}${this.router.url}&title=${title}&mini=true`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(url, shareObj.type, 'height=500,width=500');
        }
        break;
      case 'TELEGRAM':
        url = `${shareObj.url}?url=${environment.SITE_URL}${this.router.url}&text=${title}`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(url, shareObj.type, 'height=500,width=500');
        }
        break;
      case 'WHATSAPP':
        const message = `Hey! I thought you might find this story interesting.\n${environment.SITE_URL}${this.router.url}`;
        url = `${shareObj.url}?text=${encodeURIComponent(message)}`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(url, shareObj.type, 'height=500,width=500');
        }
        break;
      case 'REDDIT':
        url = `${shareObj.url}?url=${environment.SITE_URL}${this.router.url}&title=${encodeURIComponent(title)}`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(url, shareObj.type, 'height=500,width=500');
        }
        break;
      case 'COPY':
        this.copyURL(true);
        break;
      case 'EMAIL':
        this.shareViaEmail();
        break;
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  async getNextMediaBookImageData(ind,flag) {
    console.log('getNextMediaBookImageData');
    
    let nextItem: any;
    if (!this.mediabookid && !this.story_url) {
      return;
    }
    if(!flag) {
     nextItem = (this.carouselArr.length === ind + 1) ? 0 : ind + 1;
     } else {
     nextItem = ind == 0 ? (this.carouselArr.length - 1) : ind - 1;
    }
    this.imgID = this.carouselArr[nextItem]._id;
    this.itemType = this.carouselArr[nextItem].type; 
    
    if (!!this.imgID) {
      // if (!['IMG', 'ST'].includes(this.carouselArr[nextItem].type)) {
        // this.getSingleImageMediaBook();
      // } else {
      //   this.imgObj = this.carouselArr[nextItem];
        
      //   this.imgObj.is_gallery = true;
      //   if(this.imgObj && !!this.imgObj.exp_like)
      //   {
      //     const like: any = this.imgObj.exp_like.find((o: any) => o.user_id === this.currentUser && this.currentUser._id);
      //   if (like) {
      //     this.imgObj.like = like;
      //     this.updateActionMenu(like.is_flag);
      //   } else {
      //     this.imgObj.like = {is_like: false, is_flag: false};
      //   }}
      //   if (this.imgObj && this.imgObj.author_id && this.imgObj.author_id.username) {
      //     this.getFollowerFollowingCount(this.imgObj.author_id.username);
      //     this.getProcardAuthor(this.imgObj.author_id._id);
      //   } else {
      //     this.followDetails['follower'] = 0
      //     this.followDetails['following'] = 0
      //   }
      //   this.cdRef.detectChanges();
      // }
      await this.getSingleImageMediaBook();
      await this.getProcardAuthor(this.imgObj.author_id._id);
      this.getSimilarImages();
      this.getComments();
    }
  }

  /**
   * Redirect to story page
   * @param item 
   */
  goToStory(item) {
    return `${this.WP_STORIES_LINK}stories/${item.content}/?ewologin=true`;
  }

  navigateTo(event: any, url: any){
    if(event.ctrlKey){
      if (isPlatformBrowser(this.platformId)) {
        window.open(url, '_blank');
      }
    } else {
      this.router.navigate([url])
    }
  }

  goToFindLocalPro(event: any, navigate: any, params: any){
    if(event.ctrlKey){
      let hasParam = false;
      for(const param in params) {
        if(!!params[param]){
          navigate = navigate + `${hasParam ? '&' : '?' }` + param + "=" + params[param];
          hasParam = true;
        }
      }
      if (isPlatformBrowser(this.platformId)) {
        window.open(navigate , "_blank");
      }
    } else {
      this.router.navigate([navigate], {queryParams: {...params}});
    }
  }
}
