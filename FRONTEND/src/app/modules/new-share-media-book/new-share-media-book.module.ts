import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { NewShareMediaBookComponent } from "./new-share-media-book.component";
import { NgSelectModule } from "@ng-select/ng-select";
import { FormsModule } from "@angular/forms";
import { LayoutModule } from "../layout/layout.module";
import { ConfirmComponent } from "../../modal/confirm/confirm.component";
const routes = [{ path: "", component: NewShareMediaBookComponent }];

@NgModule({
  declarations: [NewShareMediaBookComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NgSelectModule,
    LayoutModule,
    FormsModule,
    ConfirmComponent
 ],
  exports: [NewShareMediaBookComponent],
  // entryComponents: [],
})
export class NewshareMediaBookModule {}
