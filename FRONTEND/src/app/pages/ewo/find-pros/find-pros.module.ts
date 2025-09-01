import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { TabsModule } from "ngx-bootstrap/tabs";
import { NgSelectModule } from "@ng-select/ng-select";
import { DragScrollComponent, DragScrollItemDirective } from "ngx-drag-scroll";
import { TypeaheadModule } from "ngx-bootstrap/typeahead";
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

import { ConfigurationService } from "../../../_services/configuration/configuration.service";
import { FindProsComponent } from "./find-pros.component";
import { ProviderFilterComponent } from "./provider-filter/provider-filter.component";
import { CheckLoginClickDirective } from "../../../_directives/check-login-click/check-login-click.directive";
import { RatingModule } from "../../../modules/rating/rating.module";
import { SharedModule } from "../../../modules/shared/shared.module";
import { CategoryResolverService } from "../../../_helpers/categoryResolver.service";
import { NgbTooltipModule } from "@ng-bootstrap/ng-bootstrap";


const routes: Routes = [
  { path: "", component: FindProsComponent },
  {
    path: "details",
    loadChildren:
      () => import('./find-pros-details/find-pros-details.module').then(m => m.FindProsDetailsModule),
      resolve: { category: CategoryResolverService }
  },
  { path: "provider-filter", component: ProviderFilterComponent },
];

@NgModule({
  declarations: [
    FindProsComponent,
  ],
  imports: [
    CommonModule,
    RatingModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonsModule.forRoot(),
    RouterModule.forChild(routes),
    TabsModule.forRoot(),
    TypeaheadModule.forRoot(),
    NgSelectModule,
    CheckLoginClickDirective,
    DragScrollComponent,
    DragScrollItemDirective,
    SharedModule,
    NgbTooltipModule
  ],
  exports: [FindProsComponent, RouterModule],
  providers: [ConfigurationService],
})
export class FindProsModule {}
