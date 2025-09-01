import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http/http.service';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CmsService {
  constructor(private _httpService: HttpService,private _http: HttpClient) { }

  getCMSPageData(endpoint: string, req?: any): Observable<any> {
    const url = `http://localhost:1337/api/${endpoint}`;
    return this._http.get(url, { params: req });
  }


}
