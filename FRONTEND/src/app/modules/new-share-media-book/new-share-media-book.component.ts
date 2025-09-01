import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../_services/user/user.service';
import * as _ from "lodash";
import { PRO_USER_ROLES } from '../../constant';
import { MediaBookService } from '../../_services/media-book/media-book.service';
import { AlertDialogService } from '../../modal/alert/alert-dialog.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from '../../pages/ewo/user-profile/message/message.service';
import { SocketService } from '../../pages/ewo/user-profile/message/socket.service';
import { environment } from '../../../environments/environment';
import { ConfirmDialogService } from '../../modal/confirm/confirm-dialog.service';


@Component({
  selector: 'app-new-share-media-book',
  templateUrl: './new-share-media-book.component.html',
  styleUrls: ['./new-share-media-book.component.scss'],
  standalone:false
})
export class NewShareMediaBookComponent implements OnInit {
  @ViewChild("hiddenMemberLabel", { static: true }) hiddenMemberLabel;
  @ViewChild("hiddenEmailLabel", { static: true }) hiddenEmailLabel;
  public destroy$: any = new Subject<any>();
  public loading = false;
  public currentUser: any;
  public memberList: any = [];
  public filteredMemberList: any = [];
  public allUsers:any[] = [];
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
    private confirmDialogService: ConfirmDialogService
  ) {
    this.masterMemberSelected = false;
    this.masterEmailSelected = false;
    this.activatedRoute.queryParams.subscribe((params: any) => {
      this.shareType = params.type
      this.mediaBookId = params.mediaBookId
      this.mediabookName = params.mediabookName
      this.mediabookImgUrl = params.mediabookImgUrl
    });
  }

  ngOnInit() {
    if (this.mediaBookId) {
      this.getLoginUser();
    }
    this.getNodeBBLoginUserSlug();


  }

  @HostListener("document:click", ["$event.target"])
  public onClick(target) {
    if(this.shareType == 'Members'){
      const clickedInside =
      this.hiddenMemberLabel && this.hiddenMemberLabel.nativeElement
        ? this.hiddenMemberLabel.nativeElement.contains(target)
        : null;
      if (!clickedInside) {
        this.onCancelMemberSearchPopup();
      }
    }else if(this.shareType == 'Email'){
      const clickedInside =
      this.hiddenEmailLabel && this.hiddenEmailLabel.nativeElement
        ? this.hiddenEmailLabel.nativeElement.contains(target)
        : null;
      if (!clickedInside) {
        this.onCancelEmailSearchPopup()
      }
    }
    
  }

  onEnterKeyboardEvent(event: KeyboardEvent) {
    if(event.key === 'Enter')
    {
      this.onAddEmail();
    }
  }

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        if (this.currentUser) {
          this.loggedInUserId = this.currentUser._id
          if(this.shareType == 'Members'){
            this.getMembersList();
          }else if(this.shareType == 'Email'){
            this.getEmailList();
          }
        }
      });
  }

  //---------------for email ----------------------------

  getEmailList() {
    this.emailList = [];
    this.selectedEmailList = [];
    this.clonedEmailArray = [];
    this.masterEmailSelected = false;
    this.loading = true;
    this.spinner.show();
    const searchValue: any = '';
    this._userService.getEmailDirectory(searchValue).then((res: any) => {
      this.loading = false;
      this.spinner.hide();
      this.emailList = res.data.filter((item:any)=> item.email !== this.currentUser.email).sort((a, b) => a.email.localeCompare(b.email))
      this.emailList.forEach((item: any) => item["isSelected"] = false);
      this.clonedEmailArray = _.cloneDeep(this.emailList)
    }).catch((e: any) => {
      this.loading = false;
      this.spinner.hide();
      console.log('new-share-media-bookComponent -> getEmailList :: ', e);
    })
  }

  isAllEmailSelected(emailItem:any) {
    this.masterEmailSelected = this.emailList.every((item: any) => {
      return item.isSelected == true;
    })
    this.clonedEmailArray.forEach((element:any) => {
      if(element.email == emailItem.email){
        element.isSelected = emailItem.isSelected
      }
    });
    this.getCheckedEmailItemList();
  }

  checkUncheckAllEmail() {
    this.emailList.forEach((item: any) => item["isSelected"] = this.masterEmailSelected);
    this.clonedEmailArray.forEach((item: any) => item["isSelected"] = this.masterEmailSelected);
    this.getCheckedEmailItemList();
  }

  getCheckedEmailItemList() {
    this.selectedEmailList = [];
    this.selectedEmailList = this.emailList.filter((item: any) => item.isSelected == true)
  }

  async onAddEmail() {
    try {
      const validEmailsList:any = [];
      this.typedEmail = this.typedEmail.trim();
      const emailsList = this.typedEmail.split(',');
      const EMAIL_REGEXP: any = /^([a-zA-Z0-9_\-\.]+)@([a-zA-Z0-9_\-\.]+)\.([a-zA-Z]{2,5})$/;
      emailsList.forEach((email:any) => {
        email = email.trim()
        if(EMAIL_REGEXP.test(email)){
          validEmailsList.push(email)
        }
      });
      if(validEmailsList.length){
        const payload = {
          email: validEmailsList
        }
        this.isAddEmailDisable = true;
        await this._userService.addEmail(payload);
        this.typedEmail = '';
        this.isAddEmailDisable = false;
        this.getEmailList();
      }else{
        this.alertService.alert('Please enter at least one valid email.', '', '390px')
      }
    } catch (e) {
      console.log('new-share-media-bookComponent -> addEmail :: ', e);
    }
  }

  onSearchEmail(){
    const searchEmailText = this.searchEmailText.trim();
    if(searchEmailText) {
      this.searchedEmailList = this.clonedEmailArray.filter((item:any)=>{
        return (item.email.toLowerCase().indexOf(this.searchEmailText.toLowerCase() )!== -1)
      });
    } else {
      this.searchedEmailList = [];
    }
  }

  checkUncheckSearchedEmail(item:any){
    //for searched email array
    const searchIndex = this.searchedEmailList.findIndex((ele:any)=> {
      return ele.email == item.email
    })

    if(searchIndex !== -1){
      this.searchedEmailList[searchIndex].isSelected = item.isSelected
    }
    // clone emailArray
    const clonedIndex = this.clonedEmailArray.findIndex((ele:any)=> {
      return ele.email == item.email
    })

    if(clonedIndex !== -1){
      this.clonedEmailArray[clonedIndex].isSelected = item.isSelected
    }
  }


  onCancelEmailSearchPopup(){
    this.searchEmailText = '';
    this.searchedEmailList = [];
    this.clonedEmailArray = _.cloneDeep(this.emailList)
  }

  onDoneEmailSearchPopup(){
    this.emailList = _.cloneDeep(this.clonedEmailArray)
    this.masterEmailSelected = this.emailList.every((item: any) => {
      return item.isSelected == true;
    })
    this.getCheckedEmailItemList();
    this.searchEmailText = '';
    this.searchedEmailList = [];
  }

  async shareWithEmail() {
    try {
      if (this.selectedEmailList.length) {
        if (this.mediabookName && this.mediaBookId) {
          const payloadObj: any = {
            emails: this.selectedEmailList.map((element: any) => element.email).join(),
            subject: `Mediabook: ${this.mediabookName}`,
            message: `Sending you some cool content I found on EWO. Let me know what you think.`
          };
          this.isSaveLoader = true;
          this.spinner.show();
          await this.mediaBookService.shareMediaBook(this.mediaBookId, payloadObj);
          this.isSaveLoader = false;
          this.spinner.hide();
          this.alertService.alert("Mediabook shared successfully.", "", "320px", 'Success').then((res: any) => {
            this.onCancel();
          });
        }
      } else {
        this.alertService.alert('Please select at least 1 email address to share with.', '', '390px','No emails selected')
      }
    } catch (e) {
      this.isSaveLoader = false;
      console.log('new-share-media-bookComponent -> sendMediabookWithEmail :: ', e);
    }
  }

  //-------------------- for member -----------------------

  getMembersList() {
    this.memberList = [];
    this.filteredMemberList = [];
    this.selectedMembersList = [];
    this.clonedMemberArray = [];
    this.masterMemberSelected = false;
    this.loading = true;
    this.spinner.show();
    this._userService.follower_mutual_user(this.currentUser.username,'followers').then((res: any) => {
      this.loading = false;
      this.spinner.hide();
      this.memberList = res.data.sort((a, b) => a.fullname.localeCompare(b.fullname))
      this.memberList.forEach((item: any) => item["isSelected"] = false);
      this.filteredMemberList = this.memberList;
      this.clonedMemberArray = _.cloneDeep(this.memberList)
      this.allUsers = this.memberList.map(res => {
        return {_id : res._id, isSelected : res.isSelected}
      });
    }).catch((e: any) => {
      this.loading = false;
      this.spinner.hide();
      console.log('new-share-media-bookComponent -> getMembersList :: ', e);
    })
  }

  changefilterOption(id: any) {
    switch (id) {
      case "showAll":
        this.filteredMemberList = this.memberList.filter((item: any) => item.isFollowing == true || item.isFollowing == false)
        break;
      case "mutualOnly":
        this.filteredMemberList = this.memberList.filter((item: any) => item.isFollowing == true)
        break;
      case "followersOnly":
        this.filteredMemberList = this.memberList.filter((item: any) => item.isFollowing == false)
        break;
    }
    this.selectedMembersList = this.filteredMemberList.filter((item: any) => item.isSelected == true);
    this.masterMemberSelected = this.filteredMemberList.every((item: any) => {
      return item.isSelected == true;
    })
  }

  isAllMemberSelected(memberItem:any) {
    this.masterMemberSelected = this.memberList.every((item: any) => {
      return item.isSelected == true;
    })
    this.clonedMemberArray.forEach((element:any) => {
      const eleName = element.business_name ? element.business_name : element.fullname
      const memberName = memberItem.business_name ? memberItem.business_name : memberItem.fullname
      if(eleName == memberName){
        element.isSelected = memberItem.isSelected
      }
    });
    this.getCheckedMemberItemList();
    this.allUsers.forEach(element => {
      if (memberItem._id === element._id) {
        element.isSelected = memberItem.isSelected
      }
    });
  }

  checkUncheckAllMember() {
    this.memberList.forEach((item: any) => item["isSelected"] = this.masterMemberSelected);
    this.clonedMemberArray.forEach((item: any) => item["isSelected"] = this.masterMemberSelected);
    this.getCheckedMemberItemList();
    this.allUsers = this.filteredMemberList.map(res => {
      return {_id : res._id, isSelected : res.isSelected}
    });
  }

  getCheckedMemberItemList() {
    this.selectedMembersList = [];
    this.selectedMembersList = this.filteredMemberList.filter((item: any) => item.isSelected == true)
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

  async followerFollowing(item: any) {
    try {
      const body: any = {};
      body.uuid = this.nodeBBLoginUserSlug.uuid;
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

  onSearchMember(){
    const searchMemberText = this.searchMemberText.trim();
    if(searchMemberText) {
      this.searchedMemberList = this.filteredMemberList.filter((item:any)=>{
        const name = item.business_name ? item.business_name : item.fullname
        return (name.toLowerCase().indexOf(searchMemberText.toLowerCase() )!== -1)
      });
    } else {
      this.searchedMemberList = [];
    }
  }

  checkUncheckSearchedMember(item:any, event){
    const isSelected = event.target.checked;
    this.allUsers.forEach(element => {
      if (item._id === element._id) {
        element.isSelected = isSelected
      }
    });
    // const name = item.business_name ? item.business_name : item.fullname
    // //for searched member array
    // const searchIndex = this.searchedMemberList.findIndex((ele:any)=> {
    //   const eleName = ele.business_name ? ele.business_name : ele.fullname
    //   return eleName == name
    // })

    // if(searchIndex !== -1){
    //   this.searchedMemberList[searchIndex].isSelected = isSelected
    // }
    // // clone memberArray
    // const clonedIndex = this.clonedMemberArray.findIndex((ele:any)=> {
    //   const eleName = ele.business_name ? ele.business_name : ele.fullname
    //   return eleName == name
    // })

    // if(clonedIndex !== -1){
    //   this.clonedMemberArray[clonedIndex].isSelected = isSelected
    // }
  }

  onCancelMemberSearchPopup(){
    this.searchMemberText = '';
    this.searchedMemberList = [];
    this.clonedMemberArray = _.cloneDeep(this.memberList)
  }

  onDoneMemberSearchPopup(){
    this.filteredMemberList.forEach(element => {
      const userFound = this.allUsers.find(res => res._id === element._id);
      if (userFound) {
        element.isSelected = userFound.isSelected
      }
    });
    // this.memberList = _.cloneDeep(this.clonedMemberArray)
    // this.masterMemberSelected = this.memberList.every((item: any) => {
    //   return item.isSelected == true;
    // })
    this.changefilterOption(this.selectedFilter)
    // this.getCheckedMemberItemList();
    this.searchMemberText = '';
    this.searchedMemberList = [];
  }

  async shareWithMember() {
    try {
      if (this.selectedMembersList.length) {
        const notFollowing = this.selectedMembersList.find(ele => ele.isFollowing == false);
          if(notFollowing){
            this.alertService.alert('Mediabook sharing is only possible when mutual Follows are in place for all recipients. Please check your recipient list on the Followers page.'
            , '', '390px', 'Please ‘Follow’ member first', '', '', true, 'Done');
          } else {
          this.isSaveLoader = true;
          this.spinner.show();
          //for access mediabook to member
          await this.mediaBookService.accessMediaBook(this.mediaBookId, this.selectedMembersList.map((o: any) => {
            return { user: o._id, access: 0 };
          }));

          //for send mediabook message to member
          this.currentUser['receiverUser'] = this.selectedMembersList;
          this.selectedMembersList.map((x: any, i) => {
            this.messageService.getChatUserList(this.loggedInUserId)
              .subscribe(data => {
                var user = this.currentUser
                var first_name = user['receiverUser'][i].first_name
                var _id = user['receiverUser'][i]._id

                const username = this.currentUser.business_name ? this.currentUser.business_name : `${this.currentUser.first_name} ${this.currentUser.last_name.charAt(0).toUpperCase()}.`
                const mediabookImg = this.mediabookImgUrl;
                const mediabookName = this.mediabookName
                let obj = {
                  roomName: user['receiverUser']['business_name'] ? user['receiverUser']['business_name'] : first_name,
                  userIds: this.loggedInUserId + "," + _id,
                  message: this.currentUser.role == "pro-basic" ? 
                  `[[dynamicTitle]] <br><b>Title</b>: ${mediabookName}<br> <a href="/pro/user/${this.currentUser.username}/mediabooks/${this.mediaBookId}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"></a>` : 
                  `[[dynamicTitle]] <br><b>Title</b>: ${mediabookName}<br> <a href="/user/${this.currentUser.username}/mediabooks/${this.mediaBookId}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"></a>`,
                  mediabookId: this.mediaBookId,
                  senderId: this.loggedInUserId,
                  receiverId: _id,
                  picture_url: this.currentUser.picture_url,
                  sentTime: new Date()
                }
                if (data && data['data'].length > 0) {
                  let receiver = data['data'].find(e => e['user']['_id'] == _id);
                  if (!receiver) {
                    this.socketService.emit("send-first-message", obj)
                  } else {
                    let reqObjSocket = {
                      roomName: user['receiverUser']['business_name'] ? user['receiverUser']['business_name'] : first_name,
                      roomId: receiver.roomId,
                      message: this.currentUser.role == "pro-basic" ? 
                      `[[dynamicTitle]] <br><b>Title</b>: ${mediabookName}<br> <a href="/pro/user/${this.currentUser.username}/mediabooks/${this.mediaBookId}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"></a>` : 
                      `[[dynamicTitle]] <br><b>Title</b>: ${mediabookName}<br> <a href="/user/${this.currentUser.username}/mediabooks/${this.mediaBookId}/items"><img src= '${mediabookImg}' alt="mediabook image" width="50%"></a>`,
                      mediabookId: this.mediaBookId,
                      senderId: this.loggedInUserId,
                      messageId: receiver.messageId,
                      receiverId: _id,
                      sentTime: new Date()

                    }
                    this.socketService.emit("sendNewMessage", reqObjSocket);
                  }
                } else {
                  this.socketService.emit("send-first-message", obj)
                }
              })
          })
          
          this.isSaveLoader = false;
          this.spinner.hide();
          this.alertService.alert("Mediabook shared successfully.", "", "320px", 'Success').then((res: any) => {
            this.onCancel();
          });
       }
     } else {
        this.alertService.alert('Please select at least 1 member to share with.', '', '390px', 'No members selected')
      }
    } catch (e) {
      this.isSaveLoader = false;
      console.log('new-share-media-bookComponent -> sendMediabookWithMember :: ', e);
    }
  }

  //-------------for email and member -----------------------

  onSendMediabook() {
    if (this.shareType == 'Members') {
      this.shareWithMember()
    } else if (this.shareType == 'Email') {
      this.shareWithEmail()
    }
  }

  onCancel() {
    const loginRoleType = this.proUserRoles.indexOf(this.currentUser.role) > -1 ? '/pro/manage-media/' : '/user/';
    this.router.navigate([loginRoleType + this.currentUser.username + '/mediabooks/' + this.mediaBookId + '/items']);
  }

  async deleteEmail(emailItem: any) {
    const title: any = 'Delete selected item(s)?';
    const message: any = `Are you sure want to delete ${emailItem.email} ?`;
    const res = await this.confirmDialogService.confirm(title, message);
    if(res) {
      const response: any =  await this._userService.removeEmail(emailItem.email);
      if( response.message == "Email Address deleted successfully in email directory.") {
        this.emailList = this.emailList.filter(list => list.email != emailItem.email);
      }
    }
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
