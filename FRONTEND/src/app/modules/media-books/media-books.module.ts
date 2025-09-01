import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { NgSelectModule } from "@ng-select/ng-select";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
// import { ScrollEventModule } from "ngx-scroll-event"; // temp comment

import { AlertComponent } from "../../modal/alert/alert.component";
import { DeleteComponent } from "../../modal/delete/delete.component";
import { CreateMediaBookComponent } from "./create-media-book/create-media-book.component";

import { MediaBookService } from "../../_services/media-book/media-book.service";
import { UserService } from "../../_services/user/user.service";

import { MediaBooksComponent } from "./media-books.component";
import {MatTooltipModule} from '@angular/material/tooltip';
import { AddpopupComponent } from "../../modal/AddPopupDelete/Addpopup.component";
import { ManageVanityLinksModule } from "./manage-vanity-links/manage-vanity-links.module";
import { MediaBookSearchModule } from "./media-book-search/media-book-search.module";
const routes = [{ path: "", component: MediaBooksComponent }];

@NgModule({
  declarations: [MediaBooksComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatDialogModule,
    ReactiveFormsModule,
    FormsModule,
    // ScrollEventModule,
    NgSelectModule,
    AlertComponent,
    DeleteComponent,
    CreateMediaBookComponent,
    MatTooltipModule,
    AddpopupComponent,
    ManageVanityLinksModule,
    MediaBookSearchModule
 ],
  exports: [MediaBooksComponent],
  // entryComponents: [],
  providers: [MediaBookService, UserService],
})
export class MediaBooksModule {}
