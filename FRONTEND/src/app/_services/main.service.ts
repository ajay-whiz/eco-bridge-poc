import {EventEmitter, Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of, Subject} from 'rxjs';
import {catchError, map} from 'rxjs/operators';
import {environment} from './../../environments/environment';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Store} from '@ngrx/store';
import {AppState} from '../app.state';
import {NodeBBLoginUserSlugAction, NodeBBUserSlugAction} from '../store/actions/nodebb-action';
import { takeUntil } from 'rxjs/operators';
// import { SocketService } from '../pages/ewo/user-profile/message/socket.service';
import * as _ from 'lodash';
import { UserAction } from '../store/actions/user-action';
import { AuthAPIService } from './auth-api/auth-api.service';
@Injectable({
  providedIn: "root",
})
export class MainService {
  userData: any;
  isMobileMenuOpen = new EventEmitter();
  public destroy$: any = new Subject<any>();
  constructor(
    private http: HttpClient,
    private store: Store<AppState>,
    private authAPI: AuthAPIService
  ) // private socket: SocketService
  {
    // this.putOnlineStatus();
  }
  chatUserList = new BehaviorSubject({});

  getNotificationCount(email) {
    return this.http
      .post<any>(
        `${environment.DISSCUSSION_LINK}get_notif_counts`,
        { email: email },
        {}
      )
      .pipe(
        map((resp) => {
          return resp;
        }),
        catchError(this.handleErrorPost<any>(""))
      );
  }

  getMessageCount(email) {
    return this.http
      .post<any>(
        `${environment.DISSCUSSION_LINK}get_msg_counts`,
        { email: email },
        {}
      )
      .pipe(
        map((resp) => {
          return resp;
        }),
        catchError(this.handleErrorPost<any>(""))
      );
  }

  getNodeBBSlug(email: string, isLoginUser?: any) {
    return new Promise((resolve) => {
      this.http
        .post<any>(`${environment.DISSCUSSION_LINK}get_userslug`, {
          email: email,
        })
        .subscribe((res: any) => {
          if (isLoginUser) {
            this.store.dispatch(new NodeBBLoginUserSlugAction(res));
          } else {
            this.store.dispatch(new NodeBBUserSlugAction(res));
          }
          return resolve(res);
        });
    });
  }

  loadMoreImages(data): Observable<any> {
    const URL =
      `${environment.apiUrl}` +
      "/image/imageList/" +
      data.imageCounter +
      "/" +
      data.promotionCounter +
      "/" +
      data.bannerCounter +
      "/" +
      data.user_id +
      "/" +
      data.ramdon_no +
      "?search=" +
      data.searchStr;

    return this.http.get(URL).pipe(map((res) => res));
  }

  clickImage(data) {
    const params = {
      image_id: data.image_id,
      user_id: data.user_id,
      duration: data.count_sec,
      page: data.page,
    };

    this.http
      .post<any>(`${environment.apiUrl}/image/api/image/click`, params)
      .subscribe((resp) => {});
  }

  viewImage(data) {
    const params = {
      image_id: data.image_id,
      user_id: data.user_id,
      type: data.type,
      page: data.page,
    };

    this.http
      .post<any>(`${environment.apiUrl}/image/api/gallery/view`, params)
      .subscribe(
        (resp) => {},
        (error) => console.log("oops", error.status)
      );
  }

