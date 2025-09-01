import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import { StoryDetailsComponent } from './story-details.component';
import { CommentComponent } from '../../shared/comment/comment.component';
import { StoryCardsComponent } from '../../shared/story-cards/story-cards.component';
const routes = [
  {path: '', component: StoryDetailsComponent}
];

@NgModule({
  declarations: [StoryDetailsComponent,CommentComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
],
  exports: [StoryDetailsComponent],
})
export class StoryDetailsModule {
}
