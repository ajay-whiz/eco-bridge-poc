import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-client-preferences-filter',
  templateUrl: './client-preferences-filter.component.html',
  styleUrls: ['../filter.style.scss', './client-preferences-filter.component.scss'],
  standalone:false
})
export class ClientPreferencesFilterComponent implements OnInit {

  @Input() customerGender:any;
  @Input() ageType:any;

  @Output() genderRadio = new EventEmitter();
  @Output() ageRadio= new EventEmitter();

    public ageTypes: any = [
    { name: "Infants (0 - 2)", value: 1 },
    { name: "Children (2 - 9)", value: 2 },
    { name: "Teens (10 - 19)", value: 3 },
    { name: "Young Adults (20 - 29)", value: 4 },
    { name: "Adults (30 - 39)", value: 5 },
    { name: "Middle age (40 - 59)", value: 6 },
    { name: "Early elder (60 - 80)", value: 7 },
    { name: "Late elder (over 80)", value: 7 },
  ];

  constructor() { }

  ngOnInit() {
  }

  public emitGenderRadio(gender, customer) {
    const data={
      gender,
      customer
    }
    this.genderRadio.emit(data);
  }
}
