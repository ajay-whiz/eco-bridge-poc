import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { TabsModule } from "ngx-bootstrap/tabs";
import { NgSelectModule } from "@ng-select/ng-select";
import { DragScrollComponent, DragScrollItemDirective } from "ngx-drag-scroll";
import { NgxHmCarouselComponent, NgxHmCarouselDynamicDirective, NgxHmCarouselItemDirective } from "ngx-hm-carousel";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { TypeaheadModule } from "ngx-bootstrap/typeahead";
import { NgxMaskDirective, provideNgxMask } from "ngx-mask";
// import { ScrollEventModule } from "ngx-scroll-event"; //temp comment
// import { SpellCheckerModule, SpellCheckerService } from "ngx-spellchecker"; //temp comment

import { FindProsDetailsComponent } from "./find-pros-details.component";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { ContactUsComponent } from "../../../../modal/pro-modal/contact-us/contact-us.component";
import { RatingModule } from "../../../../modules/rating/rating.module";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";

import { SharedModule } from "../../../../modules/shared/shared.module";
import { ProsCardComponent } from "./pros-card/pros-card.component";

const routes = [{ path: "", component: FindProsDetailsComponent }];

@NgModule({
  declarations: [
    FindProsDetailsComponent, 
    ProsCardComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    TabsModule.forRoot(),
    NgSelectModule,
    DragScrollComponent, DragScrollItemDirective,
    RatingModule,
    NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective,
    FormsModule,
    // ScrollEventModule, temp comment
    TypeaheadModule.forRoot(),
    ContactUsComponent,
    // SpellCheckerModule, // temp comment
    NgxMaskDirective,
    NgbModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [],
  providers: [
    ProUserService, 
    // SpellCheckerService, //temp comment
    provideNgxMask()],
})
export class FindProsDetailsModule {}
