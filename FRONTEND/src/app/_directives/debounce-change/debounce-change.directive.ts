import { EventEmitter, Output, Directive, OnInit, OnDestroy } from '@angular/core';
import { NgModel } from '@angular/forms';
import { Subscription } from 'rxjs';
import { skip, debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Directive({
  selector: '[appDebounceChange]',
  standalone: true
})
export class DebounceChangeDirective implements OnInit, OnDestroy {

  /** Emit event when model has changed. */
  @Output() appDebounceChange = new EventEmitter<any>();

  /** Subscriptions for cleanup. */
  private subscription!: Subscription;

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  constructor(private ngModel: NgModel) {}

  ngOnInit(): void {
    this.subscription = this.ngModel.control.valueChanges
      .pipe(skip(1), debounceTime(200), distinctUntilChanged())
      .subscribe(value => this.appDebounceChange.emit(value));
  }

}
