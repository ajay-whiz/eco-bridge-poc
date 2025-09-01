import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-budget-filter',
  templateUrl: './budget-filter.component.html',
  styleUrls: ['../filter.style.scss', './budget-filter.component.scss'],
  standalone:false
})
export class BudgetFilterComponent implements OnInit {

  public priceRange: any = [
    { name: "$$$$ - The best results. Price does not matter", value: "$$$$" },
    { name: "$$$   - Optimize price and results", value: "$$$" },
    { name: "$$     - Good results at economic prices", value: "$$" },
    { name: "$        - Cheapest services", value: "$" },
  ];

  @Input() priceCheckbox: any;
  @Input() pageName: 'findProDetails' | 'providerFilter';
  @Output() selectPrice = new EventEmitter();

  onPriceChange(value) {
    this.selectPrice.emit(value)
  }

  constructor() { }

  ngOnInit() {
  }

}
