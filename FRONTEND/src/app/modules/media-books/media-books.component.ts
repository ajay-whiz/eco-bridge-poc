import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {ActivatedRoute, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {debounceTime, distinctUntilChanged, takeUntil} from 'rxjs/operators';
import {Subject} from 'rxjs';
// import {ScrollEvent} from 'ngx-scroll-event'; // temp comment
import * as _ from 'lodash';

import {DeleteDialogService} from '../../modal/delete/delete-dialog.service';
import {MediaBookService} from '../../_services/media-book/media-book.service';
import {UserService} from '../../_services/user/user.service';
import {AppState} from '../../app.state';
import {CreateMediaBookComponent} from './create-media-book/create-media-book.component';
import {AlertDialogService} from '../../modal/alert/alert-dialog.service';
import {PRO_USER_ROLES} from '../../constant';
import { AddpopupDialogService } from "../../modal/AddPopupDelete/Addpopup-dialog.service";
import { USER_ROLES } from '../../constant';
import { ManageVanityLinksComponent } from './manage-vanity-links/manage-vanity-links.component';
@Component({
  selector: 'app-media-books',
  templateUrl: './media-books.component.html',
  styleUrls: ['./media-books.component.scss'],
  standalone:false
})
export class MediaBooksComponent implements OnInit, OnDestroy {

  public dialogCreateMediaBookRef: MatDialogRef<CreateMediaBookComponent>;
  // public manageVanityLinksDialogRef: MatDialogRef<ManageVanityLinksComponent>;
  public destroy$: any = new Subject<any>();
  public mediaBookList: any[];
  public ids: any;
  public actions: any = [{name: 'New Mediabook', disabled: false}, {name: 'Manage vanity links',disabled: false} ,{name: 'Delete Mediabook', disabled: true}];
  public searchMediabook: any = [{name: 'All Mediabooks', disabled: false}, {name: 'Private Mediabooks', disabled: false}, {name: 'Public Mediabooks', disabled: false}, {name: 'Shared (by others)', disabled: false}, {name: 'Saved Mediabooks', disabled: false}];
  public searchInput: any;
  public searchOutput: any = new Subject<string>();
  public pageNo: any = 1;
  public isScrollChange: any = false;
  public currentUser: any;
  public user: any;
  public selectAction: any = {name: ''};
  public selectedSearchAction: any = {name: 'All Mediabooks'};
  public proUserRoles: any = PRO_USER_ROLES;
  public userRoles: any = USER_ROLES;
  public mbOwnerDetails: any = {};
  public isSearched: boolean = false;
  public searchedVal: any;
  public isCheckBoxChecked: boolean = false;

  constructor(private store: Store<AppState>,
              public dialog: MatDialog,
              public router: Router,
              private alertDialogService: AlertDialogService,
              private activatedRoute: ActivatedRoute,
              private mediaBookService: MediaBookService,
              private _userService: UserService,
              private deleteDialog: DeleteDialogService,
              private addpopupservices:AddpopupDialogService,
             ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      if(params['mbSearch'] == 'true'){
        this.searchInput = params['searchInput'];
        this.isCheckBoxChecked = params['isCheckBoxChecked'] == 'true' ? true : false
        this.selectedSearchAction.name = params['ssa'];
        this.searchMediaBookByString();  
      }
    })
    // Debounce search.
    // this.searchOutput.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
    //   .subscribe((value) => {
    //     if (value) {
    //       const queryParams: any = {t: value, ssa: this.selectedSearchAction.name};
    //       if (this.selectedSearchAction.name === 'Selected Mediabooks') {
    //         queryParams.mbs = this.mediaBookList.filter((o: any) => o.checked).map((o: any) => o._id).join();
    //       }
    //       const urlPrefix: any = PRO_USER_ROLES.indexOf(this.currentUser.role) > -1 ? '/pro/manage-media' : '/user';
    //       this.router.navigate([`${urlPrefix}/${this.currentUser.username}/mediabooks/search`], {queryParams});
    //     }
    //   });
  }
