import { ApplicationConfig, provideZoneChangeDetection, isDevMode, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

// Import all reducers
import { loginReducer } from './store/reducers/login-reducer';
import { userReducer } from './store/reducers/user-reducer';
import { nodeBBReducer } from './store/reducers/nodebb-reducer';
import { mediaBookReducer } from './store/reducers/media-book-reducer';
import { imageGalleryReducer } from './store/reducers/image-gallery-reducer';
import { configReducer } from './store/reducers/configuration-reducer';
import { proReducer } from './store/reducers/pro-reducer';
import { proReviewReducer } from './store/reducers/pro-review-reducer';
import { proQAReducer } from './store/reducers/pro-qa-reducer';
import { provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { FacebookLoginProvider, SocialAuthServiceConfig, SocialLoginModule } from '@abacritt/angularx-social-login';
import { environment } from '../environments/environment';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxSpinnerModule } from 'ngx-spinner';

// Define reducers map (using any type to maintain compatibility with existing reducers)
const reducers = {
  loginUser: loginReducer,
  user: userReducer,
  nodeBB: nodeBBReducer,
  mediaBook: mediaBookReducer,
  imageGallery: imageGalleryReducer,
  config: configReducer,
  pro: proReducer,
  reviews: proReviewReducer,
  questionAnswer: proQAReducer
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideStore(reducers as any), // Use 'as any' to maintain compatibility with existing reducers
    provideStoreDevtools({
      maxAge: 10,
      logOnly: !isDevMode(),
      autoPause: true,
      trace: false,
      traceLimit: 75
    }),
    provideHttpClient(
      withFetch(),
      withInterceptorsFromDi(),
    ),
    provideEnvironmentNgxMask(),
    importProvidersFrom(SocialLoginModule,ModalModule.forRoot(),NgxSpinnerModule.forRoot({ type: 'ball-clip-rotate' })),
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        lang: 'en',
        providers: [
          {
            id: FacebookLoginProvider.PROVIDER_ID,
            provider: new FacebookLoginProvider(environment.FACEBOOK_CLIENT_ID),
          },
        ],
        onError: (err) => console.error(err),
      } as SocialAuthServiceConfig,
    },
  ]
};
