import {async, ComponentFixture, TestBed} from '@angular/core/testing';
import { XPSearchResultComponent } from './xp-search-result';


describe('XPSearchResultComponent', () => {
  let component: XPSearchResultComponent;
  let fixture: ComponentFixture<XPSearchResultComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [XPSearchResultComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(XPSearchResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
