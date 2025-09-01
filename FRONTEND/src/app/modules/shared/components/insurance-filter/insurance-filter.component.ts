import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-insurance-filter',
  templateUrl: './insurance-filter.component.html',
  styleUrls: ['../filter.style.scss', './insurance-filter.component.scss'],
  standalone:false
})
export class InsuranceFilterComponent implements OnInit {

  @Input() searchKeyword:any;
  @Input() categoriesList:any;
  @Input() selectedInsurance:any;

  @Output() selectInsurancePlan = new EventEmitter();

  public insuranceList: any = [
    { name: "Blue Cross Blue Shield", value: 1 },
    { name: "Premera", value: 2 },
    { name: "Shoreline", value: 3 },
    { name: "Trimerica", value: 4 },
    { name: "Kaiser Permanante", value: 5 },
    { name: "Kirkland", value: 6 },
    { name: "Apple services", value: 7 },
  ];
  
  constructor() { }

  ngOnInit() {
  }

}
