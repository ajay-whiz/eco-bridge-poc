import {Injectable} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {environment} from './../../../environments/environment';
import {ZipcodeComponent} from './change-zipcode.component';
 import { HttpClient } from "@angular/common/http";
import { BehaviorSubject } from 'rxjs';
@Injectable({ providedIn: "root" })
export class ZipcodeDialogService {
  // private zipcodeDialogRef: MatDialogRef<ZipcodeComponent>;
  public location = {
    city: null,
    state: null,
    zip: null,
    remember: null,
  };
  public sessionUserLocation = new BehaviorSubject<any>(this.location || null);
  public currentUserData = new BehaviorSubject<any>({});

  constructor(public dialog: MatDialog, public http: HttpClient) {}

  // public async confirm(title: any, message: any) {
  //   return new Promise((resolve, reject) => {
  //     if (!document.getElementsByClassName("delete-dialog").length) {
  //       this.zipcodeDialogRef = this.dialog.open(ZipcodeComponent, {
  //         disableClose: true,
  //         height: "",
  //         width: "531px",
  //         panelClass: "confirm-dialog",
  //         data: { title, message },
  //       });

  //       this.zipcodeDialogRef.afterClosed().subscribe(
  //         (res) => {
  //           if (res) {
  //             return resolve(res);
  //           } else {
  //             return reject({ status: "error" });
  //           }
  //         },
  //         (e) => reject(e)
  //       );
  //     }
  //   });
  // }

  getUserCity(zipcode: string) {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.apiUrl}/configuration/zipcode?zip=${zipcode}`)
        .subscribe(
          (res: any) => {
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }


  getRemembarMe(){
    return new Promise((resolve,reject) => {
      this.http
        .get(`${environment.apiUrl}/user-preference/location`)
        .subscribe(
          (res: any) => {
            if(res && res.location){
              this.sessionUserLocation.next(res.location);
              return resolve(res);
            }
          },
          (e) => reject(e)
        );
    })
  }

  setRemembarMe(data:any){
    return new Promise((resolve,reject) => {
      this.http
        .post(`${environment.apiUrl}/user-preference/location`,data)
        .subscribe(
          (res: any) => {
            if(res){
              this.sessionUserLocation.next(data.location);
              return resolve(res);
            }
          },
          (e) => reject(e)
        );
    })
  }

  removeRemembarMe(){
    return new Promise((resolve,reject) => {
      this.http
        .delete(`${environment.apiUrl}/user-preference/location`)
        .subscribe(
          (res: any) => {
            if(res){
              return resolve(res);
            }
          },
          (e) => reject(e)
        );
    })
  }
  // postzipcode(data) {
  //   const params = {'id': data.id,'zipcode':data.zipcode, };

  //   this.http.post<any>(`${environment.apiUrl}/Api`, params).subscribe((resp) => {

  //   });
  // }
}
