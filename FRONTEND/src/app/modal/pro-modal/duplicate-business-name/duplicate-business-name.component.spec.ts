import {async, ComponentFixture, TestBed} from '@angular/core/testing';
import { DuplicateBusinessComponent } from './duplicate-business-name.component';

describe('DuplicateBusinessComponent', () => {
  let component: DuplicateBusinessComponent;
  let fixture: ComponentFixture<DuplicateBusinessComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DuplicateBusinessComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DuplicateBusinessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
