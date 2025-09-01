import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProHowItWorksComponent } from './pro-how-it-works.component';
import { RouterModule } from '@angular/router';
import {NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective} from 'ngx-hm-carousel';
import {FormsModule} from '@angular/forms';

const routes = [
  {path: '', component: ProHowItWorksComponent}
];


@NgModule({
  declarations: [ProHowItWorksComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NgxHmCarouselComponent, NgxHmCarouselItemDirective, NgxHmCarouselDynamicDirective,
    FormsModule
  ]
})
export class ProHowItWorksModule { }
