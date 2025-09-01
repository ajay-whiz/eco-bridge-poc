import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageVanityLinksComponent } from './manage-vanity-links.component';

describe('ManageVanityLinksComponent', () => {
  let component: ManageVanityLinksComponent;
  let fixture: ComponentFixture<ManageVanityLinksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ManageVanityLinksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageVanityLinksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
