import { CheckLoginClickDirective } from './../../../_directives/check-login-click/check-login-click.directive';
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { NgSelectModule } from "@ng-select/ng-select";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatTabsModule } from "@angular/material/tabs";
// import { ScrollEventModule } from "ngx-scroll-event"; // temp component
import { NgxHmCarouselComponent, NgxHmCarouselDynamicDirective, NgxHmCarouselItemDirective } from "ngx-hm-carousel";
import { DragDropModule } from "@angular/cdk/drag-drop";

import { DeleteComponent } from "../../../modal/delete/delete.component";
import { ShareViaEmailComponent } from "../../../modal/share-via-email/share-via-email.component";
import { CreateMediaBookComponent } from "../create-media-book/create-media-book.component";
import {MatTooltipModule} from '@angular/material/tooltip';
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";
import { MediaBookService } from "../../../_services/media-book/media-book.service";
import { UserService } from "../../../_services/user/user.service";

import { MediaBookItemsComponent } from "./media-book-items.component";
import { ShareMediaBookComponent } from "../share-media-book/share-media-book.component";
import { CopyToMediabookComponent } from "../copy-to-mediabook/copy-to-mediabook.component";
import { ShareMediaBookItemComponent } from "../share-media-book-item/share-media-book-item.component";
import { LinkToMediabookService } from "../link-to-media-book/link-to-mediabook.service";
import { LinkToMediaBookModule } from "../link-to-media-book/link-to-media-book.module";
import { ManageVanityLinksComponent } from "../manage-vanity-links/manage-vanity-links.component";
// import { Ng2SearchPipeModule } from 'ng2-search-filter'; temp comment
import { HoverClassDirective } from "../../../_directives/hover/hover-class.directive";
import { NgbDropdownModule, NgbTooltipModule } from "@ng-bootstrap/ng-bootstrap";
import { ManageVanityLinksModule } from "../manage-vanity-links/manage-vanity-links.module";
import { UploadImageService } from "../../../_services/upload-image/upload-image.service";
import { UploadingImgesComponent } from '../../../modal/uploading-imges/uploading-imges.component';
const routes = [
  { path: "", component: MediaBookItemsComponent },
  { path: "manage-vanity-links", component: ManageVanityLinksComponent },
];

@NgModule({
    declarations: [
        MediaBookItemsComponent,
        CopyToMediabookComponent,
        ShareMediaBookComponent,
        ShareMediaBookItemComponent,
        // ManageVanityLinksComponent,
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        MatDialogModule,
        ReactiveFormsModule,
        FormsModule,
        // ScrollEventModule, // temp comment
        NgSelectModule,
        NgxHmCarouselComponent, NgxHmCarouselDynamicDirective, NgxHmCarouselItemDirective,
        NgbDropdownModule,
        DeleteComponent,
        LinkToMediaBookModule,
        ShareViaEmailComponent,
        CreateMediaBookComponent,
        DragDropModule,
        MatTooltipModule,
        MatTabsModule,
        // Ng2SearchPipeModule,
        HoverClassDirective,
        ManageVanityLinksModule,
        UploadingImgesComponent,
        CheckLoginClickDirective,
        NgbTooltipModule
    ],
    exports: [
        MediaBookItemsComponent,
        CopyToMediabookComponent,
        ShareMediaBookComponent,
        ShareMediaBookItemComponent,
    ],
    providers: [
        MediaBookService,
        MediaBookItemsService,
        UserService,
        LinkToMediabookService,
        UploadImageService
    ]
})
export class MediaBookItemsModule {}
