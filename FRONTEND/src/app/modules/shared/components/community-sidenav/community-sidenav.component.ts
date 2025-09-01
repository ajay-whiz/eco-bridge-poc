import { Component, Inject, OnInit, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { takeUntil, take } from "rxjs/operators";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import * as _ from "lodash";
import { PRO_USER_ROLES } from "../../../../constant";
import { environment } from "../../../../../environments/environment";
import { UserService } from "../../../../_services/user/user.service";
@Component({
  selector: "app-community-sidenav",
  templateUrl: "./community-sidenav.component.html",
  styleUrls: ["./community-sidenav.component.scss"],
  standalone:false
})
export class CommunitySidenavComponent implements OnInit {
  public sideNavItems: any[] = [];
  public currentUser: any;
  public destroy$: any = new Subject<any>();
  public communityUrl: any;
  public profileUrl: any;
  public user: any;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    public router: Router,
    private arouter: ActivatedRoute,
    private store: Store<any>,
    private activatedRoute: ActivatedRoute,
    private userService: UserService
  ) {
  }

  async ngOnInit() {
    this.getLoginUser();
    this.user = (await this.userService.getUserByUserName(this.arouter.parent.parent.snapshot.params['username']))['data'];
    // this.userName = localStorage.getItem('userName');
    this.profileUrl = `${environment.DISSCUSSION_LINK}user/${this.user.username}`;
    if (this.currentUser.username != this.user.username) {
      this.communityUrl = `${environment.DISSCUSSION_LINK}user/${this.user.username}/activity`;
    } else {
      this.communityUrl = `${environment.DISSCUSSION_LINK}notifications`;
    }
    if (PRO_USER_ROLES.indexOf(this.user.role) > -1) {
      this.sideNavItems = [
        { name: "Notifications", link: `${this.communityUrl}` , title:" " },
        { name: "My Activity", link: `${this.profileUrl}/activity`,title:" "  },
        {
          name: "Followers",
          link: `/pro/user/${this.user.username}/conversations/followers`,
          title: "Members following me"
        },
        { name: "Following", 
        link: `/pro/user/${this.user.username}/conversations/following`,
        title:'Members I am Following'
        },
      ];
    } else {
      this.sideNavItems = [
        { name: "Notifications", link: `${this.communityUrl}`,title:" " },
        { name: "My Activity", link: `${this.profileUrl}/activity`, title:" " },
        {
          name: "Followers",
          link: `/user/${this.user.username}/conversations/followers`,
          title: "Members following me"
        },
        { name: "Following",
         link: `/user/${this.user.username}/conversations/following`,
         title:'Members I am Following'
         },
      ];
    }
  }
  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
  }
  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
