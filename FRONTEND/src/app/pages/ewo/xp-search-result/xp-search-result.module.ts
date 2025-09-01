import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
// import {InViewportModule} from 'ng-in-viewport'; temp comment
// import {NgIdleKeepaliveModule} from '@ng-idle/keepalive';
// import {AuthServiceConfig, FacebookLoginProvider, SocialLoginModule} from 'angularx-social-login'; temp comment

import {environment} from '../../../../environments/environment';
import {CheckLoginClickDirective} from '../../../_directives/check-login-click/check-login-click.directive';
import {SignUpPopupComponent} from '../../../modal/sign-up-popup/sign-up-popup.component';
import {AlertComponent} from '../../../modal/alert/alert.component';
import {BasicAccountSetupComponent} from '../../../modal/basic-account-setup/basic-account-setup.component';
import {RegisteredEmailComponent} from '../../../modal/registered-email/registered-email.component';
import {IncompleteRegistrationComponent} from '../../../modal/incomplete-registration/incomplete-registration.component';
import {ShareViaEmailComponent} from '../../../modal/share-via-email/share-via-email.component';
import {SaveInMediabookComponent} from '../../../modal/save-in-mediabook/save-in-mediabook.component';

import {UserService} from '../../../_services/user/user.service';
import {ImageGalleryService} from '../../../_services/image-gallery/image-gallery.service';
import {ConfigurationService} from '../../../_services/configuration/configuration.service';


import { AuthService } from '../../../_services/auth/auth.service';
import { HoverClassDirective } from '../../../_directives/hover/hover-class.directive';
import { XPSearchResultComponent } from './xp-search-result';

// const socialConfig = new AuthServiceConfig([
//   {
//     id: FacebookLoginProvider.PROVIDER_ID,
//     provider: new FacebookLoginProvider(environment.FACEBOOK_CLIENT_ID)
//   }
// ]);

  // export function socialProvideConfig() {
  //   return socialConfig;
  // }

const routes = [
  {path: '', component: XPSearchResultComponent}
];

@NgModule({
  declarations: [
    XPSearchResultComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    FormsModule,
    // InViewportModule,
    // NgIdleKeepaliveModule.forRoot(),
    CheckLoginClickDirective,
    SignUpPopupComponent,
    AlertComponent,
    BasicAccountSetupComponent,
    RegisteredEmailComponent,
    IncompleteRegistrationComponent,
    ShareViaEmailComponent,
    SaveInMediabookComponent,
    HoverClassDirective
  ],
  exports: [
    XPSearchResultComponent
  ],
  providers: [
    // {provide: 
    //   AuthServiceConfig, 
    //   useFactory: socialProvideConfig},
    UserService,
    ImageGalleryService,
    ConfigurationService,
    AuthService
  ]
})
export class XPSearchResultModule {
}
