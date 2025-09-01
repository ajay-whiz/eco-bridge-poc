import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProSpecialtyFilterComponent } from './pro-specialty-filter.component';

describe('ProSpecialtyFilterComponent', () => {
  let component: ProSpecialtyFilterComponent;
  let fixture: ComponentFixture<ProSpecialtyFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProSpecialtyFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProSpecialtyFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
