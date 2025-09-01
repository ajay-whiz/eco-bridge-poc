import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProUserConditionsCommaSeparetedComponent } from './pro-user-conditions-comma-separeted.component';

describe('ProUserConditionsCommaSeparetedComponent', () => {
  let component: ProUserConditionsCommaSeparetedComponent;
  let fixture: ComponentFixture<ProUserConditionsCommaSeparetedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProUserConditionsCommaSeparetedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserConditionsCommaSeparetedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
