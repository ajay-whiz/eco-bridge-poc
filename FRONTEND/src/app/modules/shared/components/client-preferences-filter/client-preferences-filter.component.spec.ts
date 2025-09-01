import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientPreferencesFilterComponent } from './client-preferences-filter.component';

describe('ClientPreferencesFilterComponent', () => {
  let component: ClientPreferencesFilterComponent;
  let fixture: ComponentFixture<ClientPreferencesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClientPreferencesFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientPreferencesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
