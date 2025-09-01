import { Component, OnInit, Inject, OnDestroy, ViewEncapsulation } from "@angular/core";
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ProUserService } from "../../../../_services/pro-user/pro-user.service";
import { Observable, of, Subject } from "rxjs";
import { switchMap } from "rxjs/operators";
import { CustomFilterService } from "../../../../modules/shared/services/custom-filter.service";
import { takeUntil } from "rxjs/operators";
import * as op from "object-path";
import * as _ from "lodash";
import { ActivatedRoute } from "@angular/router";

@Component({
  selector: "app-provider-filter",
  templateUrl: "./provider-filter.component.html",
  styleUrls: ["./provider-filter.component.scss"],
  encapsulation: ViewEncapsulation.None,
  standalone:false
})
export class ProviderFilterComponent implements OnInit, OnDestroy {
  officeType: 'virtual' | 'physical' | 'all' = sessionStorage.getItem('customFilterOfficeType') as any | "all";

  public destroy$: any = new Subject<any>();
  public categoriesList: any;
  public category: Observable<any>;

  public selectionChange: boolean = false;
  public selectedLanguage: any;
  public searchItems: any = [];
  public searchKeyword: any;
  public proCategories: any = [];
  public priceCheckbox: any;
  public customerGender: any;
  public ageType: any;
  public providerGender: any;
  public proCatcheckbox: any;
  public conditionCheckbox: any;
  public serviceCheckbox: any;
  public searchRadius: any;
  public ratingCheckbox: any;
  public isShowFilterAlertMessage: boolean = false;
  public selectedCategory: any;
  public qp: any = {
    searchLocation: "",
    searchString: "",
    rating: null,
    page_limit: 12,
    page: 1,
    searchTitle: "",
  };
  public oPath: any = op;
  // public ageTypes: any = [
  //   { name: "Infants (0 - 2)", value: 1 },
  //   { name: "Children (2 - 9)", value: 2 },
  //   { name: "Teens (10 - 19)", value: 3 },
  //   { name: "Young Adults (20 - 29)", value: 4 },
  //   { name: "Adults (30 - 39)", value: 5 },
  //   { name: "Middle age (40 - 59)", value: 6 },
  //   { name: "Early elder (60 - 80)", value: 7 },
  //   { name: "Late elder (over 80)", value: 7 },
  // ];

  public ratings: any = [
    { name: "5 stars", value: 5, text: "" },
    { name: "4 stars", value: 4, text: "and higher" },
    { name: "3 stars", value: 3, text: "and higher" },
    { name: "2 stars", value: 2, text: "and higher" },
    { name: "1 stars", value: 1, text: "any rating" },
  ];
  // public priceRange: any = [
  //   { name: "$$$$ - The best results. Price does not matter", value: "$$$$" },
  //   { name: "$$$   - Optimize price and results", value: "$$$" },
  //   { name: "$$     - Good results at economic prices", value: "$$" },
  //   { name: "$        - Cheapest services", value: "$" },
  // ];
  clickedTab: any;
  isActive: any;
  searchInput: any;
  searchDisabled: boolean = false;
  public selectedLocationValue: any;
  constructor(
    private proUserService: ProUserService,
    public dialogRef: MatDialogRef<ProviderFilterComponent>,
    public filterService: CustomFilterService,
    private activatedRoute: ActivatedRoute,
    @Inject(MAT_DIALOG_DATA) public data: ProviderFilterComponent,
  )
  {
    this.activatedRoute.data.subscribe((response: any) => {
      if (response && response.category && response.category.length) {
        this.proCategories = response.category;
        localStorage.setItem(
          "findProCategories",
          JSON.stringify(this.proCategories)
        );
      }
    });
    this.activatedRoute.queryParams
    .pipe(takeUntil(this.destroy$))
    .subscribe((params: any) => {
      this.qp.subcategory = op.get(params, "subcategory");
      this.qp.subcategory_name = op.get(params, "subcategory_name");
      //variable changed from conditionTreated_id to conditions_treated by Abid on 22/07/2022.EWO-2226
      if (op.get(params, "conditions_treated"))
        this.qp.conditions_treated = op.get(params, "conditions_treated");
      else if (op.get(params, "service_id"))
        this.qp.service = op.get(params, "service_id");
      else if (!this.qp.subcategory)
        this.qp.category = op.get(params, "category");
      this.qp.ageType = op.get(params, "ageType");
      this.qp.customerGender = op.get(params, "customerGender");
      this.qp.language = op.get(params, "language");
      this.qp.providerGender = op.get(params, "providerGender");
      this.qp.insurance = op.get(params, "insurance");
      this.qp.radius = op.get(params, "radius");
      this.qp.location = op.get(params, "zipcode");
      this.qp.price = op.get(params, "price");
      this.qp.oldSearchString = op.get(params, "oldSearchString");
      this.qp.office_type = op.get(params, "office_type", "all") || "all";
      // change servicegroup to service_group by nishant on 10/04/2022.EWO-1984
      this.qp.service_group = op.get(params, "service_group");
      this.filterService.officeType = op.get(params, "office_type") || "all";
    });

    // if (data.category) {
    //   this.getCategoryById(data.category).then(res => {
    //     // this.selectedCategory = res
    //   })
    // }
   }
  tabnames = "tops";
  tabname = "location";
  checkbox;
  checkbox2;
  public selectedLocation: any;
  public selectedInsurance: any;
  public selectedData: any;
  public languages: string;
  public selectedCommonSearch: any = "";
 

