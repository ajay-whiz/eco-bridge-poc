import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable, Subject } from "rxjs";
import { map, tap } from "rxjs/operators";
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })

export class CustomFilterService {
    constructor(private http: HttpClient) { }

    categoryMapList: any[] = [];
    isProSpecialityValid: BehaviorSubject<boolean> = new BehaviorSubject(false);
    hideAllPhoneNumber: BehaviorSubject<boolean> = new BehaviorSubject(false);
    categorySearchChange: BehaviorSubject<{searchKey: string, catList: any[], searchCat: string}> = new BehaviorSubject({searchKey: '', catList: undefined, searchCat: undefined});
    storeSearchedCategorize: Subject<any> = new Subject();
    cityOptionList: any[];
    locationOptions: LocationFiltertOptionModal = null;


    location: any = {};

    officeType: 'virtual' | 'physical' | 'all' = "all";

    async getCityList(options: LocationFiltertOptionModal): Promise<any[]> {
        try {
            if (!options) return;

            let params = new HttpParams()
            Object.keys(options).forEach(key => {
                params = params.append(key, options[key])
            })

            let response = await this.http.get(`${environment.apiUrl}/user/locations`, { params }).toPromise();
            if (response) {
                response['data'] = response['data'].filter((v) => v.zip_status == 'valid' && v.st == 'WA');
                this.cityOptionList = response['data'].filter((v, i, a) => {
                    const item = a.find(city => city.city === v.city)
                    return a.indexOf(item) === i
                }
                );
                this.locationOptions = options
            }
            console.log(this.cityOptionList, 'cityOptionList')
            return this.cityOptionList
        }
        catch (e) {
            console.error('Error Message ==>', e)
            return [];
        }
    }

    getCityObservable(options: LocationFiltertOptionModal): Observable<any> {
        let params = new HttpParams()
        Object.keys(options).forEach(key => {
            params = params.append(key, options[key])
        })
        return this.http.get(`${environment.apiUrl}/user/locations`, { params })
        // .pipe(
        //     map(resp => {
        //         return resp['data'].filter((v, i, a) => {
        //           console.log(v, i, a)
        //             v['name'] = v.city;
        //             const item = a.find(city => city.city === v.city)
        //             return a.indexOf(item) === i
        //         }
        //         );
        //     })
        // )
    }

    getCityByName(name: string): Observable<any> {
        return this.http.get(`${environment.apiUrl}/user/locations?searchStr=${name}`)
    }

    getTrendingCategories() {
        const URL = `${environment.apiUrl}/configuration/trending-search`;
        return this.http.get(URL)
    }

    getProSpecialtySearchList(params: {searchStr: string, zip: string}): Observable<any[]> {
        const obj = {
            radius: 50,
            limit: 500,
            page: 1
        }

        return this.http.post(`${environment.apiUrl}/user/universal-search`, { ...obj, ...params })
            .pipe(
                map(({ results }: any) => {
                    let list = []
                    if (results.conditionsTreated && results.conditionsTreated.length) {
                        results.conditionsTreated.forEach((el) => {
                          list.push({
                            key: el.name,
                            _id: el.category_id,
                            category: el.category,
                            name: `${el.name} <span class="text-9e9">in ${
                              el.subcategory ? el.subcategory : el.category
                            }</span>`,
                            nameValue: `${el.name} in ${
                              el.subcategory ? el.subcategory : el.category
                            }`,
                            subcategory_name: el.subcategory || el.category,
                            subcategory_id: el.subcategory_id,
                            conditionTreated_id: el._id,
                            isconditionTreated: true,
                          });
                        });
                      }
                      if (results.services && results.services.length) {
                        results.services.forEach((el) => {
                          list.push({
                            key: el.name,
                            _id: el.category_id,
                            category: el.category,
                            name: `${el.name} <span class="text-9e9">in ${
                              el.subcategory ? el.subcategory : el.category
                            }</span>`,
                            nameValue: `${el.name} in ${
                              el.subcategory ? el.subcategory : el.category
                            }`,
                            subcategory_name: el.subcategory || el.category,
                            subcategory_id: el.subcategory_id,
                            service_id: el._id,
                            isService: true,
                          });
                        });
                      }
                      if (results.subcategories && results.subcategories.length) {
                        results.subcategories.forEach((el) => {
                          list.push({
                            key: el.name,
                            _id: el.category_id,
                            category: el.category,
                            description:el.description,
                            name: `${el.name} <span class="text-9e9">in ${
                              el.subcategory ? el.subcategory : el.category
                            }</span>`,
                            nameValue: `${el.name} in ${
                              el.subcategory ? el.subcategory : el.category
                            }`,
                            subcategory_name: el.subcategory || el.category || el.name,
                            subcategory_id: el._id
                          });
                        });
                      }
                      if (results.categories && results.categories.length) {
                        results.categories.forEach((el) => {
                          list.push({
                            key: el.name,
                            _id: el._id,
                            name: el.name,
                            category: el.name,
                            description:el.description,
                            nameValue: `${el.name} `,
                            subcategory_name: el.name,
                          });
                        });
                      }
            
                      const generalList = list.filter((cat) =>
                        cat.nameValue.includes("(general)")
                      );
                      const nonGeneralList = list.filter(
                        (cat) => !cat.nameValue.includes("(general)")
                      );
                      list = [...generalList, ...nonGeneralList];
                      return list.filter((v, i, a) => {
                        const item = a.find((cat) => cat.name === v.name);
                        return a.indexOf(item) === i;
                      });
                    })
                  );
              }

    setLocationPreference(zip, city, state) {
        this.location['city'] = city;
        this.location['zip'] = zip;
        this.location['state'] = state;
    }
}

export interface LocationFiltertOptionModal {
    searchStr: string;
    radius?: string;
    sort_by?: string;
    sort_order: string;
    page?: string;
    limit?: string;
    group_by?: string
}