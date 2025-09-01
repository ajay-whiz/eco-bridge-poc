import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { HttpClient } from "@angular/common/http";
import { DomSanitizer } from "@angular/platform-browser";

import { environment } from "../../../environments/environment";
import { AppState } from "../../app.state";
import {
  GetExploreFeaturesAction,
  GetHomeContentAction,
  GetProAllDataAction,
  GetServiceAllDataAction,
} from "../../store/actions/configuration-actioin";
import { BehaviorSubject , throwError } from 'rxjs';

@Injectable({providedIn: 'root'})
export class ConfigurationService {
  public conversationSettings: BehaviorSubject<any> = new BehaviorSubject(null);
  public siteMaintenance$: BehaviorSubject<any> = new BehaviorSubject(null);
  public isMaintenanceMode$ = this.siteMaintenance$.asObservable();
  constructor(
    private store: Store<AppState>,
    private http: HttpClient,
    private sanitizer: DomSanitizer
  ) {}

  getExploreFeatures() {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.apiUrl}/configuration/explore_features`)
        .subscribe(
          (res: any) => {
            if (res.data && res.data.tabs && res.data.tabs.length) {
              res.data.tabs = res.data.tabs.map((o: any) => {
                o.content = this.sanitizer.bypassSecurityTrustHtml(o.content);
                return o;
              });
            }
            this.store.dispatch(new GetExploreFeaturesAction(res.data));
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }

  getUserZipcode(city: string, state: string) {
    return new Promise((resolve, reject) => {
      this.http
        .get(
          `${environment.apiUrl}/configuration/zipcode?city=${city}&state=${state}`
        )
        .subscribe(
          (res: any) => {
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }
  getUserCity(zipcode: string) {
    return new Promise((resolve, reject) => {
      this.http
        .get(
          `${environment.apiUrl}/configuration/zipcode?zip=${zipcode}`
        )
        .subscribe(
          (res: any) => {
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }
  getHomeContent() {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.apiUrl}/configuration/home_content`)
        .subscribe(
          (res: any) => {
            this.store.dispatch(new GetHomeContentAction(res.data));
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }

  getProAllData() {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.apiUrl}/configuration/get-all-data`)
        .subscribe(
          (res: any) => {
            this.store.dispatch(new GetProAllDataAction(res.data));
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }
  getProAllServices() {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.apiUrl}/configuration/get-service-groups`)
        .subscribe(
          (res: any) => {
            this.store.dispatch(new GetServiceAllDataAction(res.data));
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }

  getProCategories() {
    return this.http.get(`${environment.apiUrl}/configuration/industries/categories`);
  }

  getPricePlans() {
    return new Promise((resolve, reject) => {
      this.http.get(`${environment.apiUrl}/configuration/plans`).subscribe(
        (res) => resolve(res),
        (e) => reject(e)
      );
    });
  }

  // pros/get-categories

  loadDictionary() {
    return new Promise((resolve, reject) => {
        this.http
          .get(`${environment.apiUrl}/search/ewo/dictionary`)
          .subscribe(
            (res: any) => {
              if (res.data) {
                let disctionaryStrings = res.data.join("\n");
                resolve(disctionaryStrings);
              }
            },
            (e) => reject(e)
          );
    });
  }

  getMarketingPageArticle() {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.WP_LINK}wp-json/wl/v1/marketing_pages`)
        .subscribe(
          (res) => resolve(res),
          (e) => reject(e)
        );
    });
  }

  getProResourcePageArticle() {
    return new Promise((resolve, reject) => {
      this.http
        .get(`${environment.WP_LINK}wp-json/wl/v1/pro_resources`)
        .subscribe(
          (res) => resolve(res),
          (e) => reject(e)
        );
    });
  }

  updateMessagingSettings(payload?: any) {
    return new Promise((resolve, reject) => {
      this.http
        .put<any>(`${environment.apiUrl}/user-preference/preference`, payload)
        .subscribe(
          (res: any) => {
            return resolve(res);
          },
          (e) => reject(e)
        );
    });
  }
  /**
   * get conversation setting
   * @param id 
   * @returns 
   */
  getConversationSettings(id:number){
    return new Promise((resolve, reject) => {
      this.http.get(`${environment.apiUrl}/api/conversation/getsettings/${id}`).subscribe(
        (res) => resolve(res),
        (e) => reject(e)
      );
    });
  }
  /**
   * save conversation setting
   * @param id 
   * @param data 
   * @returns 
   */
  updateConversationSettings(id:number,data:any){
    return new Promise((resolve, reject) => {
      this.http.post(`${environment.apiUrl}/api/conversation/savesettings/${id}`, data).subscribe(
        (res) => resolve(res),
        (e) => reject(e)
      );
    });
  }
}