  ngOnInit() {
    this.selectedData = this.data;
    console.log(this.data, ' data')
    this.isActive = this.selectedData.customisedSearch;
    this.selectedLocation = typeof this.selectedData.location == "object" ? this.selectedData.location.city : this.selectedData.location;
    this.searchRadius = this.selectedData.radius;

    if (this.selectedData.location) {
      if (this.selectedData.location.city) {
        this.selectedData.location =
          this.selectedData.location.city
      }
    }
    this.priceCheckbox = this.selectedData.price;
    this.ratingCheckbox = this.ratings.find(
      (val) => this.selectedData && this.selectedData.rating && val.value === this.selectedData.rating.value
    );
    if (this.selectedData.category) {
      // this.getCategoryById(this.selectedData.category).then(res => {
      //   // this.selectedCategory = res
      // })
    }
    this.customerGender = this.selectedData.customerGender;
    this.providerGender = this.selectedData.providerGender;
    this.selectedInsurance = this.selectedData.insurance;
    this.ageType = this.selectedData.ageType;
    this.searchInput = this.selectedData.searchTitle
    this.selectedData.searchString =
      this.selectedData.searchString != "All Pros"
        ? this.selectedData.searchString
        : "";
    this.findCategories();
    // this.searchItems.push("Chiropractors");
    var lastVisitiedTab = JSON.parse(localStorage.getItem("lastVisitedTab"));
    if (this.isActive == true) {
      this.tabname = "location";
      localStorage.setItem("lastVisitedTab", JSON.stringify("top"));
    } else {
      if (lastVisitiedTab != undefined && lastVisitiedTab != "") {
        this.tabname = lastVisitiedTab.toString();
      }
    }
    // individual filters open in all filters by nishant on 6/09/2022
    if(this.selectedData.customisedSearch == "location"){
      this.tabchange('location')
    }else if(this.selectedData.customisedSearch == "top"){
      this.tabchange('top')
    }else if(this.selectedData.customisedSearch == "insurance"){
      this.tabchange('insurance')
    }else if(this.selectedData.customisedSearch == "ratingAndBudget"){
      this.tabchange('ratingAndBudget')
    }
  }

  tabchange(p) {
    localStorage.setItem("lastVisitedTab", JSON.stringify(p));
    this.tabname = p;
  }
  sectabchange(p) {
    this.tabnames = p;
  }

