import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {ProManageMediaComponent} from './pro-manage-media.component';
import {AuthGuard} from '../../../_guards';
import {RouterModule, Routes} from '@angular/router';
import {LayoutModule} from '../../../modules/layout/layout.module';
import {ALL_USER_ROLES, PRO_USER_ROLES} from '../../../constant';

const routes: Routes = [
  {
    path: ':username',
    component: ProManageMediaComponent,
    canActivate: [AuthGuard],
    data: {roles: ALL_USER_ROLES},
    children: [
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
        data: {roles: PRO_USER_ROLES}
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
        data: {roles: PRO_USER_ROLES}
      },
      // clicking on image in private/public Mediabook issue resolve by nishant on 29/10/2022.EWO-2838
      {
        path: 'mediabooks/:id/upload/staging_edit/:imageId',
        loadChildren: () => import('../../../modules/media-books/upload-mb-items/upload-mb-items.module').then(m => m.UploadMbItemsModule),
        canActivate: [AuthGuard],
        data: {roles: PRO_USER_ROLES}
      },
      {
        path: 'mediabooks/:id/upload',
        loadChildren: () => import('../../../modules/media-books/upload-mb-items/upload-mb-items.module').then(m => m.UploadMbItemsModule),
        canActivate: [AuthGuard],
        data: {roles: PRO_USER_ROLES}
      },
      {
        path: 'mediabooks/:id/mb-sequence',
        loadChildren: () => import('../../../modules/media-books/media-book-items/media-book-items.module').then(m => m.MediaBookItemsModule),
        canActivate: [AuthGuard],
        data: {roles: PRO_USER_ROLES}
      },
      {path: '**', redirectTo: '/', pathMatch: 'full'}
    ]
  },
  {path: '**', redirectTo: '/', pathMatch: 'full'}
];

@NgModule({
  declarations: [ProManageMediaComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    LayoutModule
  ],
  exports: [ProManageMediaComponent]
})
export class ProManageMediaModule {
}
