import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Store} from '@ngrx/store';
import { BehaviorSubject, Observable, Subject, concat , throwError } from 'rxjs';

import {AppState} from '../../app.state';
import {environment} from '../../../environments/environment';
import {GetBusinessTypesAction} from '../../store/actions/pro-actioin';
import { isPlatformBrowser } from '@angular/common';

@Injectable()
export class BusinessService {

  private categoryLength$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  public getCategoryLength$ = this.categoryLength$.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private store: Store<AppState>,
              private http: HttpClient) {
  }

  searchBusinessName(searchStr?: string) {
    return new Observable((observer: any) => {
      this.http.get<any>(`${environment.apiUrl}/user/business/name/${searchStr}`)
        .subscribe((res: any) => {
          observer.next(res && res.data || []);
        }, (e) => {
          console.log(e.error.message);
          observer.next([]);
        });
    });
  }

  // searchBusinessCategory(searchStr?: string) {
  //   return new Observable((observer: any) => {
  //     this.http.get<any>(`${environment.apiUrl}/user/business/category/${searchStr}`)
  //       .subscribe((res: any) => {
  //         const data = res.data.flatMap(cat => [
  //           { name: cat.name, _id: cat._id },
  //           ...cat.subcategories.map(subCat => ({ name: subCat.name, _id: subCat._id }))
  //         ]);
  //         this.categoryLength$.next(data.length || 0);
  //         observer.next(data || []);
  //       }, (e) => {
  //         console.log(e.error.message);
  //         this.categoryLength$.next(0)
  //         observer.next([]);
  //       });
  //   });
  // }
  searchBusinessCategory(searchStr?: string) {
    return new Observable((observer: any) => {
      this.http.get<any>(`${environment.apiUrl}/user/business/catsubcat/${searchStr}`)
        .subscribe((res: any) => {
          const respons = res.results;
          const data = respons.categories.concat(respons.subcategories);
          this.categoryLength$.next(data.length || 0);
          observer.next(data || []);
        }, (e) => {
          console.log(e.error.message);
          this.categoryLength$.next(0)
          observer.next([]);
        });
    });
  }

  matchCategory(searchStr:string){
    return this.http.get<any>(`${environment.apiUrl}/user/business/catsubcat/${searchStr}/global`)
  }

  searchBusinessCategoryList(searchStr?: string) {
    return new Promise((resolve, reject) => {
      this.http.get(`${environment.apiUrl}/user/business/category/${searchStr}`)
        .subscribe((res: any) => {
          return resolve(res);
        }, (e: any) => reject(e));
    });
  }

  getBusinessTypes() {
    return new Promise((resolve, reject) => {
      this.http.get(`${environment.apiUrl}/user/business/types`)
        .subscribe((res: any) => {
          this.store.dispatch(new GetBusinessTypesAction(res.data));
          return resolve(res);
        }, (e: any) => reject(e));
    });
  }

  addTestimonials(businessID: any, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/user/business/${businessID}/testimonial`, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }

  updateTestimonials(businessID: any, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/user/business/${businessID}/testimonial/${payload._id}`, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }

  /* For deleteing testimonial from DB */
  deleteTestimonial(bid: String, tstmnlId: String){

    return this.http.delete(`${environment.apiUrl}/user/business/${bid}/testimonial/${tstmnlId}`);
  }

  addRecognitions(businessID: any, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/user/business/${businessID}/recognition`, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }

  updateRecognitions(businessID: any, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/user/business/${businessID}/recognition/${payload._id}`, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }

  deleteRecognitions(businessID: any, id: any) {
    return this.http.delete(`${environment.apiUrl}/user/business/${businessID}/recognition/${id}`);
  }
  addNewBusinessLocation(businessID: any, payload: any) {
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/user/business/${businessID}/location`, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }

  UpdateBusiness(businessID: any, payload: any) {
    // Basic Registration
    return new Promise((resolve, reject) => {
      this.http.patch(`${environment.apiUrl}/user/business/${businessID}/update`, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }

  updateProUserPlan(businessID: string, payload: any) {
    const url: any = `${environment.apiUrl}/user/business/${businessID}/plan`;
    return new Promise((resolve, reject) => {
      this.http.put<any>(url, payload)
        .subscribe((res: any) => resolve(res), (e: any) => reject(e));
    });
  }
}
