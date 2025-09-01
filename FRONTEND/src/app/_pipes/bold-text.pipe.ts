import { Pipe, PipeTransform, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
@Pipe({
name: 'boldText',
  standalone: true
})
export class BoldText implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string, regex): any {
    return this.sanitize(this.replace(value, regex));
  }

  replace(str, regex) {
    return str.replace(new RegExp(`(${regex})`, 'gi'), '<b>$1</b>');
    // return `<span class="universal-content-title">${replacedValue}</span>`;
    // return `<span class="universal-content-title">${str.replace(new RegExp(`(${regex})`, "gi"), "</span><b>$1</b>")}`;
  }

  sanitize(str) {
    return this.sanitizer.sanitize(SecurityContext.HTML, str);
  }
}
