import { EditAnswerModelComponent } from './../../../../../modal/pro-modal/edit-answer-model/edit-answer-model.component';
import { PRO_USER_ROLES, USER_ROLES } from './../../../../../constant/index';
import { ProQuetionAnswerService } from './../../../../../_services/pro-quetion-answer/pro-quetion-answer.service';
import { Subject, debounceTime, distinctUntilChanged, take, takeLast, takeUntil } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import * as _ from 'lodash';
import * as op from 'object-path';
// import {ScrollEvent} from 'ngx-scroll-event';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-question-answer',
  templateUrl: './question-answer.component.html',
  styleUrls: ['./question-answer.component.scss'],
  standalone:false
})
export class QuestionAnswerComponent implements OnInit, OnDestroy {
  public searchInput: any;
  public currentUser: any;
  public user: any;
  public proUser: any;
  public business: any;
  public selectedLoc: any;
  public locationId: any;
  public location: any
  public newQuestion: string = '';
  public replayAnswerText!: string;

  public showAddQuestionField: boolean = false;
  public newQuestionSubmitted: boolean = false;
  public isScrollChange: boolean = false;

  public searchOutput: any = new Subject<string>();
  public destroy$: any = new Subject<any>();

  public queParam: any = { s: 2, p: 1 };
  
  public questionAnswerList: any[] = [];
  public sortArr = [
    // { name: "All questions", value: 1 },
    { name: "Pro responses", value: 2 },
    { name: "Responses pending", value: 3 },
  ];
  public proUserRoles: any = PRO_USER_ROLES;
  public userRoles: any = USER_ROLES;

  constructor(
    private dialog: MatDialog, 
    private store: Store<any>,
    private proQuetionAnswerService: ProQuetionAnswerService
  ) {
    this.searchOutput
    .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
    .subscribe((value) => {
      if (value) {
        this.queParam.f = value;
      } else {
        delete this.queParam.f;
      }
      this.getQAList();
    });
  }

  ngOnInit() {
    this.getLoginUser();
    this.getProUser();
    this.quetionAnswerList();
  }

  // Store Function

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$), )
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
          console.log(this.currentUser.username, 'store called currentUser')

        this.getUserByUserName();
      });
  }

  getUserByUserName() {
    try {
      this.store
        .select("user")
        .pipe(takeUntil(this.destroy$), )
        .subscribe((res: any) => {
          if (res && res.user && res.user.data) {
            this.user = res.user.data;
            console.log(this.user.username, 'store called')
          }
        });
    } catch (e) {
      console.log("ProUserProfileComponent -> getUserByUserName :: ", e);
    }
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$), take(1))
      .subscribe((res: any) => {
        if (res && res.proUser) {
          
          this.proUser = res.proUser;
          console.log(this.proUser.username, 'store called proUser')
          this.business = op.get(res.proUser, "business");
          this.updateLocationData();
        }
      });
  }

  quetionAnswerList(){
    this.store.select("questionAnswer").pipe(takeUntil(this.destroy$) ).subscribe((res: any) => {
      console.log(res, 'called questionAnswer store')
      if(res && res.questionAnswerList){
        this.questionAnswerList = res.questionAnswerList;       
        this.questionAnswerList = this.questionAnswerList.map((data: any) => (
          {...data, showReplay: false}
        ))
        // if(this.user._id != this.currentUser._id){
        //   this.questionAnswerList = this.questionAnswerList.filter((x: any) => x.answer != ""); 
        // }
        this.questionAnswerList = [...this.questionAnswerList];
      }
    })
  }

  // Function

  updateLocationData() {
    const bLocation: any = op.get(this.business, "locations", []);
    this.selectedLoc = bLocation.find((o: any) => {
      return this.locationId
        ? this.locationId === op.get(o, "location._id")
        : o.is_default;
    });
    this.location = op.get(this.selectedLoc, "location");
    this.getQAList();
  }

  getQAList(){
    this.isScrollChange = false;
    this.queParam.p = 1;
    this.proQuetionAnswerService.getQAList(
      op.get(this.business, "_id"),
      op.get(this.location, "_id"),
      this.queParam,
      true
    );
  }

  async scrollHandler($event: any) {
    if ($event.isReachingBottom && !this.isScrollChange) {
      this.isScrollChange = true;
      this.queParam.p++;
      const resp: any = await this.proQuetionAnswerService.getQAList(
        op.get(this.business, "_id"),
        op.get(this.location, "_id"),
        this.queParam
      );
      if (resp && resp.data && !resp.data.length) {
        this.isScrollChange = true;
      } else {
        this.isScrollChange = false;
      }
    }
  }


  addNewQuestion(){
    this.newQuestionSubmitted = true;
    if(this.newQuestion){
      const payload = {
        business: op.get(this.business, "_id"),
        location: op.get(this.location, "_id"),
        question: this.newQuestion
      }
      this.proQuetionAnswerService.addNewQuetion(payload).then((res: any) => {
        if(res){
          this.cancelNewQuestion();
          this.getQAList();
        }
      }).catch((e: any) => {
        console.log('QuestionAnswerComponent -> addNewQuestion:', e);
      })
    }
  }

  cancelNewQuestion(){
    this.newQuestionSubmitted = false;
    this.newQuestion = '';
    this.showAddQuestionField = false;
  }

  answerTheQuestion(question: any, index: number){
    console.log(question, 'question')
    const data = {
      answer: question.replay,
      business: op.get(this.business, "_id"),
      location: op.get(this.location, "_id"),
    }

    this.proQuetionAnswerService.answerTheQuestion(op.get(question, "_id"), data).then((res: any) => {
      question.submitted = false;
      question.replay = "";
      question.showReplay = false;
      if(res){
      this.getQAList();
      }
    }).catch((e: any) => {
      console.log('QuestionAnswerComponent -> answerTheQuestion:', e);
    })
  }

  showReplayModel(index: any){
    console.log(index, 'index')
    console.log(this.questionAnswerList[index].showReplay, 'this.questionAnswerList[index].showReplay')
    this.questionAnswerList[index].showReplay = !this.questionAnswerList[index].showReplay;
    this.questionAnswerList = [...this.questionAnswerList];
  }

  showEditAnswerModel(questionId: string ,questionData: any){
    console.log(questionData, 'questionData');

    const data = {
      business: op.get(this.business, "_id"),
      location: op.get(this.location, "_id"),
      questionId: questionId,
      questionData: questionData
    }
    this.dialog.open(EditAnswerModelComponent, {
      width: '616px',
      height: '',
      disableClose: true,
      panelClass: 'alert-dialog',
      data: data
    }).afterClosed().subscribe((res: any) => {
      if(res){
        this.getQAList();
      }
    })
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

}
