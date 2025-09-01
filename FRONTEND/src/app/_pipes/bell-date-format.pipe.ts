import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import {CommonModule} from '@angular/common';

@Pipe({
name: 'bellDateFormat',
  standalone: true
})
export class BellDateFormatPipe extends DatePipe implements PipeTransform {

  override transform(value: any, args?: any): any {
    if((new Date(value)).getFullYear() != (new Date()).getFullYear()) {
      return super.transform(value, "mediumDate");
    }
    return super.transform(value, "MMM d");
  }

}
