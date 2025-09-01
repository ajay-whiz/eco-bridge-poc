import {
  AbstractControl,
  FormArray,
  UntypedFormBuilder,
  FormControl,
  UntypedFormGroup,
  ValidationErrors,
  Validators,
} from "@angular/forms";

import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ChatService } from "../../../_services/chat/chat.service";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import { takeUntil } from 'rxjs/operators';
import * as _ from 'lodash';
import { SocketService } from "../../../pages/ewo/user-profile/message/socket.service";
import { MessageService } from "../../../pages/ewo/user-profile/message/message.service";
import { Router } from "@angular/router";
import { UserService } from "../../../_services/user/user.service";
import { ProUserService } from "../../../_services/pro-user/pro-user.service";
import { AlertDialogService } from "../../alert/alert-dialog.service";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';
@Component({
selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrls: ['./contact-us.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class ContactUsComponent implements OnInit {
  title: string;
  loggedInUser: string;
  data: any[] = [];
  user: any;
  public contactForm: UntypedFormGroup;
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private formBuilder: UntypedFormBuilder,
    private store: Store<any>,
    private chatService: ChatService,
    public bsModalRef: BsModalRef,
    private socketService: SocketService,
    private messageService: MessageService,
    private router: Router,
    private _userService: UserService,
    public proUserService: ProUserService,
    private alertDialog: AlertDialogService
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.userRole = localStorage.getItem('role');
    }

  }
  public destroy$: any = new Subject<any>();
  public memberView: any = 'allMember';
  public currentUser: any;
  public userRole: any;
  public userList: any = [];
  public user_id: string;
  public roomID: any;
  public dangerousLinkFound: boolean = false;

  ngOnInit() {
    this.createMessageForm();
    this.getLoginUser();
  }

  createMessageForm() {
    this.contactForm = this.formBuilder.group({
      message: ["", []],
      tnc: ["false", []],

    });
  }

  onMessageChange(event) {
    this.dangerousLinkFound = false;
    this.contactForm.patchValue({ message: event.target.value });
  }

  onCheckbox(event) {
    this.contactForm.patchValue({ tnc: event.target.checked })
  }

  get cF() {
    return this.contactForm.controls;
  }

  getLoginUser() {
    this.store.select('loginUser')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser = _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        if (this.currentUser) {
          this.loggedInUser = this.currentUser._id
        }
      });
  }

  async submit() {

    // EWO-4083 Block backlisted URL
    const isUrlBlacklisted = await this.checkForBlacklistDomains(this.contactForm.value.message);
    if(isUrlBlacklisted){
      this.dangerousLinkFound = true;
      // this.alertDialog.alert('This link points at a blacklisted page/site and cannot be sent.', '', '370px','Dangerous link detected', '', '', true);
      return false;
    } else {
      this.dangerousLinkFound = false;
    }

    // message follow/unfollow concurrency by nishant on 6/10/2022.EWO-2041.
    this._userService.getFollowerFollowingCount(this.currentUser['receiverUser']['data']['username'] ?this.currentUser['receiverUser']['data']['username']:this.user['receiverUser']['data']['username']).then((response: any) => {
      const isFollowing = response && response.data && response.data.isFollowing;
      const isFollowingEachOther = response && response.data && response.data.isFollowingEachOther;
      const allow_message = response && response.data && response.data.allow_message;

    
        let url =(this.currentUser['role'] == 'pro-basic')? '/pro/user/':'/user/' ;
        url = url + this.currentUser['username'] +'/message-chat?id='+this.user['receiverUser']['data']['_id']
          this.messageService.getChatUserList(this.loggedInUser)
          .subscribe(data => {
          
              let obj={
                "roomName": this.user['receiverUser']['data']['business_name'] ?this.user['receiverUser']['data']['business_name']:this.user['receiverUser']['data']['first_name'],
                "userIds": this.loggedInUser+","+this.user['receiverUser']['data']['_id'],
                "message": this.contactForm.value.message,
                "senderId": this.loggedInUser,
                "receiverId": this.user['receiverUser']['data']['_id'],
                "picture_url":this.currentUser.picture_url,
                sentTime: new Date()
              }
    
            if (data && data['data'].length > 0) {
              let receiver = data['data'].find(e => e['user']['_id'] == this.user['receiverUser']['data']['_id']);
              if(!receiver){
                this.socketService.emit("send-first-message", obj)
              }else{
                let reqObjSocket = {
                  roomName:  this.user['receiverUser']['data']['business_name'] ? this.user['receiverUser']['data']['business_name'] : this.user['receiverUser']['data']['first_name'],
                  roomId: receiver.roomId,
                  message: this.contactForm.value.message,
                  senderId: this.loggedInUser,
                  messageId: receiver.messageId,
                  receiverId:this.user['receiverUser']['data']['_id'],
                  sentTime: new Date()
          
                }
                this.socketService.emit("sendNewMessage", reqObjSocket);
                //  this.router.navigateByUrl(url)
              }
    
            } else {
              console.log("------===;;;;;---",url)
    
              this.socketService.emit("send-first-message", obj)
              //  this.router.navigateByUrl(url)
    
            }
          })
          this.bsModalRef.hide();
  }).catch(err => console.error('Error :: getFollowingFollowers ==>', err))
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
    return false
  }
}
