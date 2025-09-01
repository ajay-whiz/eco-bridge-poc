import {
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  PLATFORM_ID,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { UntypedFormGroup } from "@angular/forms";
import { CustomFilterService } from "../../services/custom-filter.service";
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, Subject } from "rxjs";
import { ActivatedRoute } from "@angular/router";
import { takeUntil, tap, map } from "rxjs/operators";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
@Component({
  selector: "app-pro-specialty-filter",
  templateUrl: "./pro-specialty-filter.component.html",
  styleUrls: ["../filter.style.scss", "./pro-specialty-filter.component.scss"],
  standalone:false
})
export class ProSpecialtyFilterComponent implements OnInit, OnDestroy {
  @ViewChild("categoryListBox") private categoryBox: ElementRef;

  specialityForm: UntypedFormGroup;

  listLabel: string = "Trending searches";

  @Input() tabname: any;
  @Input() tabnames: any;
  // @Input() searchProCategoryKeyword: any;
  searchProCategoryKeyword: any;
  searchSelectedCategory: string;
  searchSubCategory: any;
  selectedIndex: any;
  // @Input() officeType: 'virtual' | 'physical' | 'all' = "all";
  @Input() selectedCommonSearch: any;
  @Input() selectedCategory: any;
  @Input() pageName: "findProDetails" | "providerFilter";

  @Output() onTypeChange = new EventEmitter();
  @Output() selectCategory = new EventEmitter();
  private destroy$: Subject<void> = new Subject();

  tempCategoryList: any[];

  private currentZip;

  public proCategoriesList: any[] = [];
  public searchstring : any;
  public trendingSearchList: any[];
  public selectedSubCategory:any;
  public searchingSuggestion$: Observable<any[]> = of([]);
  public categoryIdByParams: any;
  public isSubCategory: boolean = false;
  public previousSelectedCategory: any;
  
  private data: any;
  public categoryDescription: string = ''; // Add a property to store the description
  constructor(
    private filterSevice: CustomFilterService,
    private readonly route: ActivatedRoute,
    @Inject(MAT_DIALOG_DATA) data: any,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    console.log(data, 'data')
    this.data = data;
    if(data && data.category){
      this.categoryIdByParams = data.category;
    }
    if(data && data.searchTitle){
      this.searchstring = data.searchTitle;
      this.searchProCategoryKeyword = data.searchTitle;
    }
  }

