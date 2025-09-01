import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';

import { ErrorFormComponent } from './error-form';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

const routes = [{path: '', component: ErrorFormComponent}];

@NgModule({
  declarations: [ErrorFormComponent],
  imports: [
    CommonModule,
     RouterModule.forChild(routes),
    NgSelectModule
  ],
  exports: [ErrorFormComponent]
})
export class ErrorFormModule {
}
