import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {TabsModule} from 'ngx-bootstrap/tabs';

import {ProUserAccountComponent} from './pro-user-account.component';
import {ProUserInfoModule} from '../../pro-user-info/pro-user-info.module';
import {NgSelectModule} from '@ng-select/ng-select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { MessageSettingComponent } from '../../../../modules/shared/components/message-setting/message-setting.component';
import { SharedModule } from '../../../../modules/shared/shared.module';

const routes = [{path: '', component: ProUserAccountComponent}];

@NgModule({
  declarations: [ProUserAccountComponent, MessageSettingComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    TabsModule.forRoot(),
    ProUserInfoModule,
    NgSelectModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule
  ],
  exports: [ProUserAccountComponent]
})
export class ProUserAccountModule {
}
