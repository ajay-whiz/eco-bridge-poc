import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';

import { FeedbackFormComponent } from './feedback-form';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

const routes = [{path: '', component: FeedbackFormComponent}];

@NgModule({
  declarations: [FeedbackFormComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    NgSelectModule
  ],
  exports: [FeedbackFormComponent]
})
export class FeedbackFormModule {
}
