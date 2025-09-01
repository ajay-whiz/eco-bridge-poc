import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProUserConditionsTableComponent } from './pro-user-conditions-table.component';

describe('ProUserConditionsTableComponent', () => {
  let component: ProUserConditionsTableComponent;
  let fixture: ComponentFixture<ProUserConditionsTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProUserConditionsTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserConditionsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
