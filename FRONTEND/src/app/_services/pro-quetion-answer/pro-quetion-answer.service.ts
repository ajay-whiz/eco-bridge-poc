import { GetQuestionAnswerListAction } from "./../../store/actions/pro-qa-action";
import { AppState } from "./../../app.state";
import { environment } from "./../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable , Inject, PLATFORM_ID } from '@angular/core';
import { Store } from "@ngrx/store";
import * as _ from 'lodash';
import { isPlatformBrowser } from '@angular/common';

@Injectable()
export class ProQuetionAnswerService {
  constructor(@Inject(PLATFORM_ID) private platformId: Object, private http: HttpClient, private store: Store<AppState>) {}

  getQAList(businessID: any, locationID: any, qp?, resetState: boolean = false) {
    let url = `${environment.apiUrl}/user/business/${businessID}/location/${locationID}/questions`;
    const urlParams = _.pickBy(qp, _.identity);
    const params: any = new URLSearchParams();
    for (const key in urlParams) {
      if (urlParams.hasOwnProperty(key)) {
        urlParams[key] = encodeURIComponent(urlParams[key]);
        params.set(key, urlParams[key]);
      }
    }
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => {
          console.log(res, "res");
          if(res.status = "success") {
            this.store.dispatch(
              new GetQuestionAnswerListAction({ data: res.data, resetState })
            );
          }
          return resolve(res);
        },
        (e: any) => reject(e)
      );
    });
  }

  addNewQuetion(payload: any) {
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/user/questions`, payload).subscribe(
        (res: any) => resolve(res),
        (e: any) => reject(e)
      );
    });
  }

  answerTheQuestion(questionId: string, payload: any){
    return new Promise((resolve, reject) => {
      this.http.put(`${environment.apiUrl}/user/questions/${questionId}`, payload).subscribe({
        next: (res: any) => resolve(res),
        error: (e: any) => reject(e)
      })
    })
  }

  editAnswer(questionId: string, payload: any){
    return new Promise((resolve, reject) => {
      this.http
        .put(`${environment.apiUrl}/user/questions/${questionId}`, payload)
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }
}
