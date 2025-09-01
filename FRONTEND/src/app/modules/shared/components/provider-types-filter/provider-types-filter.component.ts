import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-provider-types-filter',
  templateUrl: './provider-types-filter.component.html',
  styleUrls: ['../filter.style.scss', './provider-types-filter.component.scss'],
  standalone:false
})
export class ProviderTypesFilterComponent implements OnInit {

  @Input() selectedType: string;
  @Output() onChangeType: EventEmitter<any> = new EventEmitter();

  providerTypes = [
    {id:"providerAll", value:"all", placeholder: "All Providers"},
    {id:"providerBrick", value:"brick", placeholder: "Physical office"},
    {id:"providerVirtual", value:"virtual", placeholder: "Virtual only"}
  ]

  selectedProviderType: string;

  constructor() { }

  ngOnInit() {
  }

  onChange(event) {
    this.selectedProviderType = event.value;
    this.onChangeType.emit(event);
  }

}
