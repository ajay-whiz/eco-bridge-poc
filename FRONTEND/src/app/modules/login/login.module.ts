import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';

import {LoginComponent} from './login.component';
import {AlertComponent} from '../../modal/alert/alert.component';
import {ConfirmEmailComponent} from '../../modal/confirm-email/confirm-email.component';
import { AuthService } from '../../_services/auth/auth.service';

const routes = [
  {path: '', component: LoginComponent}
];

@NgModule({
  declarations: [LoginComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    FormsModule,
    AlertComponent,
    ConfirmEmailComponent
  ],
  exports: [
    LoginComponent,
  ],
  providers:[
    AuthService

  ]
})
export class LoginModule {
}