    selectCategory(cat) {
    this.selectionChange = true;
    console.log(cat, 'cattttttttttttt')
    this.selectedData.conditions_treated = cat.conditions_treated
    // category map issue resolve by nishant on 13/09/2022.EWO-1984
    this.selectedData.service = cat.service
    this.selectedData.searchString = undefined;
    console.log(this.selectedCategory == cat.text, this.selectedCategory, 'selectedCategory')
    if (this.selectedCategory == cat.text) {
      console.log('if')
      // this.selectedCategory = undefined;
      // this.selectedData.category = undefined;
      this.selectedCategory = cat.text;
      this.selectedData.category = cat.category_id || cat.param;
    } else {
      console.log('else')
        this.selectedCategory = cat.text;
        if(this.selectedCategory != null && (cat.text && cat.service == undefined) && (cat.text && cat.conditions_treated == undefined) && cat.param && cat.category_id){
          console.log('if 213')
        this.selectedCategory = cat.text;
        this.selectedData.subcategory = cat.param;
        this.selectedData.subcategory_name = cat.text;
        this.selectedData.category = cat.category_id;
        this.selectedData.searchString = undefined;
      }else{
        if(cat.category_id || cat.param){
          this.selectedData.category = cat.category_id || cat.param;
          this.selectedData.subcategory = undefined;
          this.selectedData.subcategory_name = undefined;
        }
        if (cat.isCondition == true) {
          this.selectedData.category = cat.category_id;
          this.selectedData.conditions_treated = cat.conditions_treated;
          this.selectedData.subcategory_name = cat.text;
          this.selectedData.service = undefined;
        }
        if (cat.iservice == true) {
          this.selectedData.category = cat.category_id;
          this.selectedData.service = cat.service;
          this.selectedData.subcategory_name = cat.text;
          this.selectedData.conditions_treated = undefined;
        }
        if(cat.business != null){
          this.selectedData.category = cat.business.category._id;
          this.selectedData.industryCategory = cat.industry.name;
          this.selectedData.subcategory_name = cat.text;
          this.selectedData.subcategory = cat.param;
          this.selectedData.searchString = undefined;
        }
      }
    }
    this.selectedData.searchTitle = undefined;
    // change servicegroup category map by nishant on 5/10/2022.EWO-1984.
    delete this.selectedData.service_group;
    delete this.selectedData.oldSearchString;
  }

  onOfficeTypeChange(type) {
    this.selectionChange = true;
    if (this.officeType === type) {
      this.officeType = undefined;
      this.selectedData.category = undefined;
    } else {
      this.officeType = type;
      this.selectedData.office_type = type;
    }
  }

  selectPrice(price) {
    this.selectionChange = true;
    if (this.priceCheckbox == price.value) {
      this.priceCheckbox = undefined;
      this.selectedData.price = undefined;
    } else {
      this.selectedData.price = price.value;
      this.priceCheckbox = price.value;
    }
  }
  removePriceSelection() {
    this.priceCheckbox = undefined;
    this.selectedData.price = undefined;
  }
  setSearchRadius(val) {
    this.selectionChange = true;
    if (this.searchRadius == val) {
      this.searchRadius = undefined;
      this.selectedData.radius = undefined;
    } else {
      this.searchRadius = val;
      this.selectedData.radius = val;
    }
  }
  selectRating(rating) {
    this.selectionChange = true;
    if (this.ratingCheckbox) {
      if (this.ratingCheckbox.value == rating.value) {
        this.ratingCheckbox = undefined;
        this.selectedData.rating = undefined;
      } else {
        this.ratingCheckbox = rating;
        this.selectedData.rating = rating;
      }
    } else {
      this.ratingCheckbox = rating;
      this.selectedData.rating = rating;
    }
  }

