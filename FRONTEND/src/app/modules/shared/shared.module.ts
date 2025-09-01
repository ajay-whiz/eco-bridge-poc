import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationFilterComponent } from './components/location-filter/location-filter.component';
import { ProviderFilterComponent } from '../../pages/ewo/find-pros/provider-filter/provider-filter.component';
import { InsuranceFilterComponent } from './components/insurance-filter/insurance-filter.component';
import { ProSpecialtyFilterComponent } from './components/pro-specialty-filter/pro-specialty-filter.component';
import { RatingFilterComponent } from './components/rating-filter/rating-filter.component';
import { BudgetFilterComponent } from './components/budget-filter/budget-filter.component';
import { ClientPreferencesFilterComponent } from './components/client-preferences-filter/client-preferences-filter.component';
import { ProviderCriteriaFilterComponent } from './components/provider-criteria-filter/provider-criteria-filter.component';
import { ProviderTypesFilterComponent } from './components/provider-types-filter/provider-types-filter.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { NgSelectModule } from '@ng-select/ng-select';
import { RatingModule } from '../rating/rating.module';
import { CommunitySidenavComponent } from './components/community-sidenav/community-sidenav.component';
import { RouterModule } from '@angular/router';
import { TestimonialsformComponent } from './components/testimonialsform/testimonialsform.component';
import { RecognitionsformComponent } from './components/recognitionsform/recognitionsform/recognitionsform.component';
import { ConversationSettingsComponent } from './components/conversation-settings/conversation-settings.component';
import { BoldText } from '../../_pipes/bold-text.pipe';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { SiteMaintenanceComponent } from './components/site-maintenance/site-maintenance.component';

@NgModule({
  declarations: [
    LocationFilterComponent,
    ProviderFilterComponent,
    ProSpecialtyFilterComponent,
    InsuranceFilterComponent,
    RatingFilterComponent,
    BudgetFilterComponent,
    ClientPreferencesFilterComponent,
    ProviderCriteriaFilterComponent,
    ProviderTypesFilterComponent,
    CommunitySidenavComponent,
    TestimonialsformComponent,
    RecognitionsformComponent,
    ConversationSettingsComponent,
    SiteMaintenanceComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    TypeaheadModule.forRoot(),
    NgxMaskDirective,
    NgxMaskPipe,
    NgSelectModule,
    RatingModule,
    RouterModule,
    ReactiveFormsModule,
    BoldText
  ],
  exports: [
    LocationFilterComponent,
    ProviderFilterComponent,
    ProSpecialtyFilterComponent,
    InsuranceFilterComponent,
    RatingFilterComponent,
    BudgetFilterComponent,
    ClientPreferencesFilterComponent,
    ProviderCriteriaFilterComponent,
    ProviderTypesFilterComponent,
    CommunitySidenavComponent,
    TestimonialsformComponent,
    RecognitionsformComponent,
    ConversationSettingsComponent,
    SiteMaintenanceComponent
  ],
  providers: [provideNgxMask()],
})
export class SharedModule { }
