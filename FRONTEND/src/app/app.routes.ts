import { Routes } from '@angular/router';

export const routes: Routes = [
    // {path: '', redirectTo: '/', pathMatch: 'full'},
    {path: 'wp-cms', loadChildren: () => import('./cmsModule/cms.module').then(m => m.CMSModule)},
    {path: 'pro', loadChildren: () => import('./pages/pro-portal/pro-portal.module').then(m => m.ProPortalModule)},
    {path: 'growth', loadChildren: () => import('./pages/pro-marketing-pages/pro-marketing-pages.module').then(m => m.ProMarketingPagesModule)},
    {path: 'share-media', loadChildren: () => import('./modules/new-share-media-book/new-share-media-book.module').then(m => m.NewshareMediaBookModule)},
    {path: '', loadChildren: () => import('./pages/ewo/ewo.module').then(m => m.EWOModule)},
    {path: '**', redirectTo: '', pathMatch: 'full'},
];
