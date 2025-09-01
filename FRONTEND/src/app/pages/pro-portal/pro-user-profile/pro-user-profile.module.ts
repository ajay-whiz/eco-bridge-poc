import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { NgxMaskDirective, provideNgxMask } from "ngx-mask";

import { ProUserProfileComponent } from "./pro-user-profile.component";
import { AuthGuard, NotAuthGuard } from "../../../_guards";
import { ProfileImageCropComponent } from "../../../modal/profile-image-crop/profile-image-crop.component";
import { ChangeCoverPhotoComponent } from "../../../modal/change-cover-photo/change-cover-photo.component";
import { WriteAReviewComponent } from "../../../modal/pro-modal/write-a-review/write-a-review.component";
import { ContactUsComponent } from "../../../modal/pro-modal/contact-us/contact-us.component";
import { ShortNumberPipe } from "../../../_pipes/short-number.pipe";
import { ImageExists } from "../../../_pipes/image-exists.pipe";
import { ALL_USER_ROLES } from "../../../constant";
import { SaveInMediabookComponent } from "../../../modal/save-in-mediabook/save-in-mediabook.component";
import { RatingModule } from "../../../modules/rating/rating.module";
import { ProfileChecklistComponent } from "../../../modal/pro-modal/profile-checklist/profile-checklist.component";
import { NgSelectModule } from "@ng-select/ng-select";
// import { MessageService } from "../../ewo/user-profile/message/message.service";
//import {LoginComponent} from './login.component';

const routes: Routes = [
  {
    path: ":username",
    component: ProUserProfileComponent,
    canActivate: [AuthGuard],
    data: { roles: ALL_USER_ROLES },
    children: [
      {
        path: "",
        canActivate: [AuthGuard],
        loadChildren:
          () => import('./pro-user-view-profile/pro-user-view-profile.module').then(m => m.ProUserViewProfileModule),
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: "services",
        canActivate: [AuthGuard],
        loadChildren:
          () => import('./pro-user-view-services/pro-user-view-services.module').then(m => m.ProUserViewServicesModule),
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: "problems",
        canActivate: [AuthGuard],
        loadChildren:
          () => import('./pro-user-view-problems/pro-user-view-problems.module').then(m => m.ProUserViewProblemModule),
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: "review/add",
        loadChildren:
          () => import('./pro-user-review-add-edit/pro-user-review-add-edit.module').then(m => m.ProUserReviewAddEditModule),
        canActivate: [AuthGuard],
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: "review/:id",
        loadChildren:
          () => import('./pro-user-review-add-edit/pro-user-review-add-edit.module').then(m => m.ProUserReviewAddEditModule),
        canActivate: [AuthGuard],
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: "review",
        loadChildren:
          () => import('./pro-user-review-profile/pro-user-review-profile.module').then(m => m.ProUserReviewProfileModule),
        canActivate: [AuthGuard],
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: "mediabooks",
        loadChildren:
          () => import('../../../modules/media-books/media-books.module').then(m => m.MediaBooksModule),
        canActivate: [AuthGuard],
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: 'message-chat',
        loadChildren: () => import('../../../pages/ewo/user-profile/message/message.module').then(m => m.MessageModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      {
        path: "mediabooks/:id/items",
        loadChildren:
          () => import('../../../modules/media-books/media-book-items/media-book-items.module').then(m => m.MediaBookItemsModule),
        canActivate: [AuthGuard],
        data: { roles: ALL_USER_ROLES },
      },
      {
        path: 'conversations',
        loadChildren: () => import('./../../ewo/user-profile/conversations/conversations.module').then(m => m.ConversationsModule),
        canActivate: [AuthGuard],
        data: {roles: ALL_USER_ROLES}
      },
      { path: "**", redirectTo: "/", pathMatch: 'full' },
    ],
  },
  { path: "**", redirectTo: "/", pathMatch: 'full' },
  { path: "", redirectTo: "", pathMatch: 'full' },
];

@NgModule({
  declarations: [ProUserProfileComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    NgxMaskDirective,
    ProfileImageCropComponent,
    ChangeCoverPhotoComponent,
    WriteAReviewComponent,
    ContactUsComponent,
    ShortNumberPipe,
    RatingModule,
    ImageExists,
    SaveInMediabookComponent,
    ProfileChecklistComponent,
    NgSelectModule
  ],
  exports: [ProUserProfileComponent],
  providers:[provideNgxMask()]
})
export class ProUserProfileModule {}
