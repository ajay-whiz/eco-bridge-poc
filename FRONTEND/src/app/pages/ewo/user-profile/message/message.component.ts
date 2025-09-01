import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { Location, ViewportScroller } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import * as _ from 'lodash';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { ChatService } from '../../../../_services/chat/chat.service';
import { SocketService } from './socket.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../_services/auth/auth.service';
import { MessageService } from './message.service';
import { MainService } from '../../../../_services/main.service';
import { takeUntil } from 'rxjs/operators';
import { AnyRecord } from 'dns';
import { environment } from "../../../../../environments/environment";
import { AlertDialogService } from '../../../../modal/alert/alert-dialog.service';
import * as op from "object-path";
import { NgxSpinnerService } from 'ngx-spinner';
import { ProUserService } from '../../../../_services/pro-user/pro-user.service';
import { MatDialog } from '@angular/material/dialog';
import { SendVideoComponent } from './send-video/send-video.component';

@Component({
  selector: 'app-message',
  templateUrl: './message.component.html',
  styleUrls: ['./message.component.scss'],
  standalone:false
})
export class MessageComponent implements OnInit, OnDestroy {
  @ViewChild('scroll') public scroll: ElementRef;
  myControl = new UntypedFormControl();
  messageList = [];
  totalUserList: number = 0;
  isBlocked: boolean = false;
  currDate = new Date();

