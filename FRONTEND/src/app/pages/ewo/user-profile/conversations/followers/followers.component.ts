import { AuthService } from './../../../../../_services/auth/auth.service';
import { take } from 'rxjs/operators';
import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../../../../_services/user/user.service';
import * as _ from "lodash";
import { PRO_USER_ROLES } from '../../../../../constant';
import { MediaBookService } from '../../../../../_services/media-book/media-book.service';
import { AlertDialogService } from '../../../../../modal/alert/alert-dialog.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from '../../message/message.service';
import { SocketService } from '../../message/socket.service';
import { environment } from '../../../../../../environments/environment';
import { ConfirmDialogService } from '../../../../../modal/confirm/confirm-dialog.service';
import * as op from "object-path";

@Component({
  selector: 'app-followers',
  templateUrl: './followers.component.html',
  styleUrls: ['./followers.component.scss'],
  standalone:false
})
export class FollowersComponent implements OnInit {
  @ViewChild("hiddenMemberLabel") hiddenMemberLabel;
  @ViewChild("hiddenEmailLabel") hiddenEmailLabel;
  public destroy$: any = new Subject<any>();
  public loading = false;
  public currentUser: any;
  public memberList: any = [];
  public filteredMemberList: any = [];
  public selectedMembersList: any = [];
  public clonedMemberArray:any = [];
  public masterMemberSelected: boolean;
  public proUserRoles: any = PRO_USER_ROLES;
  public serverURL: any = environment.apiUrl;
  public emailList: any = [];
  public selectedEmailList: any = [];
  public clonedEmailArray: any = [];
  public masterEmailSelected: boolean;
  public typedEmail: any = '';
  public isAddEmailDisable: boolean = false;
  public searchedEmailList: any = [];
  public searchEmailText:any = '';
  public searchedMemberList: any = [];
  public searchMemberText:any = '';

  public isSaveLoader: boolean = false;
  public followUnfollowLoader: boolean = false;

  public WP_LINK = `${environment.WP_LINK}`;

  selectedFilter: any = 'showAll';
  filters = [
    { id: 'showAll', name: 'Show All' },
    { id: 'mutualOnly', name: 'Mutual only' },
    { id: 'followersOnly', name: 'Followers only' }
  ];
  public shareType: any = '';
  public mediaBookId: any = '';
  public mediabookName: any = '';
  public mediabookImgUrl: any = '';
  public nodeBBLoginUserSlug: any;
  public loggedInUserId:any='';
  public user: any;


  constructor(
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private _userService: UserService,
    private mediaBookService: MediaBookService,
    private store: Store<any>,
    private alertService: AlertDialogService,
    private router: Router,
    private messageService: MessageService,
    private socketService: SocketService,
    private confirmDialogService: ConfirmDialogService,
    private auth: AuthService,
  ) {
    this.masterMemberSelected = false;
    this.masterEmailSelected = false;
  }

  async ngOnInit() {
    await this.getLoginUser();
    await this.getProUser();
    await this.getNodeBBLoginUserSlug();
  }

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        if (this.currentUser) {
          this.loggedInUserId = this.currentUser._id;
        //  this.getMembersList();
          this.getUserByUserName();
        }
      });
  }

  getUserByUserName(){
    try {
      this.store.select("user").pipe(takeUntil(this.destroy$)).subscribe(async (res) => {
        console.log(res, 'getUserByUserName')
        const user = op.get(res, 'user.data');
        if(user){
          this.user = user;
          this.getMembersList();
          console.log(user.username !== op.get(this.currentUser, "username"), op.get(this.currentUser, "username"))
          if (user.username !== op.get(this.currentUser, "username")) {
            await this.auth.getProUser(user._id);
          }
        }
      })
    } catch (e) {
      console.log("FollowingComponent -> getUserByUserName :: ", e);
    }
  }

  getProUser(){
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$), take(1)).subscribe((res) => {
        console.log(res, 'getProUser')

      })
  }

  getMembersList() {
    this.memberList = [];
    this.filteredMemberList = [];
    this.selectedMembersList = [];
    this.clonedMemberArray = [];
    this.masterMemberSelected = false;
    this.loading = true;
    this.spinner.show();
    this._userService.follower_mutual_user(this.user.username,'followers').then((res: any) => {
      this.loading = false;
      this.spinner.hide();
      // this.memberList = res.data
      this.memberList = res.data.sort((a, b) => a.fullname.localeCompare(b.fullname))
      this.memberList.forEach((item: any) => item["isSelected"] = false);
      this.filteredMemberList = this.memberList;
      // this.searchedMemberList = this.filteredMemberList;
      this.clonedMemberArray = _.cloneDeep(this.memberList)
    }).catch((e: any) => {
      this.loading = false;
      this.spinner.hide();
      console.log('followersComponent -> getMembersList :: ', e);
    })
  }

  changefilterOption(id: any) {
    const searchMemberText = this.searchMemberText.trim();
    switch (id) {
      case "showAll":
        this.filteredMemberList = [...this.memberList].filter((item: any) => item.isFollowing == true || item.isFollowing == false)
        break;
      case "mutualOnly":
        this.filteredMemberList = [...this.memberList].filter((item: any) => item.isFollowing == true)
        break;
      case "followersOnly":
        this.filteredMemberList = [...this.memberList].filter((item: any) => item.isFollowing == false)
        break;
    }
    if (!!searchMemberText) {
      this.filteredMemberList = this.filteredMemberList.filter((item:any)=>{
        const name = item.business_name ? item.business_name : item.fullname
        return (name.toLowerCase().indexOf(searchMemberText.toLowerCase() )!== -1)
      });
      this.searchedMemberList = this.filteredMemberList;
    } else {
      this.searchedMemberList = [];
    }
  }

  getNodeBBLoginUserSlug() {
    this.store.select('nodeBB')
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res) => {
        console.log(res, 'nodeBB')
        if (res && res.loginUserSlug && res.loginUserSlug.data) {
          this.nodeBBLoginUserSlug = res.loginUserSlug.data;
        }
      });
  }

  async followerFollowing(item: any) {
    try {
      const body: any = {};
      body.uuid = this.nodeBBLoginUserSlug.uuid;
      console.log(this.nodeBBLoginUserSlug, 'nodeBBLoginUserSlug')
      body.task = item.isFollowing ? 'unfollow' : 'follow';
      body.email = item.email;
      if (body.uuid && body.email) {
        this.followUnfollowLoader = true;
        this.spinner.show()
        await this._userService.followUnfollow(body);
        this.followUnfollowLoader = false;
        this.spinner.hide()
        item.isFollowing = !item.isFollowing
        this.changefilterOption(this.selectedFilter)
      }
    } catch (e) {
      this.followUnfollowLoader = false;
      console.log('new-share-media-bookComponent -> followerFollowing :: ', e);
    }
  }

  // onSearch
  onSearchMember(){
    this.changefilterOption(this.selectedFilter);
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

}
