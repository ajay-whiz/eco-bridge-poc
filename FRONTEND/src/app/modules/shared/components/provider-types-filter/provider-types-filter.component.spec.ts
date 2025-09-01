import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderTypesFilterComponent } from './provider-types-filter.component';

describe('ProviderTypesFilterComponent', () => {
  let component: ProviderTypesFilterComponent;
  let fixture: ComponentFixture<ProviderTypesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProviderTypesFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProviderTypesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