  selectedUserForChat: any
  isLoader: boolean = false;
  isLoadingup: boolean = false;
  isEwoTeamChatMessages: boolean = false;
  isEwoTeamChat: boolean = false;
  recipientUserChatDetails: any
  activeUserChatDetails: any
  chatDetails: any
  original: string;
  searchKey: string = "";
  mySubscribe: any;
  private page:number = 1;
  private perPage:number = 10;
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '120px',
    minHeight: '120px',
    maxHeight: '120px',
    width: 'auto',
    minWidth: '0',
    translate: 'no',
    enableToolbar: true,
    showToolbar: true,
    placeholder: 'Write a message...',
    defaultParagraphSeparator: '',
    defaultFontName: '',
    defaultFontSize: '',
    fonts: [
      { class: 'arial', name: 'Arial' },
      { class: 'times-new-roman', name: 'Times New Roman' },
      { class: 'calibri', name: 'Calibri' },
      { class: 'comic-sans-ms', name: 'Comic Sans MS' }
    ],
    customClasses: [
      {
        name: 'quote',
        class: 'quote',
      },
      {
        name: 'redText',
        class: 'redText'
      },
      {
        name: 'titleText',
        class: 'titleText',
        tag: 'h1',
      },
    ],
    sanitize: false,
    toolbarPosition: 'bottom',
    toolbarHiddenButtons: [
      [
        'undo',
        'redo',
        'bold',
        'italic',
        'underline',
        'strikeThrough',
        'subscript',
        'superscript',
        'justifyLeft',
        'justifyCenter',
        'justifyRight',
        'justifyFull',
        'indent',
        'outdent',
        'heading',
        'fontName',

      ],
      [
        'fontSize',
        'textColor',
        'backgroundColor',
        'customClasses',
        'link',
        'insertVideo',
        'unlink',
        'insertHorizontalRule',
        'removeFormat',
        'toggleEditorMode'
      ]
    ]
  };

  fulldays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  activatedUserChat: any;
  dataList: any = {};
  skip = 10;
  limit = 10;
  isSearching: boolean = false;
  name = 'Angular 6';
  htmlContent = '';
  public destroy$: any = new Subject<any>();
  public memberView: any = 'allMember';
  public currentUser: any = {};
  public roomID: any;
  public isVisible: boolean = true;
  // public selectedChatUser: any;
  public selectedMemberType: string = 'allMember';
  // public realMsg: any;
  // chatList: any;
  public userdata: any;
  public messageReciever: any;
  searchMessageName: string = '';
  filterBy: any;
  chatUsers: any[];
  public messageId:string;
  public unreadMessage:number = 0;
  public replyTomsg: boolean = false;
  public isBlocking:boolean = false;

  constructor(
    public socketService: SocketService,
    private route: ActivatedRoute,
    private router: Router,
    private messageService: MessageService,
    private authService: AuthService,
    private _mainService: MainService,
    private spinner: NgxSpinnerService,
    private store: Store<any>,
    private alertDialog: AlertDialogService,
    private chatService: ChatService,
    public proUserService: ProUserService,
    public dialog: MatDialog
  ) {
    // this.socketService.putOnlineStatus();
    this.route.queryParams.subscribe(params => {
      this.messageId = params['id']
    });
    this.getLoginUser()
    this.getChats();
    this.getDataFromSocket();
    this.getBlockedUser();
    this.router.onSameUrlNavigation = "ignore";
  }

  ngOnInit() {
    this.connected();
    this.disconnected();
    this.getFistMessageSocket();
    // this.doGetAllChatDetails();
    // this.socketService.unreadID.pipe(takeUntil(this.destroy$)).subscribe((user:any)=>{
    //   if(user){
    //     this.dataList.data.map((res: any) => {
    //       if (res.user._id === user.user._id) {
    //         res.unreadCount = user.isUnread ? res.unreadCount - 1 : res.unreadCount + 1;
    //       }
    //       return res;
    //     });
    //   }
    // });
    this.socketService.unreadID.pipe(takeUntil(this.destroy$)).subscribe((user:any)=>{
      if(user){
        this.dataList.data.map((res: any) => {
          if (res.user._id === user.senderId) {
            res.unreadCount = 0;
          }
          return res;
        });
      }
    });
  }

  flagMessageDialog(message, flag) {

    if(flag) {
      message.flagged = true
    } else {
      message.flagged = false
    }

    const flagData = {
      receiverId: this.activatedUserChat.user._id,
      senderId: this.currentUser['_id'],
      messageId: message._id,
      status: flag
    };
    if(flag) {
      this.alertDialog.FlagMessageComponent('', '510px', flagData).then(
        res => {
          if (res) {
            this.messageList = this.messageList.map(msg => ({
              ...msg,
              flagged: msg._id === message._id ? true : message.flagged,
              issueType: msg._id === message._id ? res : null
            }))
          }
        }
      )
    } else {
      this.chatService.blockUser({...flagData, type: message.issueType}).subscribe((res:any)=> {
        message.flagged = false;
        this.alertDialog.alert('Content has been unflagged.', '', '370px','Success')
      });
    }
  }

  formatDate(someDateTimeStamp) {
    var dt = new Date(someDateTimeStamp),
      date = dt.getDate(),
      month = this.months[dt.getMonth()],
      timeDiff = someDateTimeStamp - Date.now(),
      diffDays = new Date().getDate() - date,
      diffMonths = new Date().getMonth() - dt.getMonth(),
      diffYears = new Date().getFullYear() - dt.getFullYear();

    if (diffYears === 0 && diffDays === 0 && diffMonths === 0) {
      return this.formatAMPM(someDateTimeStamp);
    } else if (diffYears === 0 && diffDays === 1) {
      return "Yesterday";
    } else {
      return month + " " + date + ", " + dt.getFullYear();
    }
  }

  formatAMPM(someDateTimeStamp) {
    var date = new Date(someDateTimeStamp)
    var hours = date.getHours();
    var minutes = date.getMinutes();
    var ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    var minutes1 = minutes < 10 ? '0' + minutes : minutes;
    var strTime = hours + ':' + minutes1 + ' ' + ampm;
    //alert("GetseDateTimeStamp-------->"+ strTime);
    return strTime;
  }

  // chatUser(chatUser: any, user: any) {
  //   throw new Error('Method not implemented.');
  // }
  // user(chatUser: any, user: any) {
  //   throw new Error('Method not implemented.');
  // }
  getDataFromSocket() {
    this.mySubscribe = this.socketService.listen('receiveNewMessage').pipe(takeUntil(this.destroy$)).subscribe((data: any) => {
      this.increaserCount(data);
      this.updateChatMessage(data);
      if(this.currentUser._id === data.senderId){
        this.spinner.hide();
      }
      // this.updateCount(data);
      // this.updateOnlineStatus(data)
      // this.setHeaderCount(data);
      // this.updateHeaderCount(data)
    })
  }
  getFistMessageSocket() {
    this.socketService.listen('getFirstMessage').subscribe((data: any) => {
      if (this.currentUser._id == data.receiverId) {
        this.dataList.data.push(data)
        if (this.messageList.length == 0) {
          data.user = data.users.find(user => user._id != data.receiverId);
          this.setChatWindow(data, 10, 10)
        }
      }
    }), (err) => console.log(err)

  }
  getBlockedUser() {
    this.socketService.listen('blocked-user-message').subscribe((data: any) => {
      if (data.blockUserId == this.currentUser['_id'] && this.activatedUserChat.user._id == data.userId) {
        this.isBlocked = data.isBlocked
        for (const obj of this.activatedUserChat.users) {
          if (obj._id == this.currentUser['_id']) {
            obj.isBlocked = data.isBlocked
            break;
          }
        }
        this.config.editable = data.isBlocked ? false : true;
        if(data.isBlocked){
          this.config.placeholder = 'You have been blocked by this user. You cannot send message to him.';
        } else {
          this.config.placeholder = 'Write a message...';
        }
      }
      for (const obj of this.dataList.data) {
        if (data.blockUserId == this.currentUser['_id'] && obj.user._id == data.userId) {
          // obj.user.isBlocked = data.isBlocked
          for (const innerObj of obj.users) {
            if (innerObj._id == this.currentUser['_id']) {
              obj.user.type = data.isBlocked ? 'block' : 'unblock';
              innerObj.isBlocked = data.isBlocked;
              break;
            }
          }
        }
      }
    })
  }

  blockUser(blockUserId) {
    this.isBlocking =  true;
    let isBlockedUser = this.activatedUserChat.users.find(e => e._id == this.currentUser['_id'])
    const blockUserData = {
      receiverId: blockUserId,
      senderId: this.currentUser['_id'],
      type: this.activatedUserChat.user.isBlocked ? "unblock" : "block",
    }
    this.chatService.blockUser(blockUserData).subscribe(res =>{
    if(res){
    //  if (!isBlockedUser.isBlocked) {
      let userIds = {
        userId: this.currentUser['_id'],
        blockUserId,
        isBlocked: this.activatedUserChat.user.isBlocked ? false : true,
        roomId: this.activatedUserChat.roomId
      }
      this.socketService.emit("block-user-message", userIds);
      this.activatedUserChat.user.isBlocked = this.activatedUserChat.user.isBlocked ? false : true;
      this.isBlocked = this.activatedUserChat.user.isBlocked;
      this.config.editable = this.activatedUserChat.user.isBlocked ? false : true;

      // Toggle the place holder value in text area if the user has been blocked (on button click)
      if (this.isBlocked === true) {
        this.alertDialog.alert("This member is now blocked from sending you additional messages. To cancel, please select the 'Unblock member' button", '', '550px', 'Messages blocked','','',true);
        this.config.placeholder = "Messaging blocked. Click 'Unblock member' on top right to restart messaging."
       } else {
        this.alertDialog.alert("This member can now message you again.", '', '360px', 'Member unblocked');
        this.config.placeholder = 'Write a message...'
       }
     }
     this.isBlocking = false;
     this.filterdropdown(this.memberView);
    //  }
   });
  }


  updateChatMessage(data) {
    if (data.senderId === this.activatedUserChat.user._id) {
      let obj = {
        isDeleted: 0,
        message: data.message,
        roomId: data.roomId,
        senderId: data.senderId,
        sentTime: data.sentTime,
        status: 0,
        link: this.getMediaBookUrl(data.message),
      }
      this.messageList.push(obj);
      // this.spinner.hide();
    }
  }

  updateCount(user) {
    for (let e of this.dataList.data) {
      if (user.receiverId == this.currentUser['_id']) {
        if (user.senderId == e.user._id && this.activatedUserChat.user._id != user.senderId) {
          e.unreadCount += 1;
          e.message = user.message;
          e.sentTime = user.sentTime;
          e.user.onLine = true;
          let obj = {
            msgId: user.messageId,
            status: 2,
            action: 'READ',
            userId: this.currentUser._id,
            roomId: user['roomId'],
            receiverId: this.activatedUserChat.user._id,
          }
          // this._mainService.getUsersNotificationList(this.currentUser._id,this.page,this.perPage)
          // .subscribe((data: any) => {
          //     this.socketService.unreadCount.next(data.totalCount);
          //   })
          break;
        }
        else if (user.senderId == e.user._id && this.activatedUserChat.user._id == user.senderId) {
          let obj = {
            msgId: user.messageId,
            status: 2,
            action: 'READ',
            userId: this.currentUser._id,
            roomId: user['roomId'],
            receiverId: this.activatedUserChat.user._id,
          }
          e.message = user.message;
          e.sentTime = user.sentTime;
          e.user.onLine = true;
          this.socketService.emit("updateMsgStatus", obj);
          break;
        }

      }
    }

  }


  public changeMemberView(event) {
    this.memberView = event.value;
    this.filterdropdown(event.value)
  }
  pushMessage(msg) {
    this.dataList.data.forEach((item, i) => {
      if (item.user._id == this.activatedUserChat.user._id) {
        this.dataList.data[i].message = msg;
        this.dataList.data = this.sortArrayByDate(this.dataList.data);
      }
    })
  }

  sortArrayByDate(data) {
    return data.sort((b, a) => new Date(a.sentTime).getTime() - new Date(b.sentTime).getTime());
  }

  ngOnDestroy() {
    if (!!this.currentUser) {
      const obj = {
        userId: this.currentUser._id,
        receiverId: null,
      };
      this.socketService.emit("updateMsgStatus", obj);
    }
    this.mySubscribe.unsubscribe();
    this.socketService.chatRoomChange.next(null);
  }
  readMessage(user) {
    let index = this.dataList.data.map(e => e._id).indexOf(user._id);

    // let index = this.dataList.data.indexOf(user);
    if (index != -1) {
      let users = {
        roomId: user.roomId,
        userIds: [user.user._id, this.currentUser._id]
      }
      this.dataList.data[index].unreadCount = 0;
      this._mainService.putUsersNotificationList(users)
        .subscribe((res: any) => {
          const localnotification = localStorage.getItem('notification');
          const notification = localnotification || 0;
          const notificationCount = res.notificationCount + Number(notification);
          this.socketService.unreadCount.next(notificationCount);
        });
    }

  }


  /**
   * Socket User Chat started
   */

  //Getting chats
  getChats() {
    this.messageService.getChatUserList(this.currentUser._id).subscribe((data: any) => {
      this.dataList = JSON.parse(JSON.stringify(data));
      this.original = JSON.stringify(data)
      this.totalUserList = this.dataList.totalCount;
      this.htmlContent = '';
      this.dataList.data = data.data;
      // this.setChatWindow(this.dataList.data[0], this.skip, this.limit);
      // this.getConnectedUserId(this.dataList.data)
      this.filterdropdown("allMember");
    })
  }

  //Setting online status
  getConnectedUserId(data) {
    let userIds = data.map(e => e.user._id)
    this.messageService.getChatUserStatus({ userIds }).subscribe((item: any) => {
      for (let e of this.dataList.data) {
        for (let el of item.data) {
          if (el.userId == e.user._id) {
            e.user.onLine = el.isOnline ? true : false;
          }
        }
      }

    })


  }
  //Filter
  searchByName() {
    let search = [...this.dataList.backUp];
    this.isSearching = true;
    let value = this.searchKey;
    if (value && value.trim() != "") {

      value = value.toLowerCase();
      this.searchMessageName = value;
      this.dataList.data = search.filter(e => e.user.business_name ? e.user.business_name.toLowerCase().includes(value) : e.user.name.toLowerCase().
        includes(value));
      if ((this.filterBy == "ewo-team" || this.filterBy == "allMember") && "EWO Team".toLowerCase().includes(this.searchMessageName)) {
        this.isEwoTeamChat = true;
      } else {
        this.isEwoTeamChat = false;
      }
    } else {
      if (this.filterBy == "ewo-team" || this.filterBy == "allMember") {
        this.isEwoTeamChat = true;
      } else {
        this.isEwoTeamChat = false;
      }
      this.dataList.data = search;
    }
    this.isSearching = false;
  }

  setHeaderCount(value) {
    this.unreadMessage = this.socketService.unreadCount.getValue();
    let count = this.unreadMessage >= value ? (this.unreadMessage - value) : 0;

    value = 0;
  }
  //Set chat window
  setChatWindow(user, skip, limit) {
    this.replyTomsg = user.user.username == 'ewot' ? true : false;
    if (user) {
      this.isEwoTeamChatMessages = false;
      this.userdata = user;
      this.isLoader = true;
      this.isVisible = false;
      this.activatedUserChat = user;
      this.roomID = '';
      // block user issue resolve by nishant on 1/11/2022.EWO-2018.
      this.isBlocked = user.type == "block" ? true : false;


      // Change the placeholder value in text area if the user has been blocked (when component loads)
      if (this.isBlocked === true) {
        let blockedUser = user.users.find((res: any) => res._id === this.currentUser._id);
        switch (true) {
          // check if the reciever has been blocked by the sender
          case (blockedUser.isBlocked === true): {
            this.config.placeholder = 'You have been blocked by this user. You cannot send message to him.'
            break;
          }
          // check if the sender has blocked the reciever
          case (blockedUser.isBlocked === false): {
            this.config.placeholder = "Messaging blocked. Click 'Unblock member' on top right to restart messaging."
            break;
          }
          default: {
            // Default value of placeholder
            this.config.placeholder = 'Write a message...'
            break;
          }
        }
      }
      // Blocking a user/Pro by nishant on 5/10/2022.EWO-2018
      if (this.isBlocked === false) {
        this.config.placeholder = 'Write a message...'
      }
      this.selectedUserForChat = user

      // show the message when the login user is blocked by the selected user
      const getLoginUserDetail = this.activatedUserChat.users.find((itm: any) => this.currentUser['_id'] == itm._id)
      if (getLoginUserDetail && getLoginUserDetail.isBlocked) {
        this.alertDialog.alert('This member has blocked messages from you.', '', '450px', 'Messages blocked');
        this.config.placeholder = 'You have been blocked by this user. You cannot send message to him.';
        this.isBlocked = true;
      }

      this.setHeaderCount(parseInt(this.activatedUserChat.unreadCount));
      this.config.editable = this.isBlocked ? false : true;
      /* Run the api using fetch-history and get the chats according to roomId */
      this.messageService.getChatsByRoomId(user['roomId'], skip, limit).subscribe(
        (selectedUserChats: any) => {
          this.isLoader = false;
          this.totalUserList
          // this.messageList = this.sortArrayByDate(selectedUserChats['data']);
          this.messageList = selectedUserChats['data'];
          this.messageList = this.messageList.map(res => ({
            ...res,
            link: this.getMediaBookUrl(res.message),
            userName: res.users.find(item => item.username == 'ewot')
          }))
          this.roomID = user;
          let obj = {
            msgId: user.messageId,
            status: 2,
            action: 'READ',
            userId: this.currentUser._id,
            roomId: user['roomId'],
            receiverId: this.activatedUserChat.user._id,
          }
          this.socketService.emit("updateMsgStatus", obj);
          if (user.user.role == 'pro-basic') {
            let licenceUser = selectedUserChats.users.find(e => e._id == this.activatedUserChat.user._id);
            let licence = licenceUser?.business.locations.map(e => e.location.license)
            this.activatedUserChat.user.licence = licence.toString();

          }
          const userChatDetails = selectedUserChats
          const activeUserChatDetails = userChatDetails.users
          this.chatUsers = userChatDetails.users
          // Filter and get new details for location, occupation etc for
          if (activeUserChatDetails && activeUserChatDetails[0])
            this.activeUserChatDetails = selectedUserChats.data[0].users[0]
          this.recipientUserChatDetails = activeUserChatDetails[0]
          this.messageReciever = activeUserChatDetails.find((data: any) => data._id === this.activatedUserChat.user._id)
          // const proData = this.authService.getProUser(this.messageReciever._id);
          this.getProUser()
        }
      )
      this.readMessage(user)
    }
  }

  getMediaBookUrl(message) {
    const currentUrl = this.route.snapshot['_routerState'].url.split('/message-')[0];
    let val;
    if (message.includes("href")) {
      val = message.split(/href="([^"]*)/)[1];
      val = val.split('/mediabooks')[1];
    }
    return val ? currentUrl + '/mediabooks' + val : null
  }

  businessCategory: any;
  async getProUser() {
    const res: any = await this.authService.getProUser(this.messageReciever._id, false);
    const business = res.data.business;
    this.businessCategory = business?.subcategory ? business?.subcategory.name : business?.category.name
  }

  setEwoChat() {
    this.isEwoTeamChatMessages = true;
  }

  scrollHandler(va) {
    if (0 >= va.scrollTop) {
      if (this.skip <= this.totalUserList) {
        this.isLoadingup = true;
        this.skip += 10
        this.messageService.getChatsByRoomId(this.userdata.roomId, this.skip, this.limit).subscribe(
          (selectedUserChats: any) => {
            this.isLoadingup = false;
            if (selectedUserChats && selectedUserChats.length > 0) {

              this.messageList = [...this.messageList, ...selectedUserChats.data];
            }
          })
      }

    }


  }

  async checkForBlacklistDomains(data) {
     
    var urlRegex = /(?:(?:https?|ftp):\/\/)?[\w/\-?=%.]+\.[\w/\-?=%.]+/g;
    // var urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    var imageUrl = /^https?:\/\/.*\/.*\.(png|gif|webp|jpeg|jpg)\??.*$/gmi;
    let urls:any[] = data.match(urlRegex) || [];
    for(const link of urls){
      const res:any  = await this.proUserService.googleAPICheck(link);
      if(res && res.matches) {
        return true;

      }
    }
    return false;
  
 }

  async sendMessage(val: any) {
    if(val){
      // this.spinner.show();
    }
    const isUrlBlacklisted = await this.checkForBlacklistDomains(val);
    if (isUrlBlacklisted) {
      this.alertDialog.alert('This link points at a blacklisted page/site and cannot be sent.', '', '370px','Dangerous link detected', '', '', true);
      return false;
    }
    if (!this.activatedUserChat.user.isBlocked) {
      let temp = "";
      let video = false;
      let temp1 = "";
      temp = val.replace('<div style="position: relative">', "");

      if (temp && temp.trim().startsWith("<img")) {
        val = temp;
        video = true;
        temp = "";
      } else if (val == '<div><br></div><div><br></div>') {
        temp1 = val.replace(/<\/?[^>]+>/gi, "");
        temp1 = temp1.replace(/&#160;?/gi, "");
        val = temp1.replace(/&nbsp;?/gi, "");
        video = false;
        temp1 = "";
        temp = "";
      } else if (val.startsWith("&nbsp;")) {
        val = val.replace(/\&nbsp;/g, '');
        val = val.replace(/<\/?[^>]+(>|$)/g, "");
        val = val.trim();
        if (!val)
          val = "";
      } else if (val.startsWith("<br><br>")) {
        val = "";
      } else if (val.startsWith("<div><br></div>") && val.endsWith("<div><br></div>")) {
        val = "";
      }
      //  if (val.includes('<span>video</span>')) {
      //   val = val.replace('<span>video</span>', "");
      // }
      if (
        (val && val.trim() !== "") ||
        video
      ) {
        if (val.endsWith('<div><br></div>')) {
          val = val.replace('<div><br></div>', "");
          val = val.trim();
        }
        if (val.endsWith('<br>')) {
          val = val.replace(/<br>?/gi, "");
        }
        // message formatting issue resolve by nishant on 4/10/2022.EWO-2609.
        if (val.includes('<div>')) {
          // val = val.replace(/<div>?/gi, "");
          val = val.replace(/<div>?/gi, "<div class='send-message'>");
        }

        if (val.endsWith('<li><br></li></ul>')) {
          val = val.replace('<li><br></li></ul>', "</ul>");
        }
        if (val.endsWith('<li><br></li></ol>')) {
          val = val.replace('<li><br></li></ol>', "</ol>");
        }
        let reqObjSocket = {
          roomName: this.roomID.roomName,
          roomId: this.roomID['roomId'],
          message: val,
          senderId: this.currentUser['_id'],
          messageId: this.roomID.messageId,
          receiverId: this.activatedUserChat['user']['_id'],
          socketId: this.activatedUserChat['user']['socketId'],
          sentTime: new Date()
        }

        // this.socketService.emit("sendNewMessage", reqObjSocket);
        // this.messageService.sendMessage(reqObjSocket).subscribe((data: any) => {
        //   if (data.status == "success") {
        //     this.messageList.push(reqObjSocket)
        //     this.htmlContent = ""
        //   } else {

        //   }

        //   // this.dataList.data = data.data.filter(e => e.user.isBlocked == true);
        // })
        // send image through message issue resolved by nishant on 4/11/2022.EWO-2901
        this.messageList.push(reqObjSocket)
        this.htmlContent = ""
        this.socketService.emit("sendNewMessage", reqObjSocket);

      } else {
        this.htmlContent = ""
      }
    }
    this.spinner.hide();
  }


  async filterdropdown(value) {
    await this.messageService.getChatUserList(this.currentUser._id).subscribe((data: any) => {
      this.dataList.data = data.data;
      this.getConnectedUserId(this.dataList.data)
      this.dataList.original = [...data.data];
      if (value) {
        this.filterBy = value;
        if (value == "allMember") {
          this.dataList.data = this.dataList.original.filter(data => data.user.isBlocked != true);
        } else if (value == "blockedUser") {
          this.dataList.data = this.dataList.original.filter(data => data.user.isBlocked == true);
        } else if (value == "ewo-team") {
          this.dataList.data = this.dataList.original.filter(data => data.user.username == "ewot");
          // this.setEwoChat()
        } else {
          this.dataList.data = this.dataList.original.filter(data => data.user.role == value && data.user.isBlocked != true && data.user.username !== "ewot");
        }
        this.dataList.backUp = this.dataList.data;
        this.searchByName();
        this.socketService.chatRoomChange.subscribe((res: any) => {
          if (res) {
            let user = this.dataList.data.find((e) => e.user._id === res.user["_id"]);
            this.setChatWindow(user, this.skip, this.limit);
          } else {
            if(!this.messageId){
              this.setChatWindow(this.dataList.data[0], this.skip, this.limit);
            }
          }
        });
        this.getUserByParamsId(this.dataList.data)
      }
    });
  }

  // userdisconnected
  disconnected() {
    this.socketService.listen('userdisconnected').subscribe((data: any) => {
      for (let e of this.dataList.data) {
        if (e.user._id == data.userId) {
          e.user.onLine = false;
          break;
        }
      }
    })
  }
  // userconnected
  connected() {
    this.socketService.listen('userconnected').subscribe((data: any) => {
      for (let e of this.dataList.data) {
        if (e.user._id == data.userId) {
          e.user.onLine = true;
          e.user.socketId = data.socketId;
          break;
        }
      }
      if (this.activatedUserChat.user._id == data.userId) {
        this.activatedUserChat.user.onLine = true;
        this.activatedUserChat.user.socketId = data.socketId;
      }
    })
  }


  getLoginUser() {
    this.store.select('loginUser')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
  }

  //getUserByParamsId
  getUserByParamsId(chatList) {
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        let user = chatList.find(e => e.user._id == params['id'])
        this.setChatWindow(user, this.skip, this.limit);
      }
    });
  }

  sendVideo() {
    // let url = prompt("Please enter video url", "")
    const dialog = this.dialog.open(SendVideoComponent, {
      maxWidth: "450px",
      minWidth: "450px",
      panelClass: "mat-dialog-container-wrapper",
      disableClose: true
    });
    dialog.afterClosed().subscribe((result) => {
      if(result.event === 'Submit' && result.data != ""){
        const url = result.data;
        // this.htmlContent = `<a  target="_blank" href="${url}"> <video width="320" height="240" controls>
        // <source src="${url}" type="video/mp4">
        // </video></a><span></span>`
        this.sendMessage(url);
      }
    })
  }


  getHobbies(hobbies) {
    if (hobbies) {
      var arr = hobbies.split(',');
      var firstThreeHobbies = arr.slice(0, 3);
      const data = firstThreeHobbies.join(", ");
      if (arr.length > 3) return data + '...';
      else return data
    } else {
      return ''
    }
  }

  // doGetAllChatDetails() {
  //   this._mainService.getUsersNotificationList(this.currentUser._id).subscribe((data: any) => {
  //     this.chatDetails = data;
  //   })
  // }

  public navigateToProfilePage(data) {
    if (data.user.username !== "ewot") {
      const url = `${(data.user.role == "user_basic") ? '/user/' : '/pro/user/'}${data.user.username}`
      this.router.navigateByUrl(url)
    }
  }

  goToEwoProfilePage() {
    // ewo profile
    this.router.navigateByUrl('/user/ewot')
  }

  public increaserCount(data:any){
    if(this.currentUser._id === data.receiverId){
      this.dataList.data.map((res:any)=>{
        if(res.user._id === data.senderId){
          res.unreadCount += !data.activeUser ? 1 : 0;
          res.message = data.message;
          res.sentTime = data.sentTime;
        }
        return res;
      });
    }
    if(this.currentUser._id === data.senderId){
      this.dataList.data.map((res:any)=>{
        if(res.user._id === data.receiverId){
          res.message = data.message;
          res.sentTime = data.sentTime;
        }
        return res;
      });
    }
    this.sortArrayByDate(this.dataList.data);
  }

  onPaste(event: ClipboardEvent) {
    if(event.clipboardData.types[0] !== 'Files'){
      event.preventDefault();
      const plainText = event.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, plainText);
    }
  }

  // public onDeleteChannel(roomId:string){
  //   this.spinner.show();
  //   const reqObjSocket = {
  //     roomId : roomId
  //   }
  //   this.socketService.emit("deleteChannel", reqObjSocket);
  //   this.getDeletedChannel();
  // }

  // private getDeletedChannel(){
  //   this.socketService.listen("channelDeleted").subscribe((data: any) => {
  //     const index = this.dataList.data.findIndex(
  //       (user: any) => user.roomId === data.roomId
  //     );
  //     if(index > -1){
  //       this.dataList.data.splice(index, 1);
  //       this.setChatWindow(this.dataList.data[0], this.skip, this.limit);
  //       this.spinner.hide();
  //     }
  //   });
  // }
}
