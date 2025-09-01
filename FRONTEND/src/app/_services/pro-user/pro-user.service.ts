import { Injectable , Inject, PLATFORM_ID } from '@angular/core';
import { Store } from "@ngrx/store";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { BehaviorSubject,Observable, Subject , throwError } from 'rxjs';
import * as _ from "lodash";
import * as op from "object-path";
import { environment } from "../../../environments/environment";
import { AppState } from "../../app.state";
import {
  GetProsAction,
  GetProUserAction,
} from "../../store/actions/pro-actioin";
import { map , catchError } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';

@Injectable(
  {
    providedIn: 'root'
  }
)
export class ProUserService {
  private isSaved$ = new Subject<boolean>();
	public save$ = this.isSaved$.asObservable(); 
  constructor(@Inject(PLATFORM_ID) private platformId: Object, private store: Store<AppState>, private http: HttpClient) { }

  getProUser(id: string, dispatchEvent: boolean = true) {
    return new Promise((resolve, reject) => {
      this.http.get(`${environment.apiUrl}/user/pro/${id}`).subscribe(
        (res: any) => {
          if (dispatchEvent) {
            if (typeof window !== "undefined") {
              localStorage.setItem("user", res);
            }
            this.store.dispatch(new GetProUserAction(res.data));
          }
          return resolve(res);
        },
        (e: any) => reject(e)
      );
    });
  }

