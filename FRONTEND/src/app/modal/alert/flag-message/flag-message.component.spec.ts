import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FlagMessageComponent } from './flag-message.component';

describe('FlagMessageComponent', () => {
  let component: FlagMessageComponent;
  let fixture: ComponentFixture<FlagMessageComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FlagMessageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FlagMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
