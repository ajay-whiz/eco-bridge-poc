import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgxSpinnerModule} from 'ngx-spinner';

import {EWOComponent} from './ewo.component';
import {LayoutModule} from '../../modules/layout/layout.module';
import { SharedModule } from '../../../app/modules/shared/shared.module';
import { ALL_USER_ROLES } from '../../constant';
import { AuthGuard, NotAuthGuard } from '../../_guards';

const routes: Routes = [
  {
    path: '', component: EWOComponent,
    children: [
      // {path: '', redirectTo: '/', pathMatch: 'full'},
      {path: 'signin', loadChildren: () => import('../../modules/login/login.module').then(m => m.LoginModule), canActivate: [NotAuthGuard]},
      {path: 'signin/pro', loadChildren: () => import('../../modules/login/login.module').then(m => m.LoginModule), canActivate: [NotAuthGuard]},
      {
        path: 'password',
        loadChildren: () => import('../../modules/forgot-password/forgot-password.module').then(m => m.ForgotPasswordModule),
        canActivate: [NotAuthGuard]
      },
      {path: 'signup', loadChildren: () => import('./home/home.module').then(m => m.HomeModule), canActivate: [NotAuthGuard]},
      {path: 'photos', loadChildren: () => import('./photo-search-result/photo-search-result.module').then(m => m.PhotoSearchResultModule)},
      {path: 'magazine', loadChildren: () => import('./no-result-found/no-result-found.module').then(m => m.NoResultFoundModule)},
      {path: 'conversations', loadChildren: () => import('./no-result-found/no-result-found.module').then(m => m.NoResultFoundModule)},
      {path: 'pros', loadChildren: () => import('./no-result-found/no-result-found.module').then(m => m.NoResultFoundModule)},
      {path: 'category', loadChildren: () => import('./no-result-found/no-result-found.module').then(m => m.NoResultFoundModule)},
      {path: 'searches', loadChildren: () => import('./no-result-found/no-result-found.module').then(m => m.NoResultFoundModule)},
      {path: 'image-gallery/:id', loadChildren: () => import('./image-gallery/image-gallery.module').then(m => m.ImageGalleryModule)},
      {path: 'mediabook/slideshow/:id', loadChildren: () => import('./image-gallery/image-gallery.module').then(m => m.ImageGalleryModule)},
      {path: 'story/slideshow/:story_url', loadChildren: () => import('./image-gallery/image-gallery.module').then(m => m.ImageGalleryModule)},
      {path: 'verify-email', loadChildren: () => import('./verify-email/verify-email.module').then(m => m.VerifyEmailModule)},
      {path: 'explore-features', loadChildren: () => import('./marketing/marketing.module').then(m => m.MarketingModule), canActivate: [NotAuthGuard]},
      {path: 'feedback', loadChildren: () => import('./feedback-form/feedback-form.module').then(m => m.FeedbackFormModule)},
      {path: 'error', loadChildren: () => import('./error-form/error-form.module').then(m => m.ErrorFormModule)},
    //   // {path: 'shared/mediabooks/:id/view', loadChildren: () => import('./media-book-items-view/media-book-items-view.module').then(m => m.MediaBookItemsViewModule), data: {roles: ALL_USER_ROLES}}
      {path: 'shared/mediabooks/:id/view', loadChildren: () => import('../../modules/media-books/media-book-items/media-book-items.module').then(m => m.MediaBookItemsModule),data: {roles: ALL_USER_ROLES}},
      {
        path: 'users',
        loadChildren: () => import('./users-search-result/users-search-result.module').then(m => m.UsersSearchResultModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      {
        path: 'pros-search1',
        loadChildren: () => import('./pros-search-result/pros-search-result.module').then(m => m.ProsSearchResultModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      {
        path: 'xp-search',
        loadChildren: () => import('./xp-search-result/xp-search-result.module').then(m => m.XPSearchResultModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },

      {path: 'user', loadChildren: () => import('./user-profile/user-profile.module').then(m => m.UserProfileModule),
      canActivate: [AuthGuard],
      data: {roles: ALL_USER_ROLES}
    },
      {path: 'find-pros', loadChildren: () => import('./find-pros/find-pros.module').then(m => m.FindProsModule)},
      {path: '', loadChildren: () => import('./home/home.module').then(m => m.HomeModule)},
      {path: '**', redirectTo: '/', pathMatch: 'full'}
    ]
  },
  {path: '**', redirectTo: '/', pathMatch: 'full'}
];

@NgModule({
  declarations: [
    EWOComponent //is standalone, moved to imports
  ],
  imports: [
    CommonModule,
    NgxSpinnerModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    LayoutModule,
    SharedModule,
  ],
  // providers:[MessageService]
})
export class EWOModule {
}
