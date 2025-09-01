import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormGroup, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { ScrollEventModule } from 'ngx-scroll-event'; temp comment
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
// import { NgxTextEditorModule } from 'ngx-text-editor'; temp comment
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { MessageComponent } from './message.component';
import { ShortNumberPipe } from '../../../../_pipes/short-number.pipe';
import { AuthGuard } from '../../../../_guards';
// import { Ng2SearchPipeModule } from 'ng2-search-filter'; temp comment
import { ALL_USER_ROLES } from "../../../../constant";
import { BellDateFormatPipe } from '../../../../_pipes/bell-date-format.pipe';
import { SafeHtmlPipe } from '../../../../_pipes/safe-html.pipe';
import { ViewPreviewComponent } from './view-preview/view-preview.component';
import { MatCardModule } from '@angular/material/card';
import { LinkifyPipe } from '../../../../_pipes/linkify.pipe';
import { StripHtmlTagsPipe } from '../../../../_pipes/strip-html-tags.pipe';
import { SendVideoComponent } from './send-video/send-video.component';

const routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    data: { roles: ALL_USER_ROLES },
    component: MessageComponent,
  }
 
];

@NgModule({
  declarations: [
    MessageComponent,
    ViewPreviewComponent,
    SendVideoComponent
  ],
  exports: [ViewPreviewComponent, SendVideoComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    // ScrollEventModule, temp comment
    NgSelectModule,
    ShortNumberPipe,
    MatButtonModule,
    MatInputModule,
    MatAutocompleteModule,
    MatSelectModule,
    // NgxTextEditorModule, temp comment
    MatMenuModule,
    MatIconModule,
    HttpClientModule,
    AngularEditorModule,
    // Ng2SearchPipeModule, temp comment
    RouterModule.forChild(routes),
    BellDateFormatPipe,
    SafeHtmlPipe,
    MatCardModule,
    LinkifyPipe,
    StripHtmlTagsPipe
  ],
  providers: [
    ViewPreviewComponent
  ]
})
export class MessageModule {
}
