import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import { MagazineComponent } from './magazine.component';
import { StoryCardsComponent } from "../../shared/story-cards/story-cards.component";
import { CategorySidebarComponent } from '../../shared/category-sidebar/category-sidebar.component';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
const routes = [
  {path: '', component: MagazineComponent}
];

@NgModule({
  declarations: [MagazineComponent,CategorySidebarComponent,StoryCardsComponent,PaginationComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    CommonModule,
    RouterModule
],
  exports: [MagazineComponent],
})
export class MagazineModule {
}