  updateInsurance(proId: string, locationID: any, payload) {
    let url: any = `${environment.apiUrl}/user/pro/${proId}/location/${locationID}/insurance`;

    return new Promise((resolve, reject) => {
      this.http.put<any>(url, payload).subscribe(
        (res: any) => {
          resolve(res);
        },
        (e: any) => reject(e)
      );
    });
  }
  addInsurance(proId: string, locationID: any, payload) {
    return new Promise((resolve, reject) => {
      this.http
        .post(
          `${environment.apiUrl}/user/pro/${proId}/location/${locationID}/insurance`,
          payload
        )
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  updateProUser(userID: string, locationID: string, payload) {
    let url: any = `${environment.apiUrl}/user/pro/${userID}`;
    if (locationID) {
      url += `/location/${locationID}`;
    }
    return new Promise((resolve, reject) => {
      this.http.put<any>(url, payload).subscribe(
        (res: any) => {
          localStorage.removeItem("basicRegistrationForm");
          localStorage.removeItem("BusinessProfileForm");
          if (localStorage.getItem("basicForm")) {
            localStorage.setItem(
              "basicRegistrationForm",
              localStorage.getItem("basicForm")
            );
            localStorage.removeItem("basicForm");
          }
          if(payload.is_paused) {
            this.isSaved$.next(true);
          }
          resolve(res);
        },
        (e: any) => {
          this.isSaved$.next(false);          
          reject(e)
        }
      );
    });
  }

  updateProUserServices(payload: any) {
    return new Promise((resolve, reject) => {
      this.http
        .put(`${environment.apiUrl}/user/pro/services`, payload)
        .subscribe(
          (res: any) => {
            return resolve(res);
          },
          (e: any) => reject(e)
        );
    });
  }

  updateProUserConditions(payload: any) {
    return new Promise((resolve, reject) => {
      this.http
        .put(`${environment.apiUrl}/user/pro/conditions-treated`, payload)
        .subscribe(
          (res: any) => {
            return resolve(res);
          },
          (e: any) => reject(e)
        );
    });
  }

  insuranceList(stateCode: string) {
    let url = `${environment.apiUrl}/configuration/insurance/${stateCode}`;
    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  checkBusinessName(payload: any) {
    return new Promise((resolve, reject) => {
      this.http
        .post<any>(`${environment.apiUrl}/user/check-business-name`, payload)
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  sendReviewsRequests(userID: string, payload) {
    return new Promise((resolve, reject) => {
      this.http
        .post<any>(
          `${environment.apiUrl}/user/pro/${userID}/reviews-requests`,
          payload
        )
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  linkPreview(payload) {
    return new Promise((resolve, reject) => {
      this.http
        .post<any>(`${environment.apiUrl}/api/link-preview`, payload)
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  findProviders(payload: any, resetState: any = false) {
    if (payload.price) {
      payload.price_category = payload.price;
      delete payload.price;
    }

    if (payload.customerGender) {
      payload.customer_gender = [payload.customerGender];
      delete payload.customerGender;
    }

    if (payload.radius === "Anywhere") {
      delete payload.radius;
      delete payload.zipcode;
    }

    if (payload.ageType) {
      // Possible values
      // "CHILDREN", "INFANTS", "TEENS", "YOUNG_ADULTS", "ADULTS", "MIDDLE_AGE", "EARLY_ELDER", "LATE_ELDER"
      const tempText =
        payload &&
        payload.ageType &&
        payload.ageType
          .split("(")[0]
          .toString()
          .trimEnd()
          .toUpperCase()
          .split(" ")
          .join("_");
      payload.age_groups = [tempText];
      delete payload.ageType;
    }

    if (payload.providerGender) {
      payload.provider_gender = [payload.providerGender];
      delete payload.providerGender;
    }

    if (payload.language) {
      payload.languages = [payload.language];
      delete payload.language;
    }

    if (payload.conditions_treated || payload.service) {
      delete payload.subcategory;
      delete payload.subcategory_name;
      delete payload.category;
    }
    if (payload.subcategory) {
      delete payload.category;
      delete payload.subcategory_name;
    }
    // subcategory add in category map by nishant on 7/09/2022.EWO-1984
    // change servicegroup category map by nishant on 5/10/2022.EWO-1984.
    if (payload.conditions_treated || payload.service || payload.subcategory || payload.category || payload.service_group) {
      delete payload.searchString;
      delete payload.service_name;
      delete payload.category_name;
      delete payload.oldSearchString;
    }
    if (payload.subcategory) {
      delete payload.category
    }
    // Enable view all button in universal search dropdown by nishant on 31/10/2022.EWO-2774.
    if(payload.view_all){
      delete payload.view_all;
    }

    return new Promise((resolve, reject) => {
      this.http
        .post(`${environment.apiUrl}/user/find-providers`, payload)
        .subscribe(
          (res: any) => {
            if (res.data) {
              res.data[0].data = res.data[0].data.map(x => {
                if (x.mediabooks && x.mediabooks.mediabook_items) {
                  x.mediabooks.mediabook_items = x.mediabooks.mediabook_items.filter(y => y.active);
                  x.mediabooks.mediabook_items.sort(this.sortByDate);
                }
                return x;
              })
            }
            this.store.dispatch(
              new GetProsAction({
                data: op.get(res, "data.0.data", []),
                resetState,
              })
            );
            return resolve(res);
          },
          (e: any) => reject(e)
        );
    });
  }
  sortByDate(a, b) {
    if (a.seq < b.seq) {
      return -1;
    }
    if (a.seq > b.seq) {
      return 1;
    }
    return 0;
  }

  getLocations(qp: any) {
    let url = `${environment.apiUrl}/user/locations`;
    const urlParams = _.pickBy(qp, _.identity);
    const params: any = new URLSearchParams();
    for (const key in urlParams) {
      if (urlParams.hasOwnProperty(key)) {
        if (key !== "searchStr") {
          urlParams[key] = encodeURIComponent(urlParams[key]);
        }
        params.set(key, urlParams[key]);
      }
    }
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  searchProviders(payload?: any) {
    return new Observable((observer: any) => {
      this.http
        .post(`${environment.apiUrl}/user/find-providers`, payload)
        .subscribe(
          (res: any) => {
            observer.next(op.get(res, "data.0.data", []));
          },
          (e) => {
            console.log(e.error.message);
            observer.next([]);
          }
        );
    });
  }

  getCategories() {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`${environment.apiUrl}/pros/get-categories`).subscribe(
        (res: any) => {
          if (res && res.length) {
            res = res;
          }
          this.store.dispatch(new GetProUserAction(res));
          return resolve(res);
        },
        (e) => reject(e)
      );
    });
    // return new Promise((resolve, reject) => {
    //   this.http.get(`${environment.apiUrl}/get-categories`)
    //     .subscribe((res: any) => {
    //       this.store.dispatch(new GetProUserAction(res.data));
    //       return resolve(res);
    //     }, (e: any) => reject(e));
    // });
  }

  saveProSearchLog(payload: any) {
    let url = `${environment.apiUrl}/configuration/searchlog`;

    return new Promise((resolve, reject) => {
      this.http.post(url, payload).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  prosTrendingSearch() {
    let url = `${environment.apiUrl}/configuration/trendingsearch`;

    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  proCategoryMap(searchStr: string) {
    let url = `${environment.apiUrl}/user/business/categoriesbyterm/${searchStr}`;

    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  prosSearch(searchStr: string, zipcode: string) {
    let url = `${environment.apiUrl}/user/prosCategorizedSearch/${searchStr}?zip=${zipcode}`;

    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }
  getservices(id: string) {
    let url = `${environment.apiUrl}/pros/service/${id}`;

    return new Promise((resolve, reject) => {
      this.http.get(url).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  addservicedata(name: string, payload) {
    let url = `${environment.apiUrl}/pros/service`;

    return new Promise((resolve, reject) => {
      this.http.post(url, name, payload).subscribe(
        (res: any) => resolve(res && res.data),
        (e: any) => reject(e)
      );
    });
  }

  getCategoryList(searchString: string) {
    let url = `${environment.apiUrl}/search/category-map?searchStr=${searchString}`;

    return new Promise((resolve, reject) => {
      this.http
        .get(url)
        .pipe(map((res: any) => res.data.filter((cat) => cat.total_providers)))
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }
  // change servicegroup to service_group by nishant on 10/04/2022.EWO-1984
  getServiceCategoryMap(service_group: string) {
    let url = `${environment.apiUrl}/search/category-map?service_group=${service_group}`;

    return new Promise((resolve, reject) => {
      this.http
        .get(url)
        .pipe(map((res: any) => res.data.filter((cat) => cat.total_providers)))
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  googleAPICheck(url: string) {
    const apiUrl = `${environment.safeBrowsingApiUrl}`;
    const apiKey = `${environment.safeBrowsingApiKey}` ;
    const headers = new HttpHeaders().set('Content-Type', 'application/json');

    const params = new HttpParams().set('key', apiKey);

    const body = {
      client: {
        clientId:
          '438219167812-2b3d30q5habif4crcvumsa550396vs6e.apps.googleusercontent.com',
        clientVersion: '1.5.2',
      },
      threatInfo: {
        threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'THREAT_TYPE_UNSPECIFIED', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url }],
      },
    };
    // return this.http.post(apiUrl, body, { headers, params });
    return new Promise((resolve, reject) => {
      this.http
        .post(apiUrl, body, {headers, params })
        .subscribe(
          (res: any) => resolve(res),
          (e: any) => reject(e)
        );
    });
  }

  // async virustotalAPICheck(url: string): Promise<any> {
  //   const apiUrl = `${environment.safeBrowsingApiUrl}`;
  //   const apiKey = `${environment.safeBrowsingApiKey}` ;
  //   const encodedUrl = btoa(url).replace(/=/g, '');
  //   const headers = new HttpHeaders({
  //     'x-apikey': apiKey
  //   });

  //   try {
  //     const response = await this.http.get<any>(`${apiUrl}${encodedUrl}`, { headers }).toPromise();
  //     return response;
  //   } catch (error) {
  //     if (error instanceof HttpErrorResponse && error.status === 0) {
  //       throw {
  //         message: 'CORS error occurred. Please check your server configuration.',
  //         error
  //       };
  //     }
  //     throw error;
  //   }
  // }

}
