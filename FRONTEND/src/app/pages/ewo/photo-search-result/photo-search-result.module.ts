import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
// import {InViewportModule} from 'ng-in-viewport'; temp comment

import {PhotoSearchResultComponent} from './photo-search-result.component';
import {CheckLoginClickDirective} from '../../../_directives/check-login-click/check-login-click.directive';
import {ImageGalleryService} from '../../../_services/image-gallery/image-gallery.service';
import {SaveInMediabookComponent} from '../../../modal/save-in-mediabook/save-in-mediabook.component';
import {ShareViaEmailComponent} from '../../../modal/share-via-email/share-via-email.component';

const routes = [
  {path: '', component: PhotoSearchResultComponent}
];

@NgModule({
  declarations: [
    PhotoSearchResultComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    // InViewportModule,
    CheckLoginClickDirective,
    SaveInMediabookComponent,
    ShareViaEmailComponent
  ],
  exports: [PhotoSearchResultComponent],
  providers: [ImageGalleryService]
})
export class PhotoSearchResultModule {
}
