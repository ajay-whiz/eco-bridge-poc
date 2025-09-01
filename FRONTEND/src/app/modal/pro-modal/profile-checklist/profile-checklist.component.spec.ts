import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileChecklistComponent } from './profile-checklist.component';

describe('ProfileChecklistComponent', () => {
  let component: ProfileChecklistComponent;
  let fixture: ComponentFixture<ProfileChecklistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProfileChecklistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileChecklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
