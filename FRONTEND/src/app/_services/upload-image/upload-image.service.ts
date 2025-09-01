import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import {HttpClient, HttpEventType} from '@angular/common/http';
import {Store} from '@ngrx/store';
import { BehaviorSubject, Subject, throwError } from 'rxjs';

import {environment} from '../../../environments/environment';
import {AppState} from '../../app.state';
import {LoginUserAction} from '../../store/actions/login-action';
import {UserService} from '../user/user.service';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class UploadImageService {

  public progress: BehaviorSubject<any> = new BehaviorSubject(0);
  public imageUploadProgress: BehaviorSubject<any> = new BehaviorSubject(0);
  public uploadImageDone: Subject<any> = new Subject();

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private store: Store<AppState>,
              private http: HttpClient,
              private userService: UserService) {
  }

  uploadUserProfileImage(id: string, data: any) {
    return new Promise((resolve, reject) => {
      return this.http.post<any>(
        `${environment.apiUrl}/user/upload-profile-image/${id}`,
        data,
        {
          reportProgress: true,
          observe: 'events'
        })
        .subscribe((res: any) => {
          if (res.type === HttpEventType.UploadProgress) {
            this.progress.next(Math.round(100 * res.loaded / res.total));
          }
          if (res.type === HttpEventType.Response) {
            setTimeout(async () => {
              try {
                const resData: any = res.body.data;
                this.store.dispatch(new LoginUserAction(resData));
                await this.userService.getUserByUserName(resData.username);
                this.progress.next(0);
                this.uploadImageDone.next(false);
                resolve(resData);
              } catch (e) {
                reject(e);
              }
            }, 1000);
          }
        }, (e: any) => reject(e));
    });

  }


  validateMediabookImageUpload(data: any) {
    return new Promise((resolve, reject) => {
      return this.http.post<any>(`${environment.apiUrl}/image/validate-image`, data)
        .subscribe((res) => resolve(res), (e: any) => reject(e));
    });
  }

  uploadMediaBookImage(mediaBookObj) {
    this.imageUploadProgress.next(0);
    return new Promise((resolve, reject) => {
      this.http.post<any>(
        `${environment.apiUrl}/image/upload`,
        mediaBookObj,
        {
          reportProgress: true,
          observe: 'events'
        }
      ).subscribe((res) => {
        if (res.type === HttpEventType.UploadProgress) {
          this.imageUploadProgress.next(Math.round(100 * res.loaded / res.total));
        }
        if (res.type === HttpEventType.Response) {
          try {
              resolve(res.body);
          } catch (e){
            reject(e);
          }
        }
      }, (e: any) => reject(e));
    });
  }
  getUserMBLimit() {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`${environment.apiUrl}/mediabook/upload-quota/`)
        .subscribe((res: any) => {
          return resolve(res);
        }, (e: any) => reject(e));
    });
  }
}
