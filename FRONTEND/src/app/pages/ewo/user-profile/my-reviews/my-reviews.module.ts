import { NgSelectModule } from '@ng-select/ng-select';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormsModule} from '@angular/forms';
// import {ScrollEventModule} from 'ngx-scroll-event'; // temp comment

import {WriteAReviewComponent} from '../../../../modal/pro-modal/write-a-review/write-a-review.component';
import {FlagReviewComponent} from '../../../../modal/pro-modal/flag-review/flag-review.component';
import {RatingModule} from '../../../../modules/rating/rating.module';
import {MyReviewsComponent} from './my-reviews.component';
import { ShortNumberPipe } from '../../../../_pipes/short-number.pipe';

const routes = [{path: '', component: MyReviewsComponent}];

@NgModule({
  declarations: [MyReviewsComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    RatingModule,
    FormsModule,
    // ScrollEventModule, // temp comment
    FlagReviewComponent,
    WriteAReviewComponent,
    ShortNumberPipe,
    NgSelectModule
  ],
  exports: [MyReviewsComponent],
})
export class MyReviewsModule {
}
