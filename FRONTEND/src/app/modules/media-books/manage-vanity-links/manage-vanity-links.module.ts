import { AlertDialogService } from './../../../modal/alert/alert-dialog.service';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { NgModule } from "@angular/core";
import { ManageVanityLinksComponent } from "./manage-vanity-links.component";
import { CommonModule } from "@angular/common";
import { MatDialogModule } from '@angular/material/dialog';
import { MediaBookItemsService } from '../../../_services/media-book-items/media-book-items.service';
import { LinkToMediaBookModule } from '../link-to-media-book/link-to-media-book.module';

@NgModule({
    declarations: [ManageVanityLinksComponent],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        MatDialogModule,
        LinkToMediaBookModule
    ],
    exports: [ManageVanityLinksComponent],
    providers: [MediaBookItemsService, AlertDialogService]
})
export class ManageVanityLinksModule {}
