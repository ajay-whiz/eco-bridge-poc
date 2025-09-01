import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProUserServicesTableComponent } from './pro-user-services-table.component';

describe('ProUserServicesTableComponent', () => {
  let component: ProUserServicesTableComponent;
  let fixture: ComponentFixture<ProUserServicesTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProUserServicesTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserServicesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
