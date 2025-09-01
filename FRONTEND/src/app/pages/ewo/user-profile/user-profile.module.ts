import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule, Routes} from '@angular/router';

import {UserProfileComponent} from './user-profile.component';
import {AuthGuard,NotAuthGuard} from '../../../_guards/index';
import {UserService} from '../../../_services/user/user.service';
import {ProfileImageCropComponent} from '../../../modal/profile-image-crop/profile-image-crop.component';
import {ChangeCoverPhotoComponent} from '../../../modal/change-cover-photo/change-cover-photo.component';
import {ImageExists} from '../../../_pipes/image-exists.pipe';
import {ALL_USER_ROLES, USER_ROLES} from '../../../constant';
import { ContactUsComponent } from '../../../modal/pro-modal/contact-us/contact-us.component';

const routes: Routes = [
  {
    path: ':username', component: UserProfileComponent,
    data: {roles: ALL_USER_ROLES},
    children: [
      {
        path: '',
        canActivate: [ AuthGuard],
        loadChildren: () => import('./view-profile/view-profile.module').then(m => m.ViewProfileModule),
        data: {roles: ALL_USER_ROLES}
      },
      {
        path: 'edit-profile',
        loadChildren: () => import('./edit-profile/edit-profile.module').then(m => m.EditProfileModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'profile-info',
        loadChildren: () => import('./edit-profile/edit-profile.module').then(m => m.EditProfileModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'settings',
        loadChildren: () => import('./edit-profile/edit-profile.module').then(m => m.EditProfileModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'messaging',
        loadChildren: () => import('./edit-profile/edit-profile.module').then(m => m.EditProfileModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'security',
        loadChildren: () => import('./edit-profile/edit-profile.module').then(m => m.EditProfileModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'message-chat',
        loadChildren: () => import('./message/message.module').then(m => m.MessageModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'mediabooks',
        loadChildren: () => import('../../../modules/media-books/media-books.module').then(m => m.MediaBooksModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      {
        path: 'mediabooks/search',
        loadChildren: () => import('../../../modules/media-books/media-book-search/media-book-search.module').then(m => m.MediaBookSearchModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },

      {
        path: 'mediabooks/:id/items',
        loadChildren: () => import('../../../modules/media-books/media-book-items/media-book-items.module').then(m => m.MediaBookItemsModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      {
        path: 'mediabooks/:id/upload/edit/:imageId',
        loadChildren: () => import('../../../modules/media-books/upload-mb-items/upload-mb-items.module').then(m => m.UploadMbItemsModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      // clicking on image in private/public Mediabook issue resolve by nishant on 29/10/2022.EWO-2838 
      {
        path: 'mediabooks/:id/upload/staging_edit/:imageId',
        loadChildren: () => import('../../../modules/media-books/upload-mb-items/upload-mb-items.module').then(m => m.UploadMbItemsModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'mediabooks/:id/upload',
        loadChildren: () => import('../../../modules/media-books/upload-mb-items/upload-mb-items.module').then(m => m.UploadMbItemsModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'mediabooks/:id/mb-sequence',
        loadChildren: () => import('../../../modules/media-books/media-book-items/media-book-items.module').then(m => m.MediaBookItemsModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'my-reviews',
        loadChildren: () => import('./my-reviews/my-reviews.module').then(m => m.MyReviewsModule),
        canActivate: [AuthGuard],
        data: {roles: USER_ROLES}
      },
      {
        path: 'conversations',
        loadChildren: () => import('./conversations/conversations.module').then(m => m.ConversationsModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      {path: '**', redirectTo: '/', pathMatch: 'full'},

    ]
  },

  {path: '**', redirectTo: '/', pathMatch: 'full'}
];

@NgModule({
  declarations: [UserProfileComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ProfileImageCropComponent,
    ChangeCoverPhotoComponent,
    ImageExists,
    ContactUsComponent,
    // MessageModule
  ],
  exports: [UserProfileComponent],
  providers: [UserService,
    // MessageService
  ]
})
export class UserProfileModule {
}
