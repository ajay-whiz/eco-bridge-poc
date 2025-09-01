import { NgModule } from '@angular/core';
import { FollowersComponent } from './followers/followers.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../modules/shared/shared.module';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {NgSelectModule} from '@ng-select/ng-select';
import { ConfirmDialogService } from '../../../../modal/confirm/confirm-dialog.service';
import { ConfirmComponent } from '../../../../modal/confirm/confirm.component';
import { ConversationsComponent } from './conversations.component';
import { ALL_USER_ROLES } from '../../../../constant';
import { FollowingComponent } from './following/following.component';

const routes: Routes = [
  {path: '', component: FollowersComponent},
  {path: 'followers', component: FollowersComponent, data: { roles: ALL_USER_ROLES },},
  // {path: '**', redirectTo: 'followers', pathMatch: 'full'},
  {path:'following', component: FollowingComponent}
];
@NgModule({
  declarations: [FollowersComponent, ConversationsComponent, FollowingComponent],
  imports: [
    RouterModule.forChild(routes),
    SharedModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    ConfirmComponent
  ],
  exports: [
    RouterModule,
    FollowersComponent,
    FollowingComponent
  ],
  providers: [
    ConfirmDialogService
  ],
})
export class ConversationsModule { 

 
}
  

