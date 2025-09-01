import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgSelectModule} from '@ng-select/ng-select';
import { MatDialogModule } from '@angular/material/dialog';
import {NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective} from 'ngx-hm-carousel';

import {CheckLoginClickDirective} from '../../../_directives/check-login-click/check-login-click.directive';
import {DeleteComponent} from '../../../modal/delete/delete.component';
import {SaveInMediabookComponent} from '../../../modal/save-in-mediabook/save-in-mediabook.component';
import {ShareViaEmailComponent} from '../../../modal/share-via-email/share-via-email.component';
import {RatingModule} from '../../../modules/rating/rating.module';

import {UserService} from '../../../_services/user/user.service';
import {ImageGalleryService} from '../../../_services/image-gallery/image-gallery.service';
import {ProReviewsService} from '../../../_services/pro-reviews/pro-reviews.service';

import {ImageGalleryComponent} from './image-gallery.component';
import {EditCommentComponent} from './edit-comment/edit-comment.component';

const routes = [
  {path: '', component: ImageGalleryComponent}
];

@NgModule({
    declarations: [
        ImageGalleryComponent,
        EditCommentComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        MatDialogModule,
        ReactiveFormsModule,
        FormsModule,
        NgSelectModule,
        NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective,
        CheckLoginClickDirective,
        DeleteComponent,
        ShareViaEmailComponent,
        SaveInMediabookComponent,
        RatingModule
    ],
    exports: [ImageGalleryComponent],
    providers: [UserService, ImageGalleryService, ProReviewsService]
})
export class ImageGalleryModule {
}
