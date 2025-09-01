import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
name: 'linkify',
  standalone: true
})
export class LinkifyPipe implements PipeTransform {

  transform(value: string): string {
    const regex = /(?:(?:https?|ftp):\/\/)?[\w/\-?=%.]+\.[\w/\-?=%.]+/g;
    console.log(value, 'value')
    const startIdx = value.indexOf("<a");
    const mediabooksInclude = value.includes('/mediabooks/');
    if(mediabooksInclude){
      if(startIdx > -1){
        const endIdx = startIdx + 2;
        value = value.substring(0, endIdx) + ' target="_blank"' + value.substring(endIdx);
      }
      return value;
    }
    
    const image = value.indexOf("<img");
    if(image > -1){
      return value;
    }
    return value.replace(regex, (match) => {
      var imageUrl = /^https?:\/\/.*\/.*\.(png|gif|webp|jpeg|jpg)\??.*$/gmi;
      if (match.match(imageUrl)) {
        return `<a href="${match}" target="_blank"><img src="${match}" width="250px" /></a>`;
      }
      return `<a href="${match}" target="_blank">${match}</a>`;
    });
  }

}