  likeFlagImage(data) {
    return new Promise((resolve, reject) => {
      this.http
        .post<any>(`${environment.apiUrl}/image/like-flag-experience`, data, {})
        .subscribe(
          (res) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  commentOnImage(data) {
    return this.http
      .post<any>(`${environment.apiUrl}/image/experience-comment`, data, {})
      .pipe(
        map((resp) => {
          return resp;
        })
      );
  }

  getSingleImageData(image_id) {
    return this.http
      .get<any>(`${environment.apiUrl}/image/single/` + image_id)
      .pipe(
        map((resp) => {
          return resp;
        })
      );
  }

  getComments(image_id, skip) {
    return this.http
      .get<any>(`${environment.apiUrl}/image/comments/` + image_id + "/" + skip)
      .pipe(
        map((resp) => {
          return resp;
        })
      );
  }

  imageDuration(data) {
    const params = {
      image_id: data.image_id,
      user_id: data.user_id,
      duration: data.duration,
      page: data.page,
    };

    this.http
      .post<any>(`${environment.apiUrl}/image/api/image/duration`, params)
      .subscribe((resp) => {});
  }

  getGalleryData(data): Observable<any> {
    const URL =
      `${environment.apiUrl}` + "/gallery/galleryList/" + data.image_id;

    return this.http.get(URL).pipe(map((res) => res));
  }

  saveSearchLog(data) {
    this.http
      .post<any>(`${environment.apiUrl}/image/api/search_log`, data)
      .subscribe((resp) => {});
  }

  savePredictiveSearchLog(data:any){
    this.http
      .post<any>(`${environment.apiUrl}/configuration/searchlog`, data).subscribe();
  }

  searchConversation(text) {
    const params = {
      params: new HttpParams()
        .set("term", text)
        .set("searchOnly", "1")
        .set("in", "titles"),
    };
    return this.http
      .get<any>(`${environment.DISSCUSSION_LINK}search`, params)
      .pipe(
        map((resp) => {
          return resp;
        })
      );
  }

  searchTrendingRecord(): Observable<any> {
    const URL = `${environment.apiUrl}/wp-api/trending-search`;
    return this.http.get(URL);
  }

  universalSearchTrendingRecord() {
    return this.http.get<any>(
      `${environment.apiUrl}/configuration/trending-search`
    );
  }

  getStoryCategory(): Observable<any> {
    const URL = `${environment.WP_LINK}wp-apis.php?type=storycategory`;

    return this.http.get(URL).pipe(map((res) => res));
  }

  findUsers(data): Observable<any> {
    const URL = `${environment.apiUrl}` + "/user/search";

    return this.http.post(URL, data).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  findProUsers(data): Observable<any> {
    const URL = `${environment.apiUrl}` + "/user/find-providers";

    return this.http.post(URL, data).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }
  getUsersNotificationList(data:any,page?:number,perPage?:number): Observable<any> {
    const URL =
      `${environment.apiUrl}/api/v1/chat/get-user-list-unread?userId=${data}&page=${page}&pageCount=${perPage}`;
    return this.http.get(URL).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  getUsersNotifications(): Observable<any> {
    const URL =
      `${environment.apiUrl}` + "/user/notifications";
    return this.http.get(URL).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  putUsersNotificationList(data): Observable<any> {
    const URL = `${environment.apiUrl}` + "/api/v1/chat/put-user-list";
    return this.http.put(URL, { ...data }).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  readMessage(data): Observable<any> {
    const URL = `${environment.apiUrl}` + "/api/v1/chat//read-message";
    return this.http.put(URL, { ...data }).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  // putOnlineStatus(data): Observable<any> {
  //   const URL = `${environment.apiUrl}` + '/api/v1/chat/put-online-status';
  //   return this.http.put(URL,{...data}).pipe(
  //     map((resp) => {
  //       return resp;
  //     }),
  //     catchError(this.handleErrorPost<any>(''))
  //   );
  // }
  private handleErrorPost<T>(operation = "operation", result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(result); // log to console instead
      // TODO: better job of transforming error for user consumption
      console.log(`${operation} failed: ${error.message}`);
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }


  public updateUserProfile(id: string, data: any) {
    const formData: any = new FormData();
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        formData.append(key, data[key]);
      }
    }
    return new Promise((resolve, reject) => {
      this.http.post<any>(`${environment.apiUrl}/user/edit-profile/${id}`, formData)
        .subscribe(async (res: any) => {
          try {
           const user: any = await this.authAPI.getLoginUserInfo();
           this.store.dispatch(new UserAction({data: user}));
          } catch (e) {
            console.log('UserService -> updateUserProfile ::: ', e);
          }
          resolve(res);
        }, (e: any) => reject(e));
    });
  }

  getUserChatList(userId): Observable<any> {
    const URL = `${environment.apiUrl}/api/v1/chat/get-user-list?userId=${userId}`;
    return this.http.get(URL).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  public readNotification(data:any){
    const URL =
      `${environment.apiUrl}` + "/user/notifications";
    return this.http.post(URL,data).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }

  public readMessageNotification(){
    const URL = `${environment.apiUrl}/api/v1/chat/unread-notifications`;
    return this.http.put(URL, { }).pipe(
      map((resp) => {
        return resp;
      }),
      catchError(this.handleErrorPost<any>(""))
    );
  }
}
