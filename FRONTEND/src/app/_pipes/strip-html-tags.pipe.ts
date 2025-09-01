import { Pipe, PipeTransform, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

@Pipe({
name: "stripHtmlTags",
  standalone: true
})
export class StripHtmlTagsPipe implements PipeTransform {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}
  
  transform(value: any): any {
    console.log(value, "value");
    
    if (!isPlatformBrowser(this.platformId)) {
      // On server, use simple regex to strip HTML tags
      return value ? value.replace(/<[^>]*>/g, '') : value;
    }
    
    const div = document.createElement("div");
    div.innerHTML = value;
    const tags = div.querySelectorAll("b, i, u");

    tags.forEach((tag) => {
      const parent = tag.parentNode;
      while (tag.firstChild) {
        parent.insertBefore(tag.firstChild, tag);
      }
      parent.removeChild(tag);
    });

    return div.innerHTML;
  }
}
