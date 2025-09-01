import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {NgSelectModule} from '@ng-select/ng-select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
// import {ScrollEventModule} from 'ngx-scroll-event'; // temp comment

import {AlertComponent} from '../../../modal/alert/alert.component';
import {DeleteComponent} from '../../../modal/delete/delete.component';
import {CreateMediaBookComponent} from '../create-media-book/create-media-book.component';

import {MediaBookItemsService} from '../../../_services/media-book-items/media-book-items.service';
import {MediaBookService} from '../../../_services/media-book/media-book.service';

import {MediaBookSearchComponent} from './media-book-search.component';

const routes = [
  // {path: '', component: MediaBookSearchComponent}
];


@NgModule({
  declarations: [
    MediaBookSearchComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatDialogModule,
    ReactiveFormsModule,
    FormsModule,
    // ScrollEventModule, // temp comment
    NgSelectModule,
    AlertComponent,
    DeleteComponent,
    CreateMediaBookComponent
  ],
  exports: [
    MediaBookSearchComponent
  ],
  // entryComponents: [],
  providers: [MediaBookService, MediaBookItemsService]
})
export class MediaBookSearchModule {
}
