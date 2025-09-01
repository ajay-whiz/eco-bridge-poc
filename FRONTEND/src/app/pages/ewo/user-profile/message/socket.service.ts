import { HttpHeaders } from "@angular/common/http";
import { Injectable, OnInit } from "@angular/core";
import { Store } from "@ngrx/store";
import { BehaviorSubject, Observable, Subject } from "rxjs";
// import { io } from 'socket.io-client';
import { io, Socket } from "socket.io-client";
// import { Socket } from 'ngx-socket-io';
// import { map } from 'rxjs/operators';
import { environment } from "../../../../../environments/environment";
import { AuthService } from "../../../../_services/auth/auth.service";
import { takeUntil } from "rxjs/operators";
import * as _ from "lodash";

// Interface for store response structure
interface StoreResponse {
  data?: {
    _id?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  public socket: Socket;
  public unreadCount = new BehaviorSubject<number>(0);
  public unreadID= new BehaviorSubject<any>(null);
  public chatRoomChange = new BehaviorSubject<any>(null);

  // public socket = io(environment.socketUrl,{
  //   withCredentials: true,
  //   // transports: ['websocket'],
  //   // upgrade: false,
  //   extraHeaders: {
  //     'Content-Type': 'application/json',
  //     "Authorization": this._auth.getToken()
  //   }
  //  });
  public receiverInfo: any = null;
  public isOnline: boolean = false;
  chatList: BehaviorSubject<any>;
  public destroy$: any = new Subject<any>();
  constructor(private _auth: AuthService, private store: Store<any>) {
  }

  startSocket(){

    if (!this.socket || (this.socket && !this.socket.connected)) {
      this.socket = io(environment.socketUrl, {
        withCredentials: true,
         transports: [ "websocket"],
        extraHeaders: {
          Authorization: this._auth.getToken()
        }
      });
      // console.log("xxxxxx   socket status", this.socket)
      this.putOnlineStatus();
    }

  }

  // getMessage() {
  //   return new Observable(observer => {
  //     this.socket.on('receiveNewMessage', (msg: any) => {
  //       console.log("*******---====>Getting message from observable", msg);
  //       observer.next(msg);
  //     })
  //     return () =>{
  //       this.socket.disconnect();
  //     }
  //   });
  // }

  //=========================
  listen(eventName: string) {
    return new Observable((observer) => {
      if(this.socket){
        this.socket.on(eventName, (msg: any) => {
          this.receiverInfo = msg;
          if (msg.name == "status") {
            this.isOnline = false;
          }
          observer.next(msg);
        });
      }
      // return () => {
      //   console.log("xxx     I m going to disconnect ------")
      //   this.socket.disconnect();
      // };
    });
  }

  emit(eventName: string, data: any) {
    console.log('this.socket :>> ', this.socket);
     data.senderSocketId = this.socket && this.socket.id? this.socket.id: null;
    return this.socket.emit(eventName, data);
  }
  getSocket(): any {
    return this.socket;
  }

  closeSocket() {
    console.log("xxxxxx Socket service called----------------- closeSocket")
    this.socket.close();
  }
  //================================================
  putOnlineStatus() {
    // console.log("socket service modified");
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: StoreResponse) => {
        let user =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        // setTimeout(() => {
          if(user && user._id) this.socket.emit("userconnect", user._id);
        // }, 8000);
      });
  }

  OfflineStatus(){
    this.store
    .select("loginUser")
    .pipe(takeUntil(this.destroy$))
    .subscribe((res: StoreResponse) => {
      let user =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
        if(user && user._id) this.socket.emit("userdisconnect", user._id);
    });
  }
}
