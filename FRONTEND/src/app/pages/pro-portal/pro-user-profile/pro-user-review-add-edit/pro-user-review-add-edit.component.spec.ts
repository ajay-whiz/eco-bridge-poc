import {async, ComponentFixture, TestBed} from '@angular/core/testing';

import {ProUserReviewAddEditComponent} from './pro-user-review-add-edit.component';

describe('ProUserReviewAddEditComponent', () => {
  let component: ProUserReviewAddEditComponent;
  let fixture: ComponentFixture<ProUserReviewAddEditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ProUserReviewAddEditComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserReviewAddEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
