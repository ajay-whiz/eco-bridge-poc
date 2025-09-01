import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule, Routes} from '@angular/router';

import {AuthGuard} from '../../../_guards';
import {ProAccountComponent} from './pro-account.component';
import {ProUserInfoModule} from '../pro-user-info/pro-user-info.module';
import {LayoutModule} from '../../../modules/layout/layout.module';

const routes: Routes = [
  {
    path: '', component: ProAccountComponent, canActivate: [AuthGuard], data: {roles: ['pro-basic', 'pro-premium']},
    children: [
      {
        path: '',
        loadChildren: () => import('./pro-user-account/pro-user-account.module').then(m => m.ProUserAccountModule),
        canActivate: [AuthGuard],
        data: {roles: ['pro-basic', 'pro-premium']}
      },
      {
        path: ':tab',
        loadChildren: () => import('./pro-user-account/pro-user-account.module').then(m => m.ProUserAccountModule),
        canActivate: [AuthGuard],
        data: {roles: ['pro-basic', 'pro-premium']}
      },
      {path: '**', redirectTo: '/', pathMatch: 'full'}
    ]
  },
  {path: '**', redirectTo: '/', pathMatch: 'full'}
];

@NgModule({
  declarations: [ProAccountComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ProUserInfoModule,
    LayoutModule
  ],
  exports: [ProAccountComponent]
})
export class ProAccountModule {
}
