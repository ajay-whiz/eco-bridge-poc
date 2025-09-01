import { isPlatformBrowser, isPlatformServer } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Inject, Injectable, makeStateKey, PLATFORM_ID, StateKey, TransferState } from "@angular/core";
import { catchError, of, tap } from "rxjs";
import { CMSPayload } from "../cmsPayload";

@Injectable({ providedIn: 'root' })
export class HttpService {
    constructor(
        private _http: HttpClient,
        private _transferState: TransferState,
        @Inject(PLATFORM_ID) private platformId: object
    ) { }

    createDynamicStateKey(key: string): StateKey<string> {
        return makeStateKey<string>(`${key}`);
    }

    sendGetRequestWithParam(requestUrl: string, params: CMSPayload) {
        let options = params;
        return this._http.get(requestUrl, { params: (<any>options) });
    }

    sendPostRequestWithParam(requestUrl: string, params: CMSPayload) {
        let options = params;
        return this._http.post(requestUrl, { params: (<any>options) });
    }
    
    sendGetRequestWithParamWithCache(requestUrl: string, params: CMSPayload) {
        let options = params;
        let dynamiValue = JSON.stringify(params);
        const dynamicKey = this.createDynamicStateKey(`${requestUrl}-${dynamiValue}`);
        if (isPlatformServer(this.platformId)) {
            // Only fetch data if we are on the server
            return this._http.get(requestUrl, { params: (<any>options) }).pipe(
                tap((data: any) => {
                    // console.info("info=========>data", data)
                    // Store the data in TransferState for later use on the client
                    this._transferState.set(dynamicKey, data);
                }),
                catchError((error) => {
                    console.error('Error fetching data', error);
                    return of(null); // Return a fallback value in case of error
                })
            );
        } else {
            // If on the client, return the cached data from TransferState
            if (this._transferState.hasKey(dynamicKey)) {
                const data = this._transferState.get(dynamicKey, null);
                return of(data);
            } else {
                // Return an observable that emits null if no data is available
                // return of(null);
                return this._http.get(requestUrl, { params: (<any>options) });
            }
        }
    }

    sendPostRequest(requestUrl: string, postData: any, responseType: any = {
        responseType: 'json' //magic
        }) {
            if (isPlatformBrowser(this.platformId)) {
                return this._http.post(requestUrl, postData, responseType)
            } else {
                const emptyBuffer = new ArrayBuffer(0); // Create an empty ArrayBuffer
                return of(emptyBuffer);
                // return of(null);
          }
      }
    

}
