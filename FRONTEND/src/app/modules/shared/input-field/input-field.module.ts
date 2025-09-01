import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputFieldComponent } from './input-field.component';


@NgModule({
  declarations: [
    InputFieldComponent
  ],
  imports: [
    CommonModule,
    FormsModule,

  ],
  exports: [
    InputFieldComponent
  ]
})
export class InputFieldModule { }
