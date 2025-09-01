import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
// import {RatingModule} from 'ngx-bootstrap/rating';
import {RouterModule} from '@angular/router';

import {ProUserReviewAddEditComponent} from './pro-user-review-add-edit.component';
import {ProReviewsService} from '../../../../_services/pro-reviews/pro-reviews.service';
import { NgbRatingModule } from '@ng-bootstrap/ng-bootstrap';

const routes = [
  {path: '', component: ProUserReviewAddEditComponent}
];

@NgModule({
    declarations: [
        ProUserReviewAddEditComponent,
    ],
    imports: [
        CommonModule,
        MatDialogModule,
        ReactiveFormsModule,
        FormsModule,
        // RatingModule,
        NgbRatingModule,
        RouterModule.forChild(routes),
    ],
    exports: [
        ProUserReviewAddEditComponent
    ],
    providers: [ProReviewsService]
})
export class ProUserReviewAddEditModule {
}
