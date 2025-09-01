import {async, ComponentFixture, TestBed} from '@angular/core/testing';
import { PublishProfileComponent } from './publish-profile.component';

describe('PublishProfileComponent', () => {
  let component: PublishProfileComponent;
  let fixture: ComponentFixture<PublishProfileComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [PublishProfileComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PublishProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
