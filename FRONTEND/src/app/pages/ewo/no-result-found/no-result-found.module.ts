import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NoResultFoundComponent } from './no-result-found.component';

const routes = [{ path: "", component: NoResultFoundComponent }];

@NgModule({
  declarations: [NoResultFoundComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
  exports: [NoResultFoundComponent],
})
export class NoResultFoundModule {}
