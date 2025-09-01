import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RatingCalculatedComponent } from './rating-calculated.component';

describe('RatingCalculatedComponent', () => {
  let component: RatingCalculatedComponent;
  let fixture: ComponentFixture<RatingCalculatedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RatingCalculatedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RatingCalculatedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
