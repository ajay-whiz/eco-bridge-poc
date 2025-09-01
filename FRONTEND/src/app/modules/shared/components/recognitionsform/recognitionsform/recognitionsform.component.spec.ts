import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecognitionsformComponent } from './recognitionsform.component';

describe('RecognitionsformComponent', () => {
  let component: RecognitionsformComponent;
  let fixture: ComponentFixture<RecognitionsformComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RecognitionsformComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecognitionsformComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
