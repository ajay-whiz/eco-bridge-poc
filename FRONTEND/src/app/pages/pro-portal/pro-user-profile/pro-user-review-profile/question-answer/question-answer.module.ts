import { EditAnswerModelComponent } from './../../../../../modal/pro-modal/edit-answer-model/edit-answer-model.component';
import { ProQuetionAnswerService } from './../../../../../_services/pro-quetion-answer/pro-quetion-answer.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuestionAnswerComponent } from './question-answer.component';
// import { ScrollEventModule } from 'ngx-scroll-event'; temp comment
import { RouterModule } from '@angular/router';
import { NgSelectModule } from "@ng-select/ng-select";


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    // ScrollEventModule,
    RouterModule,
    EditAnswerModelComponent,
    NgSelectModule,
  ],
  declarations: [QuestionAnswerComponent],
  exports: [QuestionAnswerComponent],
  providers: [
    ProQuetionAnswerService
  ]
})
export class QuestionAnswerModule {
  
 }
