import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule, Routes} from '@angular/router';
import { LayoutModule } from '../modules/layout/layout.module';
import { SharedModule } from '../modules/shared/shared.module';
import { CmsModuleComponent } from './cms-module.component';

const routes: Routes = [
  {
    path: '', component: CmsModuleComponent,
    children: [
      {
        path: 'magazine',
        loadChildren: () => import('./pages/components/magazine/magazine.module').then(m => m.MagazineModule),
      },
      {
        path: 'magazine/stories/:url_slug',
        loadChildren: () => import('./pages/components/story-details/story-details.module').then(m => m.StoryDetailsModule),
      },
      {path: '**', redirectTo: '', pathMatch: 'full'}
    ]
  },
  {path: '**', redirectTo: '', pathMatch: 'full'}
];

@NgModule({
  declarations: [
    CmsModuleComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    LayoutModule,
    SharedModule, 
    RouterModule
  ],
  providers:[
  ]
})
export class CMSModule {

    constructor(){
    console.log('Magazine mdoule')
  }

}

