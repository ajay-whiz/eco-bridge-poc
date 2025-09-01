import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule, Routes} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgxSpinnerModule} from 'ngx-spinner';

import {AuthGuard, NotAuthGuard} from '../../_guards';
import {ProPortalComponent} from './pro-portal.component';
import {LayoutModule} from '../../modules/layout/layout.module';
import {ConfirmComponent} from '../../modal/confirm/confirm.component';
import { SharedModule } from '../../../app/modules/shared/shared.module';
// import { MessageService } from '../ewo/user-profile/message/message.service';
// import { MessageService } from '../ewo/user-profile/message/message.service';

const routes: Routes = [
  {
    path: '', component: ProPortalComponent,
    children: [
      {path: 'sign-up', loadChildren: () => import('./pro-sign-up/pro-sign-up.module').then(m => m.ProSignUpModule), canActivate: [NotAuthGuard]},
      {
        path: 'resume-registration',
        loadChildren: () => import('./pro-sign-up/pro-sign-up.module').then(m => m.ProSignUpModule),
        canActivate: [AuthGuard],
        data: {roles: ['pro-basic', 'pro-premium']}
      },
      {path: 'user',
       loadChildren: () => import('./pro-user-profile/pro-user-profile.module').then(m => m.ProUserProfileModule),
      //  canActivate: [AuthGuard]
      },
      {path: 'account', loadChildren: () => import('./pro-account/pro-account.module').then(m => m.ProAccountModule)},
      {path: 'manage-media', loadChildren: () => import('./pro-manage-media/pro-manage-media.module').then(m => m.ProManageMediaModule)},
      // {
      //   path: 'manage-media',
      //   loadChildren: './pro-manage-media/pro-manage-media.module#ProManageMediaModule',
      //   canActivate: [AuthGuard]
      // },
      {path: 'resources', loadChildren: () => import('./pro-resources/pro-resources.module').then(m => m.ProResourcesModule)},
      {path: 'verify-email', loadChildren: () => import('./pro-sign-up/pro-sign-up.module').then(m => m.ProSignUpModule)},
      // {path: '', loadChildren: './pro-home/pro-home.module#ProHomeModule'},
      {path: '**', redirectTo: '/', pathMatch: 'full'}
    ]
  },
  {path: '**', redirectTo: '/', pathMatch: 'full'}
];

@NgModule({
  declarations: [
    ProPortalComponent
  ],
  imports: [
    CommonModule,
    NgxSpinnerModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    LayoutModule,
    ConfirmComponent,
    SharedModule
  ],
  providers:[
    // MessageService
  ]
})
export class ProPortalModule {
}
