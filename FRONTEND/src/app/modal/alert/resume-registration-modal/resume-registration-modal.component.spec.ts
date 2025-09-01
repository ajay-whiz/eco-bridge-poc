import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumeRegistrationModalComponent } from './resume-registration-modal.component';

describe('ResumeRegistrationModalComponent', () => {
  let component: ResumeRegistrationModalComponent;
  let fixture: ComponentFixture<ResumeRegistrationModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ResumeRegistrationModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResumeRegistrationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
