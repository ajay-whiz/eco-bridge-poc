import { Injectable , Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '@ngrx/store';
import * as op from 'object-path';
import * as _ from 'lodash';
// import {LocalStorage} from '../../_services/local-storage/local-storage.service';
import {
  CopyMediaBookAction,
  DeleteMediaBookItemAction,
  GetMediaBookItemListAction,
  GetSharedMediaBookAction, UpdateMediaBookItemAction,
} from '../../store/actions/media-book-action';
import { environment } from '../../../environments/environment';
import { AppState } from '../../app.state';
import { BehaviorSubject, Subject , throwError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable()
export class MediaBookItemsService {

  public selectedMediaBookData: BehaviorSubject<any> = new BehaviorSubject('');
  public allMBItems: Subject<any> = new Subject();

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private store: Store<AppState>,
    private http: HttpClient) {
  }

  public getSelectedMediaBook(value) {
    this.selectedMediaBookData.next(value);
  }
  // if(JSON.parse(
  //       localStorage.getItem("basicRegistrationForm")
  //     )){
  //       var regForm = JSON.parse(
  //         localStorage.getItem("basicRegistrationForm")
  //       ).payload;
  getMediaBookItemList(mbID: string, qp?: any, pageNo?: any, resetState: any = false) {
    if (pageNo) {

      let users = localStorage.getItem('user');
      let url = `${environment.apiUrl}/mediabook/${mbID}/item`;
      if (users) {
        url = `${environment.apiUrl}/mediabook/${mbID}/item/0/${pageNo}`;
      }
      else {
        url = `${environment.apiUrl}/mediabook/${mbID}/item/shared/${pageNo}`;
      }
      const urlParams = _.pickBy(qp, _.identity);
      const params: any = new URLSearchParams();
      for (const key in urlParams) {
        if (urlParams.hasOwnProperty(key)) {
          params.set(key, urlParams[key]);
        }
      }
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      return new Promise((resolve, reject) => {
        this.http.get<any>(url)
          .subscribe((res: any) => {
            if (res.data)
              res.data = res.data.map(x => {
                x.createdByEmail = res.mediabook.created_by.email;
                return x;
              });
              if(qp.type == ""){
               this.allMBItems.next(res.data);
            } 
            this.store.dispatch(new GetMediaBookItemListAction({ data: op.get(res, 'data', []), resetState }));
            return resolve(res);
          }, (e) => reject(e));
      });

    }
  }

  getSharedMediaBookItemList(mbID: string, access_token: any, pageNo: any, type?: string, resetState: any = true) {
    let qp = '';
    if (type) {
      qp = `?type=${type}`;
    }

    const headers: HttpHeaders = new HttpHeaders({ access_token });
    let url = `${environment.apiUrl}/mediabook/${mbID}/item/shared${qp}`;
    if (pageNo) {
      // MB share via email(when user not login) changes by nishant on 18/10/2022.EWO-1281-NK. 
      url = `${environment.apiUrl}/mediabook/${mbID}/item/shared/1${qp}`;
    }
    let users = localStorage.getItem('user');
    if (users) {
      url = `${environment.apiUrl}/mediabook/${mbID}/item/0/1${qp}`;
    }
    return new Promise((resolve, reject) => {
      this.http.get<any>(url, { headers: headers })
        .subscribe((res: any) => {
          res.resetState = resetState;
          this.store.dispatch(new GetSharedMediaBookAction(res));
          return resolve(res);
        }, (e) => reject(e));
    });
  }

  createMediaBookItem(mbID: string, mbItemObj: any) {
    return new Promise((resolve, reject) => {
      this.http.post<any>(`${environment.apiUrl}/mediabook/${mbID}/item`, mbItemObj)
        .subscribe((res: any) => {
          return resolve(res);
        }, (e) => {
          return reject(e);
        });
    });
  }

  updateMediaBookItem(mbID: string, itemID: string, mbItemObj: any) {
    return new Promise((resolve, reject) => {
      this.http.put<any>(`${environment.apiUrl}/mediabook/${mbID}/item/${itemID}`, mbItemObj)
        .subscribe((res: any) => {
          return resolve(res);
        }, (e) => reject(e));
    });
  }

  deleteMediaBookItem(mbID: string, itemIDs: string) {
    return new Promise((resolve, reject) => {
      this.http.delete<any>(`${environment.apiUrl}/mediabook/${mbID}/item/${itemIDs}`)
        .subscribe((res: any) => {
          this.store.dispatch(new DeleteMediaBookItemAction(itemIDs));
          return resolve(res);
        }, (e) => reject(e));
    });
  }

  copyToMediaBook(id: string, mediaBookObj: any) {
    return new Promise((resolve, reject) => {
      this.http.post<any>(`${environment.apiUrl}/mediabook/${id}/item/copy`, mediaBookObj)
        .subscribe((res: any) => {
          this.store.dispatch(new CopyMediaBookAction(res.data));
          return resolve(res);
        }, (e) => reject(e));
    });
  }

  shareMediaBookItem(mbID: string, itemID: string, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.put<any>(`${environment.apiUrl}/mediabook/${mbID}/item/${itemID}/share`, payload)
        .subscribe((res: any) => {
          this.store.dispatch(new UpdateMediaBookItemAction(res));
          return resolve(res);
        }, (e) => reject(e));
    });
  }



  updateSequence(mbID: string, payload: any[]) {
    return new Promise((resolve, reject) => {
      this.http.put<any>(`${environment.apiUrl}/mediabook/${mbID}/seq`, payload)
        .subscribe((res: any) => resolve(res), (e) => reject(e));
    });
  }

  linkToMediaBook(id: string, itemID: string, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.put<any>(`${environment.apiUrl}/mediabook/${id}/item/${itemID}/link`, payload)
        .subscribe((res: any) => resolve(res), (e) => reject(e));
    });
  }

  makeMBprivate(mbID: string, mbItemObj: any) {
    return new Promise((resolve, reject) => {
      this.http.put<any>(`${environment.apiUrl}/mediabook/${mbID}`, mbItemObj)
        .subscribe((res: any) => {
          return resolve(res);
        }, (e) => reject(e));
    });
  }
}
