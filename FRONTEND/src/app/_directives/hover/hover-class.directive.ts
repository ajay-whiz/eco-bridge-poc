import { Directive, HostListener, ElementRef, Input } from '@angular/core';

@Directive({
    selector: '[hover-class]',
    standalone: true
})
export class HoverClassDirective {
    constructor(public elementRef: ElementRef) {}
    @Input('hover-class') data: any;

    @HostListener('mouseenter') onMouseEnter() {
        if(this.data.exp_like || this.data.is_like) return;
        this.elementRef.nativeElement.classList.remove("far");
        this.elementRef.nativeElement.classList.add("fas");
        this.elementRef.nativeElement.classList.add("green");
    }
    
    @HostListener('mouseleave') onMouseLeave() {
        if(this.data.exp_like || this.data.is_like) return;
        this.elementRef.nativeElement.classList.remove("fas");
        this.elementRef.nativeElement.classList.remove("green");
        this.elementRef.nativeElement.classList.add("far");
    }
}