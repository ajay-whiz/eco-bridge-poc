import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgxMaskDirective, NgxMaskPipe, provideNgxMask} from 'ngx-mask';
import { MatDialogModule } from "@angular/material/dialog";
import { MatTabsModule } from "@angular/material/tabs";
// import {NgIdleKeepaliveModule} from '@ng-idle/keepalive';

import {HeaderComponent} from './header/header.component';
import {FooterComponent} from './footer/footer.component';
import {ProHeaderComponent} from './pro-header/pro-header.component';
import {AccountBannerComponent} from './account-banner/account-banner.component';
import { CheckLoginClickDirective } from '../../_directives/check-login-click/check-login-click.directive';
import { ChatService } from '../../_services/chat/chat.service';
import { UniversalSearchComponent } from '../layout/universal-search/universal-search.component';
import { BoldText } from '../../_pipes/bold-text.pipe';
import { InputFieldModule } from '../shared/input-field/input-field.module';
import { DebounceChangeDirective } from '../../_directives/debounce-change/debounce-change.directive';
import { BellDateFormatPipe } from '../../_pipes/bell-date-format.pipe';
import { SafeHtmlPipe } from '../../_pipes/safe-html.pipe';
import { StripHtmlTagsPipe } from '../../_pipes/strip-html-tags.pipe';

@NgModule({
  declarations: [
    HeaderComponent,
    FooterComponent,
    ProHeaderComponent,
    AccountBannerComponent,
    UniversalSearchComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    CheckLoginClickDirective,
    RouterModule.forChild([]),
    NgxMaskDirective,
    NgxMaskPipe,
    MatDialogModule,
    MatTabsModule,
    BoldText,
    // NgIdleKeepaliveModule.forRoot(),
    InputFieldModule,
    DebounceChangeDirective,
    BellDateFormatPipe,
    SafeHtmlPipe,
    StripHtmlTagsPipe
  ],

  exports: [
    HeaderComponent,
    FooterComponent,
    ProHeaderComponent,
    AccountBannerComponent,

  ],
  providers:[
    ChatService,
    provideNgxMask()
  ]
})
export class LayoutModule {
}
