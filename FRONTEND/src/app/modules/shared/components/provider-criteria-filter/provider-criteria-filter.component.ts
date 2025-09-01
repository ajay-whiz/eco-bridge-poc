import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-provider-criteria-filter',
  templateUrl: './provider-criteria-filter.component.html',
  styleUrls: ['../filter.style.scss', './provider-criteria-filter.component.scss'],
  standalone:false
})
export class ProviderCriteriaFilterComponent implements OnInit {

  @Input() selectedLanguage:any;
  @Input() providerGender:any;

  @Output() changeLanguage = new EventEmitter();
  @Output() onSelectLang = new EventEmitter();
  @Output() genderRadio = new EventEmitter();

  public languagesList: any[] = [
    "English",
    "Spanish",
    "Chinese",
    "French",
    "Creole",
    "Tagalog",
    "Vietnamese",
    "Korean",
    "German",
    "Arabic",
    "Russian",
    "Italian",
    "Portuguese",
    "Hindi",
    "Polish",
    "Japanese",
    "Urdu",
    "Persian",
    "Gujarati",
    "Greek",
    "Bengali",
    "Panjabi",
    "Telugu",
    "Armenian",
    "Hmong",
    "Hebrew",
  ];

  constructor(private readonly route: ActivatedRoute) { }

  ngOnInit() {
    if(this.route.snapshot.queryParams['language'] && !this.selectedLanguage) {
      this.selectedLanguage = this.route.snapshot.queryParams['language'];
    }
  }

  public emitGenderRadio(gender,type) {
    const data={
      gender,
      type
    }
    this.genderRadio.emit(data);
  }

  onSelectLanguage(event) {
    this.selectedLanguage = event.value;
    this.onSelectLang.emit(event)
  }
}
