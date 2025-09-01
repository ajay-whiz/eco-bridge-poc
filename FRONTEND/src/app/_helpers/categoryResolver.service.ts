import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { ConfigurationService } from '../_services/configuration/configuration.service';
import { NgxSpinnerService } from 'ngx-spinner';
 
@Injectable({
  providedIn: 'root'
})
export class CategoryResolverService implements Resolve<any> {
  constructor(private configurationService: ConfigurationService, private spinner: NgxSpinnerService) {}
  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    console.log('called cons')
    // this.spinner.show();
    return this.configurationService.getProCategories().pipe(
        map((res: any) => {
          // this.spinner.hide();
          return res && res.length ? res.filter((o) => o.name) : []}),
        catchError(error => {
            this.spinner.hide();
            return of('No data');
        })
    )
  }
}