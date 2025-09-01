import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { Store } from "@ngrx/store";
import * as op from "object-path"
import { AppState } from "../../../../../app.state";
import * as _ from "lodash";
import { UserService } from "../../../../../_services/user/user.service";
import { CustomFilterService } from "../../../../../modules/shared/services/custom-filter.service";
import {Router} from '@angular/router';
import { DomSanitizer } from "@angular/platform-browser";
import { ContactUsService } from "../../../../../modal/pro-modal/contact-us/contact-us.service";
import { SignUpDialogService } from "../../../../../modal/sign-up-popup/sign-up-dialog.service";
@Component({
    selector: "app-pros-card",
    templateUrl: "./pros-card.component.html",
    styleUrls: ["./pros-card.component.scss", "../find-pros-details.component.scss"],
    standalone:false
})

export class ProsCardComponent implements OnInit, OnChanges {
    @Input() prosDetails;
    showContactInfo: boolean = false;
    infinite=true;
    autoplay=false;
    speed=2000;
    index=0;
    virtual: any;
    public currentUser:any;
    public showMenu: boolean = false;
    public selectedUser: any;
    public currentIndex: any = 0;
    constructor(
        private readonly customFilterService: CustomFilterService, 
        private readonly store: Store<AppState>,
        private readonly _userService: UserService,
        private router: Router,
        private contactUsDialogService: ContactUsService,
        private signUpDialogService: SignUpDialogService,
      public sanitizer:DomSanitizer
        ) {}

    ngOnChanges(changes: SimpleChanges): void {
        if(changes['prosDetails'].currentValue) {
            this.getFollowingFollowers();
        }
    }

    ngOnInit(): void {
        this.customFilterService.hideAllPhoneNumber.subscribe(flag => {
            this.showContactInfo = flag;
        })
        // virtual pros issue by nishant on 14/09/2022.EWO-2560
      this.virtual = window.location.href.includes("virtual");
      this.getSelectedUserName(this.prosDetails.user.username);
      this. getLoginUser();
    }

    viewPhoneNumber() {
        this.store.select("loginUser").subscribe((res) => {
            var currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
            if (currentUser) {
                this.customFilterService.hideAllPhoneNumber.next(false)
                this.showContactInfo = true;
            }
        })
    }

    getLocInfo(loc: any) {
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
        
        obj.hide_address=op.get(loc, "hide_address");
        obj.address1 = obj.address1.join(", ");
        obj.address1 = [obj.address1, op.get(loc, "zip")].join(" ");
        return obj;
    }

    public getFollowingFollowers(): void {
        this._userService.getFollowerFollowingCount(this.prosDetails.user.username).then((response: any) => {
            this.prosDetails.user.followers = response && response.data && response.data.follower;
            this.prosDetails.user.following = response && response.data && response.data.following;
        }).catch(err => console.error('Error :: getFollowingFollowers ==>', err))
    }

    openAboutusMB(){
        this.router.navigate(['/pro/manage-media/' + this.prosDetails.user.username + '/mediabooks/' + this.prosDetails.mediabooks._id + '/items']);
    }

    getLoginUser() {
        this.store.select("loginUser").subscribe((res) => {
            this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        })
    }
    
    async getSelectedUserName(username) {
        this.selectedUser = await this._userService.getUserByUserName(username, false);
      }
    

    contactUs() {
        if (!this.currentUser) {
          this.showMenu = true;
          this.signUpDialogService.openModal(true);
        } else {
          this.currentUser["receiverUser"] = this.selectedUser;
          this.contactUsDialogService.openContactUsModal(this.currentUser);
        }
      }

      redirectToLocation(address: any) {
        let url = "https://www.google.com/maps/search/?api=1&query=";
        let econdedUrl = encodeURI(address);
        url = url.concat(econdedUrl);
        window.open(url, "_blank");
      }
}