  selectLocation(val) {
    console.log(val, 'vallllll')
    this.selectionChange = true;
    this.selectedLocationValue = val;
    console.log(this.selectedLocation == val.city, this.selectedLocation == val.city && !('searchType' in val))
    if (this.selectedLocation == val.city && !('searchType' in val) || val.zip == '' ) {
      this.selectedLocation = undefined;
      this.selectedData.location = undefined;
      this.searchDisabled = true;
    } else {
      if(val?.searchButtonDisable){
        this.searchDisabled = true;
      } else {
        this.searchDisabled = false;
      }
      this.selectedLocation = val.city;
      this.selectedData.location = val.city;
      this.selectedData.zipcode = val.zip;
    }
  }
  removeSelectedLocation() {
    this.selectedLocation = undefined;
    this.searchRadius = undefined;
    this.selectedData.location = undefined;
  }
  removeRating() {
    this.ratingCheckbox = undefined;
    this.selectedData.rating = undefined;
  }
  radiosec(p) {
    this.checkbox2 = p;
  }
  removeSelectedInsurance() {
    this.selectedInsurance = undefined;
    this.selectedData.insurance = undefined;
  }
  selectInsurancePlan(val) {
    this.selectionChange = true;
    if (this.selectedInsurance) {
      if (this.selectedInsurance == val.name) {
        this.selectedInsurance = undefined;
        this.selectedData.insurance = undefined;
      } else {
        this.selectedInsurance = val.name;
        this.selectedData.insurance = val.name;
      }
    } else {
      this.selectedInsurance = val.name;
      this.selectedData.insurance = val.name;
    }
  }
  genderRadio(value) {
    const val = value.gender;
    const type = value.customer;
    this.selectionChange = true;

    if (type == "customer") {
      if (this.customerGender == val) {
        this.customerGender = undefined;
        this.selectedData.customerGender = undefined;
      } else {
        this.customerGender = val;
        this.selectedData.customerGender = val;
      }
    } else {
      if (this.providerGender == val) {
        this.providerGender = undefined;
        this.selectedData.providerGender = undefined;
      } else {
        this.providerGender = val;
        this.selectedData.providerGender = val;
      }
    }
  }

  removeGender(type) {
    if (type == "customer") {
      this.customerGender = undefined;
      this.selectedData.customerGender = undefined;
    } else {
      this.providerGender = undefined;
      this.selectedData.providerGender = undefined;
    }
  }
  ageRadio(val) {
    this.selectionChange = true;
    if (this.ageType == val.name) {
      this.ageType = undefined;
      this.selectedData.ageType = undefined;
    } else {
      this.ageType = val.name;
      this.selectedData.ageType = val.name;
    }
  }
  removeAgeType() {
    this.ageType = undefined;
    this.selectedData.ageType = undefined;
  }

  async getCategoryById(category: any) {
    try {
      const response: any = await this.proUserService.getCategories();
      if (response && response.length > 0) {
        // console.log(response);
        this.categoriesList = response;
        let catName = this.categoriesList.find((o: any) => o._id === category);
        console.log(catName, 'catName')
        if (catName) {
          this.selectedCategory = catName.name;
          return catName.name;
        } else if (this.selectedCategory) {
          let cat = this.categoriesList.find((o: any) => o.name === category);
          if (cat) {
            return cat;
          } else {
            return category;
          }
        }
        // console.log(this.categoriesList);
      }
    } catch (e) {
      console.error("ProviderFilterComponent -> getCategories", e);
    }
  }

  getCategory(category: any) {
    if (this.categoriesList != undefined) {
      let catName = this.categoriesList.find((o: any) => o._id === category);
      if (catName) {
        return catName.name;
      } else if (this.selectedCategory) {
        return category;
      }
      // return this.categoriesList.find((o: any) => o._id === category);
    }
  }

  getCategoryByName(categoryName: any) {
    return this.categoriesList.find((o: any) => o.name === categoryName);
  }

  async findCategories() {
    try {
      const response: any = await this.proUserService.getCategories();
      if (response) {
        this.categoriesList = response;
      }
    } catch (e) {
      console.error("ProviderFilterComponent -> getCategories", e);
    }
  }
  changeLanguage(val) {
    this.selectionChange = true;
    if (val == "") {
      this.selectedLanguage = val;
      // this.selectedData.language = undefined;
    }
  }
  onSelectLang(event) {
    this.selectionChange = true;
    this.selectedLanguage = event.value;
    this.languages = event.value;
    this.selectedData.language = event.value;
  }

  onSelectMb(event: any): void {
    this.selectionChange = true;
    this.selectedData.category = event;
    this.selectedData.searchString = undefined;
    this.selectedData.searchTitle = undefined;
    this.selectedCategory = event.name;
    // this.selectedCategory = undefined;
    // this.selectedCommonSearch = event.item.name;
    // if (!this.searchItems.includes(this.selectedCommonSearch)) {
    //   this.searchItems.push(event.item);
    // }
    // // this.searchItems.push(this.selectedCommonSearch);
    // this.checkbox = this.selectedCommonSearch;
    // console.log(this.selectedCommonSearch);
    // if (event && event.item) {
    //   this.linkToMediabookForm.patchValue({
    //     mediabookId: { _id: event.item._id, name: event.item.name },
    //   });
    // }
  }