  async ngOnInit() {
    let selectSubCategory = '';
    if (isPlatformBrowser(this.platformId)) {
      const parameters = new URLSearchParams(window.location.search);
      selectSubCategory = parameters.get('subcategory_name') || '';
      console.log(!!selectSubCategory, 'selectSubCategory')
      if(!!selectSubCategory) {
        this.isSubCategory = true;
        this.categoryIdByParams = parameters.get('subcategory');
        console.log(this.categoryIdByParams);
      }
    }

    this.filterSevice.storeSearchedCategorize.subscribe((res: any) => {
      console.log(res, 'called')
      console.log(this.searchProCategoryKeyword, 'this.searchProCategoryKeyword')
      console.log(this.previousSelectedCategory, 'previousSelectedCategory')
      if(this.searchProCategoryKeyword){
        const storeData = {
          searchKey: this.previousSelectedCategory.text,
          proCategoriesList: this.proCategoriesList
        }
        localStorage.setItem('universalSearchValue', JSON.stringify(storeData));
      } else {
        localStorage.setItem('universalSearchValue', JSON.stringify({}));
      }
    });

    this.selectedSubCategory = selectSubCategory || '';

    this.currentZip =
      this.route.snapshot.queryParams["zipcode"] ||
      this.route.snapshot.queryParams["zip"];
    this.filterSevice.officeType =
      (sessionStorage.getItem("customFilterOfficeType") as any) || "all";

    const searchResultsObj = JSON.parse(localStorage.getItem('universalSearchValue'));
    console.log(searchResultsObj, 'searchResultsObj')
    if(searchResultsObj == null || searchResultsObj.length == 0, '139')
    console.log(searchResultsObj == null, searchResultsObj.length == 0, 'searchResultsList');
    if(searchResultsObj == null || searchResultsObj.length == 0){
      // this.filterSevice.categorySearchChange.next({
      //   searchKey: '', catList: undefined, searchCat: undefined
      // });
    } else {
      if(Object.keys(searchResultsObj).length == 0){
        this.getDefaultUniversalSearchList();
      } else { 
        this.getDefaultUniversalSearchList();
        this.filterSevice.categorySearchChange.next({
          searchKey: searchResultsObj.searchKey , catList: searchResultsObj.proCategoriesList, searchCat: undefined
        });

         const selectedCategory = searchResultsObj.proCategoriesList.find(
           (category) => category.text === searchResultsObj.searchKey
         );
         this.categoryDescription = selectedCategory?.description || 'Description not available.';
      }
    }
 
    this.filterSevice.categorySearchChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        console.log(res, 'called categorySearchChange')
        if (res.catList) {
          if (res.searchKey) {
            this.listLabel = "Search results";
            this.searchProCategoryKeyword = res.searchKey;
            this.proCategoriesList = res.catList;
          } else {
            this.listLabel = "Trending searches";
            this.searchProCategoryKeyword = "";
            this.proCategoriesList = res.catList;
          }
        } else {
          // this.getTrendingSearchList();
        }
        if (res.searchCat) {
          this.searchSelectedCategory = res.searchCat;
        }
      });
  }

  get currentOfficeType() {
    return this.filterSevice.officeType;
  }

  async getDefaultUniversalSearchList(){
    this.currentZip = this.route.snapshot.queryParams["zipcode"] || this.route.snapshot.queryParams["zip"];
    await this.filterSevice.getProSpecialtySearchList({searchStr: this.searchProCategoryKeyword, zip: this.currentZip}).subscribe(async (res: any) => {
      if(res.length > 0){
        let catList = [];
        catList = res; 
        let index;
        if(this.isSubCategory){
          index = catList.findIndex((item: any) => item._id == this.data.category && !item.subcategory_id);
        } else {
          index = catList.findIndex((item: any) => (item._id == this.categoryIdByParams && !item.subcategory_id));
        }

        if(index > -1){
          this.selectedCategory = catList[index].text;
          this.categoryDescription = catList[index].description || 'Description not available.'; // Set initial description
          await this.onSelectSearchOption({
            header: false,
            item: catList[index],
            value: catList[index].name 
          })
        } else {
          this.selectedCategory = catList[0].text;
          this.categoryDescription = catList[0].description || 'Description not available.'; // Set initial description
          await this.onSelectSearchOption({
            header: false,
            item: catList[0],
            value: catList[0].name 
          })
        }
      }
    })
  }

  async getTrendingSearchList() {
    await this.filterSevice
      .getTrendingCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        const services = res["data"].find((el) => el.category === "services");
        const category = res["data"].find((el) => el.category === "category");
        const subcategory = res["data"].find((el) => el.category === "subcategory");

        if (services && services.searches && services.searches.length) {
          this.proCategoriesList = [...services.searches].filter(
            (el) => el.param && el.count
          );
        }
        if (subcategory && subcategory.searches && subcategory.searches.length) {
          this.proCategoriesList = [...subcategory.searches].filter(
            (el) => el.param && el.count
          );
        }
        if (category && category.searches && category.searches.length) {
          const categoryList: any[] = [...category.searches].filter(
            (el) => el.param && el.count
          );
          this.proCategoriesList = categoryList.concat(this.proCategoriesList).map(item => ({
            ...item,
            description: item.description || 'Description not available.' // Add description field
          }));
        }
        this.listLabel = "Trending searches";
        this.trendingSearchList = this.proCategoriesList;
        // this.selectedCategory = this.proCategoriesList[0].text;
        this.selectedSubCategory = '';
        this.proCategoriesList = JSON.parse(JSON.stringify(this.proCategoriesList));
        localStorage.setItem('trandingSearch', JSON.stringify(this.proCategoriesList));
        const index = this.proCategoriesList.findIndex((item: any) => item.param == this.categoryIdByParams);
        if(index > -1){
          this.selectedCategory = this.proCategoriesList[index].text;
          this.onSelectCategory({...this.proCategoriesList[index]})
        } else {
          this.selectedCategory = this.proCategoriesList[0].text;
          this.onSelectCategory(this.proCategoriesList[0])
        }
        console.log(205)
        this.filterSevice.categorySearchChange.next({
          searchKey: "",
          catList: this.proCategoriesList,
          searchCat: "",
        });
      });
  }
  
  public noResultFound: boolean = false; 

  startSearchingcategory(str: string) {
    if (str) {
      this.searchingSuggestion$ = this.filterSevice
        .getProSpecialtySearchList({ searchStr: str, zip: this.currentZip })
        .pipe(tap((res: any) => (this.tempCategoryList = res)));
        this.searchstring = str
        this.searchingSuggestion$ = this.searchingSuggestion$.pipe(map((res: any) => {
        if (res.length < 1) {
          // this.filterSevice.isProSpecialityValid.next(false)
          this.noResultFound = true;
          return ["<p>No results found.</p> <p>Try a different search term.</p>"]
        }
        else{
          // this.filterSevice.isProSpecialityValid.next(true)
          this.noResultFound = false;
          return res;
        }
      }))
      // this.listLabel = "Search results";
    } else {
        this.searchingSuggestion$ = of([]);
      console.log(this.trendingSearchList?.length, 'this.trendingSearchList.length');
      if (this.trendingSearchList) {
        console.log(238)
        this.filterSevice.categorySearchChange.next({
          searchKey: "",
          catList: this.trendingSearchList,
          searchCat: "",
        });

        const index = this.trendingSearchList.findIndex((item: any) => item.param == this.categoryIdByParams);
        if(index > -1){
          this.selectedCategory = this.trendingSearchList[index].text;
          this.onSelectCategory({...this.trendingSearchList[index]})
        } else {
          this.selectedCategory = this.trendingSearchList[0].text;
          this.onSelectCategory(this.trendingSearchList[0])
        }

        this.searchSelectedCategory = undefined;
      } else {
        this.getTrendingSearchList();
      }
      // this.listLabel = "Trending searches";

      // this.selectedCategory = this.trendingSearchList[0].text;
      // this.onSelectCategory(this.trendingSearchList[0])
    }
  }

  async onSelectSearchOption(event) {
    console.log(event, 'event 281')
    let catList:any =[];
    if (event && event.item && event.item.key) {
      this.searchSelectedCategory = event.item.category;
      this.searchProCategoryKeyword = event.item.nameValue;
      this.searchSubCategory = event.item.subcategory_name
        ? event.item.subcategory_name
        : event.item.category;
      if(event.item.subcategory_id && !(!!event.item.isconditionTreated || !!event.item.isService)){
        this.searchSubCategory = event.item.key;
      } else if(event.item.subcategory_name) {
        this.selectedCategory = event.item.subcategory_name;
      } else {
        this.selectedCategory = event.item.category
      }
      let uppersubCatData = [];
      let resp = await this.filterSevice
        .getProSpecialtySearchList({
          searchStr: this.searchstring || this.searchProCategoryKeyword,
          zip: this.currentZip,
        })
        .toPromise();
        let catIDS = [];
        console.log(resp, 'resp 304')
      if(!(!!event.item.isconditionTreated || !!event.item.isService)){
        for(const dt of resp){
          if(catIDS.includes(dt._id) === false){
            catIDS.push(dt._id);
          }
        }
        const recursiveCat = function(catId:any,count){
          for (let index = 0; index < resp.length; index++) {

            if(resp[index]._id === catId){
              uppersubCatData.push({
                ...resp[index],
                isCategory:false
              });
            }
            if(resp.length === index+1){
              uppersubCatData.push({
                ...resp[index],
                isCategory:true
              })
            }
            
          }
          if(count < catIDS.length){
            count += 1
            recursiveCat(catIDS[count],count)
          }else{
            console.log(uppersubCatData);
            
          }
        }
        recursiveCat(catIDS[0],1);
      }
      resp = resp && resp.length ? resp : this.tempCategoryList;
    
      const list = (!(!!event.item.isconditionTreated || !!event.item.isService) ? uppersubCatData : resp)
        .map((cat) => ({
          text: cat.subcategory_name,
          description: cat.description,
          param: cat.subcategory_id,
          service: cat.service_id,
          conditions_treated: cat.conditionTreated_id,
          isCondition: cat.isconditionTreated,
          iservice: cat.isService,
          category_id: cat._id
        }))
        .filter((v, i, a) => {
          const item = a.find((el) => el.text === v.text);
          return a.indexOf(item) === i;
        });
        console.log(list, 'list')
        catList = this.changeOrderOfCategories(list);

        if(!(!!event.item.isconditionTreated || !!event.item.isService)){
        const alreadyInList = catList.findIndex((item) => item.text == event.item.key);
        if(event.item.subcategory_id && alreadyInList == -1){
          catList.unshift({
            text: event.item.key,
            description: event.item.description,
            param: event.item.subcategory_id,
            service: event.item.service_id,
            conditions_treated: event.item.conditionTreated_id,
            isCondition: event.item.isconditionTreated,
            iservice: event.item.isService,
            category_id: event.item._id
          })
        }
      }

      console.log(catList, 'catList catList')
      console.log(this.searchSelectedCategory, 'searchSelectedCategory')
      console.log(352)
       this.filterSevice.categorySearchChange.next({
        searchKey: this.searchProCategoryKeyword,
        catList: catList,
        searchCat: this.searchSelectedCategory,
      });
      this.listLabel = "Search results";
      this.categoryDescription = event.item.description || 'Description not available.'; // Set the description
      console.log('Description updated:', this.categoryDescription); // Debugging log
    } else {
      console.log(360)
      this.filterSevice.categorySearchChange.next({
        searchKey: "",
        catList: this.trendingSearchList,
        searchCat: "",
      });
      catList = this.trendingSearchList
      this.listLabel = "Trending searches";
      this.categoryDescription = ''; // Reset description if no category or subcategory is selected
      console.log('Description reset'); // Debugging log
    }
    if(catList && catList.length  > 0){
      console.log(catList, 'catListcatList 401')
      this.selectedCategory = catList[0].text ; 
      this.onSelectCategory(catList[0])
    }
  }

  changeOfficeType(str: "virtual" | "physical" | "all") {
    this.onTypeChange.emit(str);
    this.filterSevice.officeType = str;
    sessionStorage.setItem("customFilterOfficeType", str);
  }

  changeOrderOfCategories(catList) {
    const generalList = catList.filter((cat) => cat.text.includes("(general)"));
    const nonGeneralList = catList.filter(
      (cat) => !cat.text.includes("(general)")
    );
    catList = [...generalList, ...nonGeneralList];
    this.selectedIndex = catList.findIndex(
      (cat) => cat.text === this.searchSubCategory
    );

    if (this.selectedIndex !== -1) {
      const selectedCat = catList[this.selectedIndex];
      catList.splice(this.selectedIndex, 1);
      catList.unshift(selectedCat);
    }
    return catList;
  }

  onSelectCategory(category) {
    console.log(category, 'categorycategory')
    this.selectedSubCategory = '';
    if(!this.searchstring){
      if(category.isCondition){
        category.isCondition = undefined
        category.conditions_treated = undefined
      }
      if(category.iservice){
        category.iservice = undefined
        category.service = undefined
      }
    }
    this.previousSelectedCategory = category;
    this.selectCategory.emit(category);
    this.searchSelectedCategory = undefined;
    
    this.categoryDescription=category.description || 'Description not available.'; // Set the description
    this.filterSevice.categorySearchChange.next({
      searchKey:  this.searchProCategoryKeyword,
      catList: this.proCategoriesList,
      searchCat: undefined,
    });
    //this.categoryDescription = category.description || 'Description not available.'; // Set the description
    console.log('Description updated:', this.categoryDescription); // Debugging log
  }

  // scrollToBottom() {
  //   const el: HTMLDivElement = this.categoryBox.nativeElement;
  //   el.scrollTo({ top: el.scrollTop + 50, behavior: "smooth" });
  // }
  // scrollToTop() {
  //   const el: HTMLDivElement = this.categoryBox.nativeElement;
  //   el.scrollTo({ top: el.scrollTop - 50, behavior: "smooth" });
  // }

  ngOnDestroy(): void {
    console.log('called');
    this.proCategoriesList = [];
    this.searchProCategoryKeyword = '';
    this.destroy$.next();
    this.destroy$.complete();
  }
}
