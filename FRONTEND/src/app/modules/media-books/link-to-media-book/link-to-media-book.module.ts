import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { ModalModule } from "ngx-bootstrap/modal";
import { TypeaheadModule } from "ngx-bootstrap/typeahead";

import { LinkToMediaBookComponent } from "./link-to-media-book.component";
import { MediaBookService } from "../../../_services/media-book/media-book.service";
import { LinkToMediabookService } from "./link-to-mediabook.service";
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";
import { NgSelectModule } from "@ng-select/ng-select";

@NgModule({
    declarations: [LinkToMediaBookComponent],
    imports: [
        CommonModule,
        MatDialogModule,
        ReactiveFormsModule,
        FormsModule,
        ModalModule.forRoot(),
        TypeaheadModule.forRoot(),
        NgSelectModule
    ],
    exports: [LinkToMediaBookComponent],
    providers: [MediaBookService, MediaBookItemsService, LinkToMediabookService]
})
export class LinkToMediaBookModule {}
