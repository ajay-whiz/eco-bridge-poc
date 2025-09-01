import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({
name: 'safeHtml',
  standalone: true
})
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) { }
  transform(value: any, ...args: any[]): any {
    let name = args[0];
    let senderName = '';
    if (args[0].role == 'user_basic') {
      senderName = `${args[0].first_name} ${args[0].last_name.toString().charAt(0).toUpperCase()}.`
    } else if (args[0].role == 'pro-basic') {
      senderName = args[0].business_name ? `${args[0].business_name}` : args[0].business ? `${args[0].business.name.name}` : `${args[0].name}`;
    }
    if (args[1] == 'sender') {
      name = 'You shared the Mediabook below with '+ senderName;
    } else if (args[1] == 'notification') {
      name = senderName + ' has shared a Mediabook with you.';
    } else {
      name = senderName + ' has shared a Mediabook with you.';
    }
    value = value.replace('[[dynamicTitle]]', name);
    return value
    // return this.sanitizer.bypassSecurityTrustHtml(value);
  }

}
