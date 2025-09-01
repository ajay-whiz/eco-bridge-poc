import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-rating-filter',
  templateUrl: './rating-filter.component.html',
  styleUrls: ['../filter.style.scss', './rating-filter.component.scss'],
  standalone:false
})
export class RatingFilterComponent implements OnInit {

  @Input() ratings;
  @Input() ratingCheckbox: any;
  @Input() pageName: 'findProDetails' | 'providerFilter';
  @Output() selectRating = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  onChange(event) {
    this.selectRating.emit(event)
  }
}
