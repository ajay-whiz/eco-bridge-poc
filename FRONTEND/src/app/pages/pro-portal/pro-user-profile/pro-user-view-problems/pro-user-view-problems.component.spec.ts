import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProUserViewProblemComponent } from './pro-user-view-problems.component';

describe('ProUserViewProfileComponent', () => {
  let component: ProUserViewProblemComponent;
  let fixture: ComponentFixture<ProUserViewProblemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProUserViewProblemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProUserViewProblemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
