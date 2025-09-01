import { Component, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ConfigurationService } from '../../../../_services/configuration/configuration.service';
import { BroadcasterService } from '../../../../_services/broadcaster/broadcaster.service';

@Component({
  selector: 'app-conversation-settings',
  templateUrl: './conversation-settings.component.html',
  styleUrls: ['./conversation-settings.component.scss'],
  standalone:false
})
export class ConversationSettingsComponent implements OnInit, OnDestroy {
  form: UntypedFormGroup;
  public uuid:number;
  public soundsrc: any = '';
  public saveButtonText: string = 'Save';
  public formSaved:boolean = false;
  public oldFormValue: any;
  public componentDestory: boolean = false;
  public patchValue: boolean = false;

  constructor(
    private fb: UntypedFormBuilder,
    public configurationService: ConfigurationService,
    public broadcaster: BroadcasterService
  ) { }

  ngOnInit() {
    this.createForm();
    this.configurationService.conversationSettings.subscribe(res => {
      console.log(res, 'res');
      if (res && !this.componentDestory) {
        this.uuid = res.uuid
        this.patchFormValue(res.settings);
        this.reseFormValue(res.settings);

        this.soundName(res.settings.notificationSound, true);
        if(this.patchValue){
          this.formSaved = true;
        }
      }
    })

    this.form.valueChanges.pipe().subscribe(res =>{
      if (this.form.valid) { 
        this.saveButtonText = 'Save';
        this.formSaved = false;
      } else{
        this.formSaved = true;
      }
      if(!this.patchValue){
        this.formSaved = true;
      }
    })

  }

  createForm(){
    this.form = this.fb.group({
      dailyDigestFreq: ["off"],
      followTopicsOnCreate: [true],
      followTopicsOnReply: [true],
      categoryWatchState: [""],
      notificationTypeLike: [""],
      notificationTypeNewTopic: [""],
      notificationTypeNewReply: [""],
      notificationTypeFollow: [""],
      notificationTypeMention: [""],
      notificationSound:[""]
    });
  }

  patchFormValue(data:any){
    this.form.patchValue({
      dailyDigestFreq: data.dailyDigestFreq,
      followTopicsOnCreate: data.followTopicsOnCreate,
      followTopicsOnReply: data.followTopicsOnReply,
      categoryWatchState: data.categoryWatchState,
      notificationTypeLike: data['notificationType_upvote'],
      notificationTypeNewTopic: data['notificationType_new-topic'],
      notificationTypeNewReply: data['notificationType_new-reply'],
      notificationTypeFollow: data.notificationType_follow,
      notificationTypeMention: data.notificationType_mention,
      notificationSound:data.notificationSound
    });

    this.patchValue = true;
  }

  submit(){
    this.formSaved = true;
    this.saveButtonText = 'Saving';

    const formData = this.form.getRawValue();
    // let payLoad = {
    //   acpLang: "en-GB",
    //   bootswatchSkin: "",
    //   homePageRoute: "",
    //   incomingChatSound: null,
    //   openOutgoingLinksInNewTab: false,
    //   outgoingChatSound: null,
    //   postsPerPage: 20,
    //   restrictChat: false,
    //   scrollToMyPost: false,
    //   showemail: false,
    //   showfullname: false,
    //   topicSearchEnabled: false,
    //   topicsPerPage: 20,
    //   upvoteNotifFreq: "all",
    //   usePagination: false,
    //   userLang: "en-GB",
    //   topicPostSort: "oldest_to_newest",
    //   categoryTopicSort: "newest_to_oldest"
    // }
    let payLoad = {
      "openOutgoingLinksInNewTab": 1,
      "topicSearchEnabled": 1,
      "scrollToMyPost": 1,
      "usePagination": 1,
      "topicsPerPage": "20",
      "postsPerPage": "20",
      "dailyDigestFreq": "day",
      "followTopicsOnCreate": 0,
      "followTopicsOnReply": 0,
      "categoryWatchState": "watching",
      "notificationType_upvote": "notificationemail",
      "notificationType_new-topic": "notificationemail",
      "notificationType_new-reply": "notificationemail",
      "notificationType_follow": "notificationemail",
      "notificationType_mention": "notificationemail",
      "notificationSound": "Default | Deedle-dum"
    };
    payLoad = Object.assign(payLoad, formData) ;

    payLoad['notificationType_group-invite'] = "notification";
    payLoad['notificationType_group-request-membership'] = "notification";
    payLoad['notificationType_new-register'] = "notification";
    payLoad['notificationType_new-queue'] = "notification";
    // payLoad['notificationType_upvote'] = "notification";
    
    payLoad['notificationType_upvote'] = formData.notificationTypeLike;
    payLoad['notificationType_new-topic'] = formData.notificationTypeNewTopic;
    payLoad['notificationType_new-reply'] = formData.notificationTypeNewReply;
    payLoad['notificationType_follow'] = formData.notificationTypeFollow;
    payLoad['notificationType_mention'] = formData.notificationTypeMention;
    payLoad['notificationSound'] = formData.notificationSound;
    payLoad['followTopicsOnCreate'] = formData.followTopicsOnCreate ? 1 : 0;
    payLoad['followTopicsOnReply'] = formData.followTopicsOnReply ? 1 : 0;

    this.configurationService.updateConversationSettings(this.uuid, payLoad).then((res: any)=> {
      if(res.status == 'success') {
        this.saveButtonText = 'Saved';
        this.reseFormValue(res.settings);
        this.componentDestory = true;
        this.configurationService.conversationSettings.next(res);
      }
    });
  }

  soundName(event, apiresponse){
    // const selectedVal = apiresponse ? event : event.target.value;
    const selectedVal = apiresponse ? event : event;
    if( selectedVal == "Default | Deedle-dum"){
      this.soundsrc = '../../../../../assets/mp3/notification.mp3';
    } else if(selectedVal == "Default | Water drop (high)"){
      this.soundsrc = '../../../../../assets/mp3/waterdrop-high.mp3';
    } else if(selectedVal == "Default | Water drop (low)"){
      this.soundsrc = '../../../../../assets/mp3/waterdrop-low.mp3';
    } else{
      this.soundsrc = '';
    }
   }

  playSound(){
    var audio = new Audio(this.soundsrc)
    audio.play();
  }

  reseFormValue(data: any){
    this.oldFormValue = {...data};
  }

  resetForm(){
    this.form.patchValue({
      dailyDigestFreq: this.oldFormValue.dailyDigestFreq,
      followTopicsOnCreate: this.oldFormValue.followTopicsOnCreate,
      followTopicsOnReply: this.oldFormValue.followTopicsOnReply,
      categoryWatchState: this.oldFormValue.categoryWatchState,
      notificationTypeLike: this.oldFormValue['notificationType_upvote'],
      notificationTypeNewTopic: this.oldFormValue['notificationType_new-topic'],
      notificationTypeNewReply: this.oldFormValue['notificationType_new-reply'],
      notificationTypeFollow: this.oldFormValue.notificationType_follow,
      notificationTypeMention: this.oldFormValue.notificationType_mention,
      notificationSound: this.oldFormValue.notificationSound
    })
  }

  ngOnDestroy(): void {
    this.componentDestory = false;
    this.patchValue = false;
  }
 
}
