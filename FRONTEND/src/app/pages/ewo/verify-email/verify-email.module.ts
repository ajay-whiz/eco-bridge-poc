import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';

import {VerifyEmailComponent} from './verify-email.component';
import { MatInputModule } from '@angular/material/input';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertComponent } from '../../../modal/alert/alert.component';
// import { NgxMaskModule } from 'ngx-mask'; // temp comment
import { ConfigurationService } from '../../../_services/configuration/configuration.service';

const routes = [
  {path: '', component: VerifyEmailComponent}
];

@NgModule({
  declarations: [VerifyEmailComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatInputModule,
    NgSelectModule,
    ReactiveFormsModule,
    FormsModule,
    AlertComponent,
    // NgxMaskModule.forRoot(),
  ],
  exports: [VerifyEmailComponent],
  providers: [ConfigurationService]
})
export class VerifyEmailModule {
}
