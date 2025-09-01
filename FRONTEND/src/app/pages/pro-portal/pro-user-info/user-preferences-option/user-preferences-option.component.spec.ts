import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPreferencesOptionComponent } from './user-preferences-option.component';

describe('UserPreferencesOptionComponent', () => {
  let component: UserPreferencesOptionComponent;
  let fixture: ComponentFixture<UserPreferencesOptionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UserPreferencesOptionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserPreferencesOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
