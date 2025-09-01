import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderCriteriaFilterComponent } from './provider-criteria-filter.component';

describe('ProviderCriteriaFilterComponent', () => {
  let component: ProviderCriteriaFilterComponent;
  let fixture: ComponentFixture<ProviderCriteriaFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProviderCriteriaFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProviderCriteriaFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
