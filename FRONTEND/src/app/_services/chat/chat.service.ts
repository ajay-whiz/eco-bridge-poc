import { Injectable , Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Observable , throwError } from 'rxjs';
import { environment } from "../../../environments/environment";
import { map, catchError } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';



@Injectable({
  providedIn: 'root'
})

export class ChatService {
  apiUrl = environment.apiUrl+"/api/v1";
  public loggedInUserChat:any;
  constructor(@Inject(PLATFORM_ID) private platformId: Object, 
    private http: HttpClient,

  ) {
  }



  /**
 * Get all user list
 * @param uid
 * @returns
 */
  getChatList(uid: any) {
    if (uid) {
      return this.http.get(`${this.apiUrl}/chat/fetch-rooms-list?userId=${uid}`).pipe(map(resp =>resp));
    }
  }

  /**
   * Get all user list
   * @returns
   */
  getUserList() {
    return this.http.get(`${this.apiUrl}/chat/fetch-users-list`);
  }

  /**
   * @param roomName,userIds,message,senderId
   * @returns
   */
  sendMessage(data) {
    // if (!data.rooId) {

    // } else {

    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
    };
    console.log(data);
    return this.http.post(`${this.apiUrl}/chat/send-new-request`, httpOptions, data);
  }
  // }
  // getChatsByRoomId(roomId) {
  //   return this.http.get(`${this.apiUrl}/chat/fetch-messages-history?roomId=${roomId}`);

  // }

  sendFirstMessage(data) {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
    };
    return this.http.post(`${this.apiUrl}/chat/send-new-request`, data);
  }
  getNotifications(uid): Observable<any> {
    const URL = `${this.apiUrl}/chat/fetch-rooms-list?userId=${uid}`;
    return this.http.get(URL).pipe(
      map((resp) => {
        return resp;
      })
    );
  }
  getLoggedInUserChatList(uid):any {
    if (uid) {
      this.http.get(`${this.apiUrl}/chat/fetch-rooms-list?userId=${uid}`).subscribe((data:any)=>{
        console.log("&&&&&&&&&&&&7",data);
        this.loggedInUserChat =data;
      })
    }
  }

  blockUser(data){
    return this.http.post(`${this.apiUrl}/chat/block-user-messages`, data);
  }
}
