import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {MatTooltipModule} from '@angular/material/tooltip';

import {ProUserViewProblemComponent} from './pro-user-view-problems.component';
import {MediaBookService} from '../../../../_services/media-book/media-book.service';
import {UserService} from '../../../../_services/user/user.service';
import { MatTableModule } from '@angular/material/table';

const routes = [
  {path: '', component: ProUserViewProblemComponent}
];

@NgModule({
  declarations: [ProUserViewProblemComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatTooltipModule,
    MatTableModule
  ],
  exports: [ProUserViewProblemComponent],
  providers: [UserService, MediaBookService]
})
export class ProUserViewProblemModule {
  
}