///For preventing WhiteSpace in text field.
preventWhiteSpace(event:any){
  if(event.target.selectionStart === 0 && event.code === "Space"){
     event.preventDefault();
  }
  if(event.keyCode == 13){
    this.searchMediaBookByString();
  }
}
  async ngOnInit() {
    await this.getUserByUserName();
    this.mediaBookService.checkedMB.subscribe(res => {
      if (res) {
        const checkedMBs = this.mediaBookList.filter(res => res && res.checked)
        let MBList:any = []
        this.mediaBookList.forEach(element => {
          let arr:any;
          let allIds = res.map(id => id._id)
          if (allIds.includes(element._id)) {
            arr =  res.find(found => element._id === found._id)
          } else {
            arr = element
          }
          MBList.push(arr);
        });
        this.mediaBookList = MBList;
        this.checkboxChange()
      }
    })
    const userDetails:any = await this._userService.getUserByUserName(this.user.username, false);
    console.log('userDetails',userDetails)
    if (userDetails.data.role == 'user_basic') {
      this.mbOwnerDetails.mbOwnerLocation = userDetails.data.city + ', ' + userDetails.data.state_code; 
      this.mbOwnerDetails.mbOwnerCategory = userDetails.data.occupation; 
      this.mbOwnerDetails.display_name =  userDetails.data.first_name + ' ' + userDetails.data.last_name.charAt(0).toUpperCase();
      this.mbOwnerDetails.picture_url = userDetails.data.picture_url;
    } else{
      this.mbOwnerDetails.mbOwnerLocation = userDetails.data.business.locations[0].location.city + ', ' + userDetails.data.business.locations[0].location.state_code; 
      this.mbOwnerDetails.mbOwnerCategory = userDetails.data.business.category.name;     
      this.mbOwnerDetails.display_name =  userDetails.data.business_name;
      this.mbOwnerDetails.picture_url = userDetails.data.picture_url;
    }
    await this.getFollowerFollowingCount();
  }


