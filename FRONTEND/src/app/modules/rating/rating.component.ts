import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-rating',
  templateUrl: './rating.component.html',
  styleUrls: ['./rating.component.scss'],
  standalone:false
})
export class RatingComponent implements OnInit {

  @Input() rate: any;
  @Input() readonly: any;
  @Input() max: any = 5;
  @Input() fontSize: any = `14px`;
  @Input() spacing: number = 2;
  @Input() showOnlyFilled: boolean = false;

  constructor() {
  }

  ngOnInit() {
  }

  get starStyle() {
    return {
      opacity: this.showOnlyFilled ? 0 : 1,
      visibility: this.showOnlyFilled ? 'hidden' : ''
    }
  }
}
