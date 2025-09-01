import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TestimonialsformComponent } from './testimonialsform.component';

describe('TestimonialsformComponent', () => {
  let component: TestimonialsformComponent;
  let fixture: ComponentFixture<TestimonialsformComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TestimonialsformComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestimonialsformComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
