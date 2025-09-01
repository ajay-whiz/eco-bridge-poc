import { Injectable, OnInit } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import {
  ActivatedRoute,
  // ActivatedRouteSnapshot,
  Resolve,
  RouterStateSnapshot,
} from "@angular/router";
import { BehaviorSubject, Subject, of } from "rxjs";
import { map, catchError } from "rxjs/operators"
import { take } from "lodash";
import { environment } from '../../../../../environments/environment'
import { takeUntil } from "rxjs/operators";
import * as _ from 'lodash';
import { AuthService } from '../../../../_services/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class MessageService implements OnInit {
  apiUrl = environment.apiUrl + "/api/v1";
  public destroy$: any = new Subject<any>();
  //====================

  loggedInUser: any;
  // selectedLegalEntity: string;
  // selectedUser: string;
  // contacts: any[];
  chats: any[];
  user: any;
  onChatSelected: BehaviorSubject<any>;
  authuser: any;
  ids = [];
  /**
   * Constructor
   *
   * @param {HttpClient} _httpClient
   */
  httpOptions: any;
  constructor(
    private _httpClient: HttpClient,
    private _auth: AuthService,
    // private route: ActivatedRouteSnapshot,
  ) {

  }

  ngOnInit() {
    // this.getChats(this.route.queryParams.id);
  }

  /**
   * Get chats
   *
   * @returns {Promise<any>}
   */
  getChats(userId): any {
    return new Promise((resolve, reject) => {
      let header = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          "Authorization": this._auth.getToken()
        })
      }
      this._httpClient
        .get(`${this.apiUrl}/chat/get-user-list?userId=${userId}`, { ...header })
        .subscribe((response: any) => {
          response._id = userId;
          resolve(response);
        }, reject);
    });
  }

  /**
    * Get chats
    *
    * @returns {Promise<any>}
    */
  getChatUserList(userId) {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    return this._httpClient.get(`${this.apiUrl}/chat/get-user-list?userId=${userId}`, { ...header });

  }

  /**
 * Get chats
 *
 * @returns {Promise<any>}
 */
  fetchChats(userId): Promise<any> {
    return new Promise((resolve, reject) => {
      let header = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          "Authorization": this._auth.getToken()
        })
      }
      this._httpClient
        .get(`${this.apiUrl}/chat/fetch-rooms-list?userId=${userId}`, { ...header })
        .subscribe((response: any) => {
          resolve(response);
        }, reject);
    });
  }
  /**
    * Get user
    *
    * @returns {Promise<any>}
    */
  getUser(): Promise<any> {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    return new Promise((resolve, reject) => {
      this._httpClient
        .get(`${this.apiUrl}/chat/fetch-users-list`, { ...header })
        .subscribe((response: any) => {
          resolve(response);
        }, reject);
    });
  }


  /**
   * Create new chat
   *
   * @param contactId
   * @returns {Promise<any>}
   */
  sendMessage(data) {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    // return new Promise((resolve, reject) => {
    return this._httpClient.post(`${this.apiUrl}/chat/sendNewMessage`, data , { ...header });
        // .subscribe((response: any) => {
        //   resolve(response);
        // }, reject);
    // });
  }

  getChatsByRoomId(roomId, skip, limit) {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    return this._httpClient.get(`${this.apiUrl}/chat/fetch-messages-history?roomId=${roomId}&skip=${skip}&limit=${limit}`, { ...header });

  }


  blockUserById(data) {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    return this._httpClient.put(`${this.apiUrl}/chat/block-user-by-Id`, { ...data }, { ...header });

  }
  getSocketIdByUerId(data) {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    return this._httpClient.post(`${this.apiUrl}/chat/get-socket-by-User-Id`, { ...data }, { ...header });

  }


  getChatUserStatus(data) {
    let header = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        "Authorization": this._auth.getToken()
      })
    }
    return this._httpClient.post(`${this.apiUrl}/chat/get-online-block-user`, { ...data }, { ...header });

  }

  // get Link Meta data
  getLinkMetadata(url: string) {
    return this._httpClient.get(url, { responseType: 'text' })
    .pipe(
      map((html: any) => {
        try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const title = doc.querySelector('meta[property="og:title"]').getAttribute('content') || doc.title;
        const description = doc.querySelector('meta[property="og:description"]').getAttribute('content') || '';
        const image = doc.querySelector('meta[property="og:image"]').getAttribute('content') || '';

        return { title, description, image };
        } catch (e) {
          return null;
        }
      }),
      catchError((e) => of(null))
    );
  }

}