searchMediaBookByString() {
  // this.searchOutput.next(this.searchInput)
  this.isSearched = false;
  // if (this.searchInput) {
    this.searchedVal = {t: this.searchInput, ssa: this.selectedSearchAction.name, checkboxValue: this.isCheckBoxChecked};
    if (this.selectedSearchAction.name === 'Selected Mediabooks') {
      this.searchedVal.mbs = this.mediaBookList.filter((o: any) => o.checked).map((o: any) => o._id).join();
     }
  //  }
    this.isSearched = true;
   }

  updateActionMenu() {
    if(this.mediaBookList && this.mediaBookList.length > 0 ){
    const MB = this.mediaBookList.filter((o: any) => !o.shared && !o.default);
    if (MB.length < 50) {
      this.actions = [{name: 'New Mediabook', disabled: false}, {name: 'Manage vanity links', disabled: false} , {name: 'Delete Mediabook', disabled: true}];
    } else {
      this.actions = [{name: 'Manage vanity links', disabled: true} , {name: 'Delete Mediabook', disabled: true}];
    }
  }

  }

  getUserByUserName() {
    this.store.select('user')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        console.log(res.user.data, 'user store');
        if (res && res.user && res.user.data) {
          this.user = res.user.data;
          this.getLoginUser();
        }
      });
  }

  getLoginUser() {
    this.store.select('loginUser')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        this.getMediaBooks();
        
      });
  }

  // flash scareen issue resolve by nishant on 21/10/2022.EWO-1541-NK.
   getMediaBooks() {
    const userID: any = this.currentUser && this.user && this.currentUser.username !== this.user.username && this.user._id;
     this.mediaBookService.getMediaBookList(this.pageNo, userID, true);
     this.store.select('mediaBook')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.list) {
          const sortedItems = _.sortBy(res.list, function (resp) {
            return resp.default ? 0 : 1;
          });
          // this.mediaBookList = [];
          // if(this.currentUser._id !== this.user._id){
          //   for(let i = 0; i < sortedItems.length; i++){
          //     sortedItems[i].sharing.map((data: any) => {
          //       if(data.user._id == this.currentUser._id){
          //         this.mediaBookList.push(sortedItems[i]);
          //       }
          //     })
          //   }
          // } else {
          //   this.mediaBookList = sortedItems.map((o: any) => {
          //     if (_.isObject(o.created_by)) {
          //       o.shared = o.created_by._id !== (this.user && this.user._id);
          //     } else {
          //       o.shared = o.created_by !== (this.user && this.user._id);
          //     }
          //     return o;
          //   });
          // }
          this.mediaBookList = sortedItems.map((o: any) => {
            if (_.isObject(o.created_by)) {
              o.shared = o.created_by._id !== (this.user && this.user._id);
            } else {
              o.shared = o.created_by !== (this.user && this.user._id);
            }
            return o;
          });

          this.updateActionMenu();
        }
      });
  }

   async getFollowerFollowingCount(){
    const response: any = await this._userService.getFollowerFollowingDatainMB(this.user.username);
    if(response && response.data) {
      this.mbOwnerDetails.mbOwnerFollowersCount = response.data.follower;
      this.mbOwnerDetails.mbOwnerFollowingCount = response.data.following;
    }
   }

  async scrollHandler($event: any) {
    if ($event.isReachingBottom && !this.isScrollChange && !$event.isReachingTop && !$event.isWindowEvent) {
      this.isScrollChange = true;
      this.pageNo++;
      const userID: any = this.currentUser && this.user && this.currentUser.username !== this.user.username && this.user._id;
      const resp: any = await this.mediaBookService.getMediaBookList(this.pageNo, userID);
      if (resp && resp.data && !resp.data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
    }
  }

  deleteMediaBook(ids: string, isDeleteFromSearch) {
  this.deleteDialog.delete('If you are sure, select Delete.')
      .then(async () => await this.mediaBookService.deleteMediaBook(ids, isDeleteFromSearch));
  }

  createMediabook() {
    this.dialogCreateMediaBookRef = this.dialog.open(CreateMediaBookComponent, {
      width: '485px',
      height: '',
      disableClose: true
    });
  }

  getImgForEmptyMB(name: string) {
    let URL: string;
    switch (name) {
      case 'Saved Items':
        URL = 'assets/img/mediabook/saved-items-mediabook.png';
        break;
      case 'Uploaded Items':
        URL = 'assets/img/mediabook/uploaded-items-mediabook.png';
        break;
      case 'About Us':
        URL = 'assets/img/mediabook/about-us.png';
        break;
      default:
        URL = 'assets/img/mediabook/new-mediabook.png';
    }
    return `${URL}`;
  }

  deleteSelectedMediaBook(id:any, isDeleteFromSearch) {
    const defaultORShare: any = this.mediaBookList.filter((o: any) => o.checked && (o.default || o.shared));
    if (defaultORShare && !defaultORShare.length) {
      const getIdes: any = this.mediaBookList.filter((o: any) => o.checked).map((o: any) => o._id);
      if (getIdes && getIdes.length) {
        this.deleteMediaBook(getIdes.join(), isDeleteFromSearch);
      }
    } else {
        const created_by= defaultORShare[0].created_by.username;
        const userId= this.currentUser._id
         if(created_by !== this.user.username ){
           this.addpopupservices.delete('If you are sure, select Delete below.')
           // remove shared mediabook by nishant on 3/11/2022.EWO-1778-NK.
           .then(async () => await 
            defaultORShare.map((o:any) => o._id).forEach(id => {
            this.mediaBookService.RemoveMediaBook(id, {user_id : userId})
           })
           );
         } else {
          this.alertDialogService.alert('Default/Shared mediabook cannot be deleted', '', '380px', 'Mediabook alert');
    }
  }
}
  actionChange(selectAction) {
    this.selectAction = {...this.selectAction, name: ''};
    switch (selectAction) {
      case 'New Mediabook':
        this.createMediabook();
        break;
      case 'Manage vanity links':
        this.manageVanityLink();
        break;
      case 'Delete Mediabook':
      this.deleteSelectedMediaBook(this.ids, this.isSearched);
        break;
    }
  }

  filterMB(selectAction){
    switch (selectAction){
      case 'Private':
        this.getMediaBookByFilter('private');
        break;

      case 'Public':
        this.getMediaBookByFilter('public');
        break;

      case 'Shared (by others)':
        this.getMediaBookByFilter('others');
        break;

      case 'Saved (by you)':
        this.getMediaBookByFilter('you');
        break;

      default:
        this.getMediaBooks();
    }
  }

  async getMediaBookByFilter(filterType: any){
    console.log(filterType, 'filterType');

    this.pageNo = 1;
    await this.mediaBookService.getMediaBookListByFilter(this.pageNo, undefined, {mbtype: filterType}, true);
    this.updateActionMenu();
  }

  checkboxChange() {
    const filterData: any = this.mediaBookList.filter((o) => o.checked);
    if (filterData && filterData.length > 0) {
      this.searchMediabook = this.searchMediabook.map((o) => {
        o.disabled = false;
        return o;
      });

      this.actions = this.actions.map((o) => {
        // if(o.name == 'Manage vanity links'){
        //   if(o.name == 'Manage vanity links' && filterData.length == 1 ){
        //     o.disabled = false;
        //   } else {
        //     o.disabled = true;
        //   }
        // }
        if(o.name == "Delete Mediabook"){
          if(o.name == 'Delete Mediabook' && filterData.length == 1){
            o.disabled = false;
          } else {
            o.disabled = true;
          }
        }
        return o;
      });
    } else {
      this.searchMediabook = this.searchMediabook.map((o) => {
        o.disabled = o.name === 'Selected Mediabooks';
        return o;
      });
      this.actions = this.actions.map((o) => {
        o.disabled = o.name === 'Delete Mediabook'
        return o;
      });
    }
  }

  searchMenuChange() {
    if (this.selectedSearchAction === 'View mediabooks') {
      this.selectedSearchAction = this.selectedSearchAction.map((o) => {
        o.disabled = o.name !== 'View mediabooks';
        return o;
      });
    }
    switch (this.selectedSearchAction.name) {
      case 'View Mediabooks':
        this.selectedSearchAction = {...this.selectedSearchAction, name: 'View Mediabooks'};
        break;
      case 'Selected Mediabooks':
        this.selectedSearchAction = {...this.selectedSearchAction, name: 'Selected Mediabooks'};
        break;
    }
  }
  
  checkBoxValue(event){
    this.isCheckBoxChecked = event.target.checked;
  }

  manageVanityLink(){
    let selectedMediaBook = this.mediaBookList.filter((o: any) => o.checked);
    if(selectedMediaBook.length == 0){
      selectedMediaBook = this.mediaBookList.filter((item) =>item.default);
    }

    const manageVanityLinksDialogRef = this.dialog.open(ManageVanityLinksComponent, {
      disableClose: true,
      // height: "630px",
      width: "750px",
      panelClass: "share-mediabook-item-dialog",
      data: {
        items: selectedMediaBook,
        mediaBookID: selectedMediaBook[0]._id,
        currentUser: {...this.currentUser}
      },
    });

    manageVanityLinksDialogRef.afterClosed().subscribe((res) => {
      console.log(res, 'afterclose');
      if (res === 'cancel'){
        this.checkboxChange();
      } else if (res === 'done') {
        this.mediaBookList.map((o) => o.checked = false);
      } else if (res === 'linkDeleted') {
        this.getMediaBooks();
      }
    })
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

  async changeMediabookNotes(_id: any, notes: any) {
    await this.mediaBookService.updateMediaBook(_id, {notes: notes});
  }

  getMediaBookType(mb){
    if(mb?.private && !mb?.shared){
      return 'Mediabook (private)'
    }
    if(mb?.shared){
      return 'Mediabook (shared)'
    }
    return 'Mediabook'
  }
}
