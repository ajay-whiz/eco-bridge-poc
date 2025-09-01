import { AuthService } from './../../../../../_services/auth/auth.service';
import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { take, takeUntil } from 'rxjs/operators';
import { PRO_USER_ROLES } from '../../../../../constant';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../../_services/user/user.service';
import { environment } from '../../../../../../environments/environment';
import * as _ from "lodash";
import * as op from "object-path";

@Component({
  selector: 'app-following',
  templateUrl: './following.component.html',
  styleUrls: ['./following.component.scss'],
  standalone:false
})
export class FollowingComponent implements OnInit {
  public destroy$: any = new Subject<any>();
  public loading = false;
  public currentUser: any;
  public nodeBBLoginUserSlug: any;
  public loggedInUserId:any='';
  public memberList: any = [];
  public filteredMemberList: any = [];
  public selectedMembersList: any = [];
  public clonedMemberArray:any = [];
  public masterMemberSelected: boolean;
  public proUserRoles: any = PRO_USER_ROLES;
  public masterEmailSelected: boolean;
  public searchedMemberList: any = [];
  public searchMemberText:any = '';
  public followUnfollowLoader: boolean = false;
  public WP_LINK = `${environment.WP_LINK}`;
  selectedFilter: any = 'showAll';
  filters = [
    { id: 'showAll', name: 'Show All' },
    { id: 'mutualOnly', name: 'Mutual only' },
    { id: 'followingOnly', name: 'Following only' }
  ];
  public user: any;

  constructor(
    private store: Store<any>,
    private spinner: NgxSpinnerService,
    private _userService: UserService,
    private auth: AuthService
  ) {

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
    this._userService.follower_mutual_user(this.user.username,'following').then((res: any) => {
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
  getNodeBBLoginUserSlug() {
    this.store.select('nodeBB')
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (res) => {
        if (res && res.loginUserSlug && res.loginUserSlug.data) {
          this.nodeBBLoginUserSlug = res.loginUserSlug.data;
        }
      });
  }

  changefilterOption(id: any) {
    const searchMemberText = this.searchMemberText.trim();
    switch (id) {
      case "showAll":
        this.filteredMemberList = [...this.memberList];
        break;
      case "mutualOnly":
        this.filteredMemberList = [...this.memberList].filter((item: any) => item.isFollowing == true)
        break;
      case "followingOnly":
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
      this.searchedMemberList =[];
    }
  }

  
  async followerFollowing(item: any) {
    try {
      const currentIndex = this.memberList.findIndex( elm => elm.username === item.username);
      const body: any = {};
      body.uuid = this.nodeBBLoginUserSlug.uuid;
      body.task = 'unfollow';
      body.email = item.email;
      if (body.uuid && body.email) {
        this.followUnfollowLoader = true;
        this.spinner.show()
        await this._userService.followUnfollow(body);
        this.followUnfollowLoader = false;
        this.spinner.hide();
        this.memberList.splice(currentIndex, 1);
        this.changefilterOption(this.selectedFilter);
      }
    } catch (e) {
      this.followUnfollowLoader = false;
      console.log('followingComponent -> followerFollowing :: ', e);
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
