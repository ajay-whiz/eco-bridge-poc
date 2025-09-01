import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';

import {MarketingComponent} from './marketing.component';
import {ConfigurationService} from '../../../_services/configuration/configuration.service';
import {SignUpPopupComponent} from '../../../modal/sign-up-popup/sign-up-popup.component';
import { NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective } from 'ngx-hm-carousel';
import { FormsModule } from '@angular/forms';

const routes = [
  {path: '', component: MarketingComponent}
];

@NgModule({
  declarations: [MarketingComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SignUpPopupComponent,
    NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective,
    FormsModule
  ],
  exports: [MarketingComponent],
  providers: [ConfigurationService]
})
export class MarketingModule {
}