  changekeyword(value) {
    this.selectionChange = true;
    if (value == "") {
      this.selectedCommonSearch = "";
      this.checkbox = "check4";
      this.selectedCategory = undefined;
      this.selectedData.category = undefined;
    }
    else {
      // this.proUserService.prosSearch(value, '').then((val : any)=>{
      //   var catList = [];
      //   val.forEach((res) => {
      //     if(res.category = "category"){
      //       res.results.forEach((val)=> {
      //         catList.push(val);
      //       })
      //       console.log(catList)

      //     }
      //   })
      this.category = new Observable((observer: any) => {
        observer.next(value);
      }).pipe(
        switchMap((query: string) => {
          if (query) {
            // using github public api to get users by name
            return this.proUserService.prosSearch(value, '');
          }
          return of([]);
        })
      );
      this.category.subscribe((val) => {
        val.forEach((item) => {
          this.categoriesList = []
          if (item.category != 'Business') {
            item.results.forEach((val) => {
              this.categoriesList.push({
                name: val.name,
                _id: val.slug
              })
            })
          }
        })
      })
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
  submit() {
    this.filterService.storeSearchedCategorize.next(true);
    if (
      this.selectedCategory == this.selectedData.category &&
      this.selectedData.category != undefined
    ) {
      console.log('if, submit')
      let category = this.categoriesList.find(
        (o: any) => o.name === this.selectedData.category
      );
      if (category) {
        this.selectedData.category = category._id
        this.selectedData.subcategory_name = undefined;
        this.selectedData.conditions_treated = undefined;
      }
    }
    else{
      console.log('else, submit')
      console.log(this.selectedData, 'selectedData')
      if(this.selectedData.subcategory){
        // this.qp.subcategory_name = this.qp.subcategory_name
        // this.qp.subcategory = this.selectedData.subcategory
        this.qp.category = this.selectedData.category;
        this.qp.subcategory_name = this.selectedData.subcategory_name;
        this.qp.subcategory = this.selectedData.subcategory;
      } 
       if(this.selectedData.conditions_treated){
        this.qp.subcategory_name = this.selectedData.subcategory_name
        this.qp.conditions_treated = this.selectedData.conditions_treated
        this.qp.category = this.selectedData.category
      }
       if(this.selectedData.service){
        this.qp.subcategory_name = this.selectedData.subcategory_name
        this.qp.service = this.selectedData.service
        this.qp.category = this.selectedData.category
      }
    }
    // console.log(this.selectedData.zipcode, 'selectedData');
    // console.log(this.filterService.location, 'filterservice location');
    let filteredData = {
      ageType: this.selectedData.ageType,
      customerGender: this.selectedData.customerGender,
      language: this.selectedData.language,
      providerGender: this.selectedData.providerGender,
      insurance: this.selectedData.insurance,
      location: this.selectedData.location || this.filterService.location.city,
      zipcode: this.selectedData.zipcode || this.filterService.location.zip, 
      radius: this.selectedData.radius,
      price: this.selectedData.price,
      rating: this.selectedData.rating,
      searchKeyword: this.selectedData.searchKeyword || this.filterService.location.zip,
      categories: this.selectedData.category,
      office_type: this.selectedData.office_type || 'all',
      subcategory: this.selectedData.subcategory,
      subcategory_name: this.selectedData.subcategory_name,
      searchString: this.selectedData.searchString,
      service: this.selectedData.service,
      conditions_treated: this.selectedData.conditions_treated
    };
    delete this.selectedData.service_name;
    // console.log('submit' , this.selectedData, this.filterService)  
    this.filterService.location.zip = filteredData.zipcode;
    this.filterService.location.city = this.selectedLocationValue && this.selectedLocationValue.city;
    this.filterService.location.state = this.selectedLocationValue && this.selectedLocationValue.st;    
    this.dialogRef.close(this.selectionChange ? filteredData : undefined);
  }

  showMoreDetails(item){
    // console.log(item, 'item')
    const filteredData = {
      radius: this.selectedData.radius,
      zipcode: item.zipcode
    }
    this.dialogRef.close(this.selectionChange ? filteredData : undefined);
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
