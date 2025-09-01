import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProUserViewServicesComponent } from './pro-user-view-services.component';

describe('ProUserViewProfileComponent', () => {
  let component: ProUserViewServicesComponent;
  let fixture: ComponentFixture<ProUserViewServicesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProUserViewServicesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserViewServicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
