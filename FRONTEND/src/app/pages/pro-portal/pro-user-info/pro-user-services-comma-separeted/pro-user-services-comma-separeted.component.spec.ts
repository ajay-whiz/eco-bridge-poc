import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProUserServicesCommaSeparetedComponent } from './pro-user-services-comma-separeted.component';

describe('ProUserServicesCommaSeparetedComponent', () => {
  let component: ProUserServicesCommaSeparetedComponent;
  let fixture: ComponentFixture<ProUserServicesCommaSeparetedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProUserServicesCommaSeparetedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserServicesCommaSeparetedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
