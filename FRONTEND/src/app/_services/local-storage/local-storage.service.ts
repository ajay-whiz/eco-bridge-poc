import { InjectionToken, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const LocalStorage = new InjectionToken<any>('localStorage');
