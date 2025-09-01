import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-input-field',
  templateUrl: './input-field.component.html',
  styleUrls: ['./input-field.component.scss'],
  standalone:false,
})
export class InputFieldComponent implements OnInit {

  isFocused: boolean = false;
  someValue: string;

  @Input() label: string;

  constructor() { }

  ngOnInit() {
  }

}
