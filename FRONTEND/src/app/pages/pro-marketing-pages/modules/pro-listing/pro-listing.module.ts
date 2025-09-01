import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProListingComponent } from './pro-listing.component';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [ProListingComponent],
  imports: [
    CommonModule,
    RouterModule,
  ],
  exports:[
    ProListingComponent
  ]
})
export class ProListingModule { }
