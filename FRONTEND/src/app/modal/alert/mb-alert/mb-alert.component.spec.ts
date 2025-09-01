import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MbAlertComponent } from './mb-alert.component';

describe('MbAlertComponent', () => {
  let component: MbAlertComponent;
  let fixture: ComponentFixture<MbAlertComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MbAlertComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MbAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
