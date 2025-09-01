import { QuestionAnswerModule } from './question-answer/question-answer.module';
import { ChatService } from './../../../../_services/chat/chat.service';
import { AlertDialogService } from './../../../../modal/alert/alert-dialog.service';
import { FlagReviewCommentComponent } from './../../../../modal/pro-modal/flag-review-comment/flag-review-comment.component';
import { EditReviewCommentComponent } from './../../../../modal/pro-modal/edit-review-comment/edit-review-comment.component';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
// import {ScrollEventModule} from 'ngx-scroll-event';

import {ProUserReviewProfileComponent} from './pro-user-review-profile.component';
import {BusinessService} from '../../../../_services/business/business.service';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {FlagReviewComponent} from '../../../../modal/pro-modal/flag-review/flag-review.component';
import {RatingModule} from '../../../../modules/rating/rating.module';
import { RatingCalculatedComponent } from '../../../../modal/pro-modal/rating-calculated/rating-calculated.component';
import { NgSelectModule } from '@ng-select/ng-select';

const routes = [
  {path: '', component: ProUserReviewProfileComponent}
];

@NgModule({
  declarations: [ProUserReviewProfileComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    // ScrollEventModule, temp comment
    FlagReviewComponent,
    ReactiveFormsModule,
    RatingModule,
    RatingCalculatedComponent,
    EditReviewCommentComponent,
    FlagReviewCommentComponent,
    QuestionAnswerModule,
    NgSelectModule
  ],
  exports: [ProUserReviewProfileComponent],
  providers: [BusinessService, AlertDialogService, ChatService]
})
export class ProUserReviewProfileModule {
}
