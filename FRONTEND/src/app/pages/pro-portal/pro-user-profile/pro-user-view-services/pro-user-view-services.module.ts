import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {MatTooltipModule} from '@angular/material/tooltip';

import {ProUserViewServicesComponent} from './pro-user-view-services.component';
import {MediaBookService} from '../../../../_services/media-book/media-book.service';
import {UserService} from '../../../../_services/user/user.service';
import { MatTableModule } from '@angular/material/table';

const routes = [
  {path: '', component: ProUserViewServicesComponent}
];

@NgModule({
  declarations: [ProUserViewServicesComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatTooltipModule,
    MatTableModule
  ],
  exports: [ProUserViewServicesComponent],
  providers: [UserService, MediaBookService]
})
export class ProUserViewServicesModule {
  
}
