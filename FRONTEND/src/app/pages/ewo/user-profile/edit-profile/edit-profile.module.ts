import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {NgSelectModule} from '@ng-select/ng-select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
// import {ScrollEventModule} from 'ngx-scroll-event'; // temp comment

import {EditProfileComponent} from './edit-profile.component';
import {UserService} from '../../../../_services/user/user.service';
import {AlertComponent} from '../../../../modal/alert/alert.component';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { ConfigurationService } from '../../../../_services/configuration/configuration.service';
import { MatDialogModule } from '@angular/material/dialog';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { QuillModule } from 'ngx-quill';
import { SharedModule } from '../../../../modules/shared/shared.module';

const routes = [
  {path: '', component: EditProfileComponent}
];

@NgModule({
  declarations: [
    EditProfileComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    FormsModule,
    // ScrollEventModule, // temp comment
    NgSelectModule,
    AlertComponent,
    MatDialogModule,
    QuillModule.forRoot(),
    NgxMaskDirective,
    AngularEditorModule,
    SharedModule
  ],
  exports: [EditProfileComponent],
  providers: [provideNgxMask()]

})
export class EditProfileModule {
}
