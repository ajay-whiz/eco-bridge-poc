import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule, Routes} from '@angular/router';
import {FormsModule} from '@angular/forms';

import {LayoutModule} from '../../modules/layout/layout.module';
import {ProMarketingPagesComponent} from './pro-marketing-pages.component';
import {ProPricingComponent} from './pages/pro-pricing/pro-pricing.component';
import {ConfigurationService} from '../../_services/configuration/configuration.service';
import {ConfirmComponent} from '../../modal/confirm/confirm.component';
import {AccountDowngradeComponent} from '../../modal/pro-modal/account-downgrade/account-downgrade.component';
import { SharedModule } from '../../../app/modules/shared/shared.module';

const routes: Routes = [
  {
    path: '', component: ProMarketingPagesComponent,
    children: [
      {path: '', redirectTo: 'solutions', pathMatch: 'full'},
      {path: 'solutions', loadChildren: () => import('./pages/pro-marketing-solutions/pro-marketing-solutions.module').then(m => m.ProMarketingSolutionsModule)},
      {path: 'pro-categories', loadChildren: () => import('./pages/pro-categories/pro-categories.module').then(m => m.ProCategoriesModule)},
      {path: 'how-it-works', loadChildren: () => import('./pages/pro-how-it-works/pro-how-it-works.module').then(m => m.ProHowItWorksModule)},
      {path: 'pro-pricing', component: ProPricingComponent}
    ],
  },
  {path: '**', redirectTo: 'solutions', pathMatch: 'full'}
];

@NgModule({
  declarations: [ProMarketingPagesComponent, ProPricingComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    LayoutModule,
    FormsModule,
    ConfirmComponent,
    AccountDowngradeComponent,
    SharedModule
  ],
  providers: [ConfigurationService]
})
export class ProMarketingPagesModule {
}
